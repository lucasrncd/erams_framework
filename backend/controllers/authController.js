import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import { supabaseAdmin } from '../config/supabase.js';

// Authoritative in-memory store for 6-digit Brevo OTP verification codes
const otpStore = new Map();

// In-memory store for 6-digit school email verification OTP codes
export const schoolEmailOtpStore = new Map();

// Helper to create a clean, stateless auth client per request
const createStatelessAuthClient = () =>
  createClient(
    process.env.SUPABASE_URL?.trim(),
    (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim(),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

/**
- Retries an async function on transient "fetch failed" errors.
- Covers both thrown errors and Supabase result.error containing the message.
 */
const withRetry = async (fn, retries = 2, delayMs = 200) => {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = await fn();
      if (
        result?.error &&
        String(result.error.message || '').toLowerCase().includes('fetch failed') &&
        attempt < retries
      ) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      return result;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
    }
  }
  throw lastErr;
};

/**
- Singleton pooled Brevo SMTP transporter.
- Keeps TCP connections warm so OTPs send in milliseconds after the first login.
 */
let cachedTransporter = null;

const getBrevoTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  const smtpUser = process.env.BREVO_SMTP_USER?.trim();
  const smtpPass = process.env.BREVO_SMTP_KEY?.trim();

  if (!smtpUser || !smtpPass) {
    throw new Error('Missing BREVO_SMTP_USER or BREVO_SMTP_KEY in backend/.env');
  }

  cachedTransporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    pool: true,
    maxConnections: 3,
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  return cachedTransporter;
};

/**
- Sends a 6-digit OTP code directly via Brevo SMTP (smtp-relay.brevo.com:587).
 */
const sendOtpViaBrevo = async (
  toEmail,
  code,
  subjectTitle = 'Two-Step Verification',
  promptText = 'Enter the 6-digit code below to complete your login:',
  expiresMinutes = 5
) => {
  const smtpUser = process.env.BREVO_SMTP_USER?.trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || smtpUser)?.trim();

  const transporter = getBrevoTransporter();

  try {
    await transporter.sendMail({
      from: `"ERAMS Portal" <${senderEmail}>`,
      to: toEmail,
      subject: `Your ERAMS Verification Code: ${code}`,
      html: `
        <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background-color: #ffffff; border: 1px solid #d3d3d3; border-radius: 16px;">
          <div style="background-color: #550000; padding: 18px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 18px; letter-spacing: 1px;">ERAMS PORTAL</h1>
          </div>
          <div style="padding: 24px 12px; text-align: center;">
            <h2 style="color: #222222; margin: 0 0 8px 0;">${subjectTitle}</h2>
            <p style="color: #666666; font-size: 13px; margin: 0 0 20px 0;">
              ${promptText}
            </p>
            <div style="background: #f7f3f3; border: 2px dashed #a12f2f; border-radius: 10px; padding: 14px 20px; display: inline-block; font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #550000;">
              ${code}
            </div>
            <p style="color: #888888; font-size: 12px; margin-top: 20px;">
              This code expires in ${expiresMinutes} minute${expiresMinutes === 1 ? '' : 's'}. If you did not request this, please ignore this email.
            </p>
          </div>
        </div>
      `,
    });
  } catch (err) {
    if (err.message && err.message.includes('525 5.7.1 Unauthorized IP address')) {
      throw new Error(
        'Brevo rejected SMTP connection: Unauthorized IP address. In Brevo Settings > Security > Authorized IPs, either add your server IP or deactivate "Blocking unauthorized IP addresses".'
      );
    }
    throw err;
  }
};

/**
- Parses a year value that may come in as an ordinal string ("1st", "2nd", "3rd", "4th")
- or as a plain integer/string integer. Returns an integer or null.
 */
