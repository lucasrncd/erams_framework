import { supabaseAdmin } from '../config/supabase.js';

/**
 * Parses a year value that may come in as an ordinal string ("1st", "2nd", "3rd", "4th")
 * or as a plain integer/string integer. Returns an integer or null.
 */
function parseYear(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return raw;
  const cleaned = String(raw).replace(/[^0-9]/g, ''); // strip non-digits
  const parsed  = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

/**
 * Controller: registerUser
 * POST /api/auth/register
 *
 * Handles registration for both:
 * 1. Google OAuth users (auth_user_id provided, profile upserted, optional password attached)
 * 2. Standard email/password users (creates new user in Supabase Auth, then upserts profile)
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
    } = req.body;

    let userId = auth_user_id;

    // 1. Check if user already exists in auth.users (from Google OAuth)
    if (userId) {
      // Optional: If user also set a password on the form, attach it to their Auth record so they can log in with Email/ID + Password later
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
      // Fallback: Check if email already exists in Auth or create new Auth user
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
        verification_status: 'pending',
        rejection_reason: null,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError) {
      console.error('Profiles Upsert Error:', profileError);
      // Rollback only if we created a brand new non-OAuth user in this request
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
 * Controller: loginAndSendOtp (also exported as loginUser)
 * POST /api/auth/login
 *
 * Flexible dual-identifier login supporting either Email OR ID Number + Password.
 * Resolves ID Number against public.profiles, verifies credentials with Supabase Auth,
 * then dispatches a 6-digit OTP code to the verified email.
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

    const trimmed = rawIdentifier.trim();
    let targetEmail = trimmed;

    // Resolve ID number to Email if needed
    if (!trimmed.includes('@')) {
      const formattedId = trimmed.toUpperCase();
      const { data: profile, error: profileErr } = await supabaseAdmin
        .from('profiles')
        .select('id, email, id_number')
        .ilike('id_number', formattedId)
        .maybeSingle();

      if (profileErr || !profile) {
        return res.status(404).json({
          success: false,
          error: `No registered account found with ID: ${formattedId}`,
        });
      }
      targetEmail = profile.email;
    }

    // Verify Password with Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email: targetEmail,
      password: password,
    });

    if (authError) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect email/ID or password. Please try again.',
      });
    }

    // Trigger Supabase 6-digit OTP dispatch (sent via Resend SMTP)
    const { error: otpError } = await supabaseAdmin.auth.signInWithOtp({
      email: targetEmail,
      options: {
        shouldCreateUser: false,
      },
    });

    if (otpError) {
      console.error('OTP Send Error:', otpError.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to dispatch verification code: ' + otpError.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      email: targetEmail,
    });
  } catch (err) {
    console.error('Login & OTP Dispatch Error:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error during authentication.',
    });
  }
};

/**
 * Controller: verifyOtpCode
 * POST /api/auth/verify-otp
 *
 * Verifies the 6-digit OTP token against Supabase Auth.
 * On success, fetches profile information and returns session + user payload.
 */
export const verifyOtpCode = async (req, res) => {
  try {
    const { email, token } = req.body;

    if (!email || !token || token.length !== 6) {
      return res.status(400).json({
        success: false,
        error: 'A valid email and 6-digit code are required.',
      });
    }

    // Verify OTP token against Supabase Auth
    const { data, error } = await supabaseAdmin.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired verification code.',
      });
    }

    // Fetch user profile details for frontend session storage
    let { data: profile, error: profileErr } = await supabaseAdmin
      .from('profiles')
      .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, address, college, department, year, course, block, verification_status, rejection_reason')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!profile && (data.user.email || email)) {
      const fallbackEmail = data.user.email || email;
      const { data: emailProfile } = await supabaseAdmin
        .from('profiles')
        .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, address, college, department, year, course, block, verification_status, rejection_reason')
        .eq('email', fallbackEmail)
        .maybeSingle();
      if (emailProfile) {
        profile = emailProfile;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Verification successful',
      session: data.session,
      user: {
        id: data.user.id,
        email: data.user.email,
        ...(profile || {}),
        profile: profile || null,
      },
    });
  } catch (err) {
    console.error('OTP Verification Error:', err);
    return res.status(500).json({
      success: false,
      error: 'Server error verifying OTP code.',
    });
  }
};

/**
 * Controller: resendOtp
 * POST /api/auth/resend-otp
 *
 * Re-dispatches a 6-digit OTP code to the specified user email/ID.
 */
export const resendOtp = async (req, res) => {
  try {
    const rawIdentifier = req.body.email || req.body.identifier;

    if (!rawIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'A valid email or ID Number is required to resend the code.',
      });
    }

    const trimmed = rawIdentifier.trim();
    let targetEmail = trimmed;

    // Resolve ID number to Email if needed
    if (!trimmed.includes('@')) {
      const formattedId = trimmed.toUpperCase();
      const { data: profile, error: profileErr } = await supabaseAdmin
        .from('profiles')
        .select('id, email, id_number')
        .ilike('id_number', formattedId)
        .maybeSingle();

      if (profileErr || !profile) {
        return res.status(404).json({
          success: false,
          error: `No registered account found with ID: ${formattedId}`,
        });
      }
      targetEmail = profile.email;
    }

    const { error: otpError } = await supabaseAdmin.auth.signInWithOtp({
      email: targetEmail,
      options: {
        shouldCreateUser: false,
      },
    });

    if (otpError) {
      console.error('OTP Resend Error:', otpError.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to resend verification code: ' + otpError.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'A new 6-digit verification code has been dispatched.',
      email: targetEmail,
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
 * Controller: getMe
 * GET /api/auth/me/:userId
 *
 * Lightweight endpoint that queries public.profiles by user ID or email
 * so frontend can refresh the user's latest verification_status and profile details.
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
      .select('id, role, id_number, first_name, middle_name, last_name, ext_name, email, address, college, department, year, course, block, verification_status, rejection_reason');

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

    return res.status(200).json({
      success: true,
      profile,
      user: {
        id: profile.id,
        email: profile.email,
        ...profile,
        profile,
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

// Backwards compatibility alias
export const loginUser = loginAndSendOtp;