function parseYear(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return raw;
  const cleaned = String(raw).replace(/[^0-9]/g, ''); // strip non-digits
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

/**
- Controller: registerUser
- POST /api/auth/register
 *
- Handles registration for both:
- 1. Google OAuth users (auth_user_id provided, profile upserted, optional password attached)
- 2. Standard email/password users (creates new user in Supabase Auth, then upserts profile)
 */
export const registerUser = async (req, res) => {
  try {
    const {
      auth_user_id, // Passed from frontend when authenticated via Google OAuth
      email,
      password,
      role,
      id_number,
      last_name,
      first_name,
      middle_name,
      ext_name,
      birthdate,
      address,
      department,
      college,
      year,
      course,
      block,
      school_email,
    } = req.body;

    let userId = auth_user_id;

    // 1. Check if user already exists in auth.users (from Google OAuth)
    if (userId) {
      if (password && password.trim().length >= 6) {
        const { error: updateAuthErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
          password: password.trim(),
          user_metadata: { first_name, last_name, role },
        });
        if (updateAuthErr) {
          console.error('Auth User Update Error:', updateAuthErr);
          return res.status(400).json({ success: false, error: updateAuthErr.message });
        }
      }
    } else {
      // Create new Auth user
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { first_name, last_name, role },
      });

      if (authError) {
        return res.status(400).json({ success: false, error: authError.message });
      }
      userId = authData.user.id;
    }

    // 2. Upsert complete record into public.profiles matching exact table columns
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: userId,
        role,
        id_number,
        last_name,
        first_name,
        middle_name: middle_name || null,
        ext_name: ext_name || null,
        birthdate,
        email,
        address: address || null,
        department: department || 'Computer Studies Department',
        college: college || 'COS',
        year: role === 'student' ? (year !== null && year !== undefined ? Number(year) : null) : null,
        course: role === 'student' ? course : null,
        block: role === 'student' ? block : null,
        school_email: school_email || null,
        verification_status: 'pending',
        rejection_reason: null,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError) {
      console.error('Profiles Upsert Error:', profileError);
      if (!auth_user_id && userId) {
        await supabaseAdmin.auth.admin.deleteUser(userId);
      }
      return res.status(500).json({
        success: false,
        error: 'Database error saving profile: ' + profileError.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      user: profileData,
    });
  } catch (err) {
    console.error('Unexpected Registration Error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

/**
- Controller: loginAndSendOtp (also exported as loginUser)
- POST /api/auth/login
 *
- Flexible dual-identifier login supporting either Email OR ID Number + Password.
- Resolves identifier against public.profiles, verifies credentials with Supabase Auth,
- reads user role, then dispatches a 6-digit OTP code directly via Brevo SMTP.
 */
export const loginAndSendOtp = async (req, res) => {
  try {
    const rawIdentifier = req.body.identifier || req.body.emailOrId || req.body.email;
    const password = req.body.password;

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please enter both your Email/ID Number and password.',
      });
    }

    const trimmed = String(rawIdentifier).trim();
    const isEmail = trimmed.includes('@');

    // 1. Lookup profile in public.profiles by email OR school_email OR id_number
    let query = supabaseAdmin
      .from('profiles')
      .select('id, email, school_email, id_number, role, first_name, last_name, verification_status');

    if (isEmail) {
      // Match primary email OR school_email (case-insensitive)
      query = query.or(`email.ilike.${trimmed},school_email.ilike.${trimmed}`);
    } else {
      // Match id_number — supports admin IDs (08-2004) and student/faculty IDs (TUPM-23-XXXX)
      query = query.ilike('id_number', trimmed);
    }

    const { data: profile, error: profileErr } = await withRetry(() => query.maybeSingle());

    if (profileErr) {
      console.error('Profile lookup error:', profileErr.message || profileErr);
      return res.status(500).json({
        success: false,
        error: 'Database error while verifying account.',
      });
    }

    if (!profile || !profile.email) {
      return res.status(404).json({
        success: false,
        error: 'No registered account found with that Email or ID Number.',
      });
    }

    const profileEmail = profile.email.trim();
    const authClient = createStatelessAuthClient();

    // 2. Verify password against Supabase Auth
    const { data: authData, error: authError } = await authClient.auth.signInWithPassword({
      email: profileEmail,
      password,
    });

    if (authError || !authData?.user) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect password. Please check your credentials and try again.',
      });
    }

    if (!authData.session?.access_token || !authData.session?.refresh_token) {
      console.error('Login session missing:', {
        hasUser: Boolean(authData.user),
        hasAccessToken: Boolean(authData.session?.access_token),
        hasRefreshToken: Boolean(authData.session?.refresh_token),
      });
      return res.status(503).json({
        success: false,
        error: 'Authentication succeeded but no session was issued. Please try again.',
      });
    }

    // Canonical email from auth.users or profiles
    const canonicalEmail = (authData.user.email || profileEmail).trim();
    const normalizedEmail = canonicalEmail.toLowerCase();

    // 3. Generate a 6-digit numeric OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Save in authoritative otpStore with 5-minute expiry
    otpStore.set(normalizedEmail, {
      code,
      userId: authData.user.id,
      session: authData.session,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    // 4. Send directly via Brevo SMTP
    try {
      await sendOtpViaBrevo(canonicalEmail, code);
    } catch (brevoErr) {
      console.error('Brevo Direct SMTP Error during login:', brevoErr.message);
      return res.status(500).json({
        success: false,
        error: `Failed to send OTP email: ${brevoErr.message}. Check your Brevo SMTP credentials in backend/.env.`,
      });
    }

    // 5. Return resolved email and role
    return res.status(200).json({
      success: true,
      message: 'Verification code sent to your email.',
      email: canonicalEmail,
      role: String(profile.user_role ?? profile.role ?? '').trim().toLowerCase(),
    });
  } catch (err) {
    console.error('Login & OTP Dispatch Exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during authentication.',
    });
  }
};

/**
- Controller: resendOtpCode (also exported as resendOtp)
- POST /api/auth/resend-otp
 *
- Re-dispatches a 6-digit OTP code directly via Brevo SMTP.
 */
export const resendOtpCode = async (req, res) => {
  try {
    const rawEmail = req.body.email || req.body.identifier;

    if (!rawEmail) {
      return res.status(400).json({
        success: false,
        error: 'A valid email or ID Number is required to resend the code.',
      });
    }

    const trimmed = String(rawEmail).trim();
    let canonicalEmail = trimmed;
    let userId = null;

    // Resolve identifier against profiles (support email, school_email, or id_number)
    let query = supabaseAdmin
      .from('profiles')
      .select('id, email, school_email, id_number, role');

    if (trimmed.includes('@')) {
      query = query.or(`email.ilike.${trimmed},school_email.ilike.${trimmed}`);
    } else {
      query = query.ilike('id_number', trimmed);
    }

    const { data: profile, error: profileErr } = await withRetry(() => query.maybeSingle());

    if (profileErr || !profile || !profile.email) {
      return res.status(404).json({
        success: false,
        error: 'No registered account found with that Email or ID Number.',
      });
    }

    canonicalEmail = profile.email.trim();
    userId = profile.id;

    const normalizedEmail = canonicalEmail.toLowerCase();
    const existingEntry = otpStore.get(normalizedEmail);
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore.set(normalizedEmail, {
      code,
      userId: existingEntry?.userId || userId,
      session: existingEntry?.session || null,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    try {
      await sendOtpViaBrevo(canonicalEmail, code);
    } catch (brevoErr) {
      console.error('Brevo Direct SMTP Resend Error:', brevoErr.message);
      return res.status(500).json({
        success: false,
        error: `Failed to resend verification code: ${brevoErr.message}. Check your Brevo SMTP credentials in backend/.env.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'A new 6-digit verification code has been dispatched.',
      email: canonicalEmail,
    });
  } catch (err) {
    console.error('Resend OTP Error:', err);
    return res.status(500).json({
      success: false,
      error: 'Server error resending verification code.',
    });
  }
};

/**
- Controller: verifyOtpCode
- POST /api/auth/verify-otp
 *
- Authoritatively verifies the 6-digit OTP token against otpStore.
- On success, fetches profile information including role and returns session + user payload.
 */
export const verifyOtpCode = async (req, res) => {
  try {
    const { email, token } = req.body;
    const trimmedToken = String(token || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || trimmedToken.length !== 6) {
      return res.status(400).json({
        success: false,
        error: 'Please enter all 6 digits of your verification code.',
      });
    }

    // 1. Look up active OTP in otpStore
    const entry = otpStore.get(normalizedEmail);

    if (!entry) {
      return res.status(400).json({
        success: false,
        error: 'No active verification code found. Please request a new code.',
      });
    }

    if (Date.now() > entry.expiresAt) {
      otpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired. Please click Resend Code.',
      });
    }

    if (entry.code !== trimmedToken) {
      return res.status(400).json({
        success: false,
        error: 'Invalid 6-digit verification code. Please try again.',
      });
    }

    // Verification succeeded: delete consumed OTP
    otpStore.delete(normalizedEmail);

    // 2. Fetch full user profile with retry
    let { data: profile, error: profileErr } = await withRetry(() =>
      supabaseAdmin
        .from('profiles')
        .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, school_email, college, department, year, course, block, verification_status')
        .eq('id', entry.userId)
        .maybeSingle()
    );

    if (!profile) {
      const { data: emailProfile } = await withRetry(() =>
        supabaseAdmin
          .from('profiles')
          .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, school_email, college, department, year, course, block, verification_status')
          .or(`email.ilike.${normalizedEmail},school_email.ilike.${normalizedEmail}`)
          .maybeSingle()
      );
      if (emailProfile) {
        profile = emailProfile;
      }
    }

    if (profileErr || !profile) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found in database.',
      });
    }

    if (!entry.session?.access_token || !entry.session?.refresh_token) {
      console.error('OTP verification session missing:', {
        hasOtpEntry: Boolean(entry),
        hasAccessToken: Boolean(entry.session?.access_token),
        hasRefreshToken: Boolean(entry.session?.refresh_token),
      });
      return res.status(503).json({
        success: false,
        error: 'Verification succeeded but the login session is unavailable. Please sign in again.',
      });
    }

    const normalizedRole = String(profile.user_role ?? profile.role ?? '').trim().toLowerCase();

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
      session: entry.session,
      user: {
        ...profile,
        role: normalizedRole || profile.role,
        email: profile.email || normalizedEmail,
        school_email: profile.school_email || null,
      },
    });
  } catch (err) {
    console.error('OTP Verification Exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Server error verifying OTP code.',
    });
  }
};

/**
- Controller: getMe
- GET /api/auth/me/:userId
 *
- Lightweight endpoint that queries public.profiles by user ID or email
- so frontend can refresh the user's latest verification_status and profile details.
 */
export const getMe = async (req, res) => {
  try {
    const rawIdentifier = req.params.userId || req.query.userId || req.query.id || req.query.email;

    if (!rawIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'User ID or email is required.',
      });
    }

    const trimmed = rawIdentifier.trim();
    let query = supabaseAdmin
      .from('profiles')
      .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, school_email, address, college, department, year, course, block, verification_status, rejection_reason');

    if (trimmed.includes('@')) {
      query = query.eq('email', trimmed);
    } else {
      query = query.eq('id', trimmed);
    }

    const { data: profile, error: profileErr } = await query.maybeSingle();

    if (profileErr) {
      console.error('getMe DB Error:', profileErr);
      return res.status(500).json({
        success: false,
        error: 'Database error fetching profile: ' + profileErr.message,
      });
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found.',
      });
    }

    const normalizedRole = String(profile.user_role ?? profile.role ?? '').trim().toLowerCase();
    const normalizedProfile = {
      ...profile,
      role: normalizedRole || profile.role,
    };

    return res.status(200).json({
      success: true,
      profile: normalizedProfile,
      user: {
        id: normalizedProfile.id,
        email: normalizedProfile.email,
        school_email: normalizedProfile.school_email,
        ...normalizedProfile,
        profile: normalizedProfile,
      },
    });
  } catch (err) {
    console.error('getMe Exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error fetching user profile.',
    });
  }
};

const isValidUuid = (val) =>
  typeof val === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val.trim());

/**
- Controller: sendSchoolEmailOtp
- POST /api/auth/send-school-email-otp
 *
- Validates @tup.edu.ph email address, verifies it is not linked to another user,
- enforces 1-minute (60 seconds) resend cooldown, generates a 6-digit zero-padded OTP code,
- saves it with a strict 3-minute expiry, and sends via Brevo SMTP.
 */
export const sendSchoolEmailOtp = async (req, res) => {
  try {
    const { userId, schoolEmail, userEmail } = req.body;

    if (!schoolEmail || typeof schoolEmail !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid @tup.edu.ph email address.',
      });
    }

    const normalizedEmail = String(schoolEmail || '').trim().toLowerCase();

    if (!normalizedEmail.endsWith('@tup.edu.ph')) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid @tup.edu.ph email address.',
      });
    }

    // Enforce 1-minute (60 seconds) resend cooldown BEFORE database query
    const now = Date.now();
    const existingEntry = schoolEmailOtpStore.get(normalizedEmail);
    if (existingEntry && existingEntry.resendAvailableAt && now < existingEntry.resendAvailableAt) {
      const remainingSeconds = Math.ceil((existingEntry.resendAvailableAt - now) / 1000);
      return res.status(429).json({
        success: false,
        error: `Please wait ${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} before requesting a new code.`,
        retryAfter: remainingSeconds,
      });
    }

    // Resolve target userId if provided or by userEmail fallback
    let resolvedUserId = (userId && String(userId).trim()) || null;
    if ((!resolvedUserId || !isValidUuid(resolvedUserId)) && userEmail) {
      const { data: uProfile } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .ilike('email', String(userEmail).trim().toLowerCase())
        .maybeSingle();
      if (uProfile?.id) {
        resolvedUserId = uProfile.id;
      }
    }

    // Check public.profiles to make sure schoolEmail is not already linked to another user's school_email or email (id != userId)
    let checkQuery = supabaseAdmin
      .from('profiles')
      .select('id, email, school_email')
      .or(`email.ilike.${normalizedEmail},school_email.ilike.${normalizedEmail}`);

    if (resolvedUserId && isValidUuid(resolvedUserId)) {
      checkQuery = checkQuery.neq('id', resolvedUserId);
    }

    const { data: existingProfiles, error: checkErr } = await checkQuery;

    if (checkErr) {
      console.error('Error checking existing school email:', checkErr);
      return res.status(500).json({
        success: false,
        error: 'Database error checking school email availability.',
      });
    }

    if (existingProfiles && existingProfiles.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'This school email is already linked to another account.',
      });
    }

    // Generate 6-digit zero-padded code (ensuring leading zeros like '042819' are preserved)
    const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');

    // Save in schoolEmailOtpStore strictly with 3-minute expiry and 1-minute resend cooldown
    schoolEmailOtpStore.set(normalizedEmail, {
      code,
      userId: resolvedUserId,
      schoolEmail: normalizedEmail,
      expiresAt: now + 3 * 60 * 1000, // 3 minutes
      resendAvailableAt: now + 60 * 1000, // 1 minute (60 seconds)
    });

    // Send code to normalizedEmail via Brevo SMTP
    try {
      await sendOtpViaBrevo(
        normalizedEmail,
        code,
        'School Email Verification',
        'Enter the 6-digit code below to confirm your university affiliation:',
        3
      );
    } catch (brevoErr) {
      console.error('Brevo Direct SMTP School Email OTP Error:', brevoErr.message);
      // Clean up entry on send failure so cooldown does not falsely block the user
      schoolEmailOtpStore.delete(normalizedEmail);
      return res.status(500).json({
        success: false,
        error: `Failed to send verification code: ${brevoErr.message}. Check your Brevo SMTP credentials in backend/.env.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Verification code sent to your TUP email.',
      resendCooldownSeconds: 60,
      expiresInSeconds: 180,
    });
  } catch (err) {
    console.error('sendSchoolEmailOtp Exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error sending school email verification code.',
    });
  }
};

/**
- Controller: verifySchoolEmailOtp
- POST /api/auth/verify-school-email-otp
 *
- Verifies 6-digit OTP code against schoolEmailOtpStore, checks 3-minute expiry,
- and saves school_email in public.profiles.
 */
export const verifySchoolEmailOtp = async (req, res) => {
  try {
    const { userId, schoolEmail, token, userEmail } = req.body;
    const trimmedToken = String(token || '').replace(/\D/g, '').trim();
    const normalizedEmail = String(schoolEmail || '').trim().toLowerCase();

    if (!normalizedEmail || trimmedToken.length !== 6) {
      return res.status(400).json({
        success: false,
        error: 'Please enter all 6 digits of your verification code.',
      });
    }

    const entry = schoolEmailOtpStore.get(normalizedEmail);

    if (!entry) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired 6-digit code. Please request a new code.',
      });
    }

    // Expiration: strictly 3 minutes
    if (Date.now() > entry.expiresAt) {
      schoolEmailOtpStore.delete(normalizedEmail);
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired after 3 minutes. Please request a new code.',
      });
    }

    // Strict string comparison to prevent numeric conversion and stripping of leading zeros
    if (String(entry.code).trim() !== trimmedToken) {
      return res.status(400).json({
        success: false,
        error: 'Invalid verification code. Please check the code sent to your email and try again.',
      });
    }

    // Determine target userId
    let targetUserId = (userId && String(userId).trim()) || entry.userId;
    if ((!targetUserId || !isValidUuid(targetUserId)) && userEmail) {
      const { data: uProfile } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .ilike('email', String(userEmail).trim().toLowerCase())
        .maybeSingle();
      if (uProfile?.id) {
        targetUserId = uProfile.id;
      }
    }

    if (!targetUserId || !isValidUuid(targetUserId)) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required to link school email.',
      });
    }

    // Delete consumed OTP entry
    schoolEmailOtpStore.delete(normalizedEmail);

    // Update public.profiles with school_email
    const { data: updatedProfile, error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update({
        school_email: entry.schoolEmail || normalizedEmail,
        updated_at: new Date().toISOString(),
      })
      .eq('id', targetUserId)
      .select()
      .single();

    if (updateErr) {
      console.error('Error updating school_email in profiles:', updateErr);
      return res.status(500).json({
        success: false,
        error: 'Failed to update school email: ' + updateErr.message,
      });
    }

    return res.status(200).json({
      success: true,
      schoolEmail: entry.schoolEmail || normalizedEmail,
      user: updatedProfile,
    });
  } catch (err) {
    console.error('verifySchoolEmailOtp Exception:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error verifying school email OTP.',
    });
  }
};

/**
- POST /api/auth/refresh
- Exchanges a Supabase refresh token for a fresh session.
 */
export const refreshSession = async (req, res) => {
  try {
    const authClient = createStatelessAuthClient();
    const { data, error } = await authClient.auth.refreshSession({
      refresh_token: req.body.refresh_token,
    });
    if (error || !data?.session) {
      return res.status(401).json({ success: false, error: 'Invalid or expired session.' });
    }
    return res.status(200).json({ success: true, session: data.session, user: data.user });
  } catch (err) {
    console.error('Session refresh error:', err);
    return res.status(500).json({ success: false, error: 'Unable to refresh session.' });
  }
};

// Backwards compatibility aliases
export const resendOtp = resendOtpCode;
export const loginUser = loginAndSendOtp;