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
 * Flow:
 *   1. Create user in Supabase Auth (admin.createUser with email_confirm: true)
 *   2. Insert full profile record into public.profiles
 *   3. On profile insert failure — rollback by deleting the auth user
 */
export const registerUser = async (req, res) => {
  // Log the full incoming payload for debugging
  console.log('\n[registerUser] Incoming payload:', JSON.stringify(req.body, null, 2));

  const {
    email,
    password,
    role,           // already normalized to lowercase by validateRegistration middleware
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

  const normalizedRole = (role || '').toLowerCase();
  const parsedYear     = normalizedRole === 'student' ? parseYear(year) : null;

  try {
    // ----------------------------------------------------------------
    // STEP 1: Register the user in Supabase Auth
    // ----------------------------------------------------------------
    console.log('[registerUser] Step 1 — Creating Supabase Auth user:', email);
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // auto-confirm — no email verification step needed
        user_metadata: { first_name, last_name, role: normalizedRole },
      });

    if (authError) {
      console.error('[registerUser] Supabase Auth Error:', authError.message);
      return res.status(400).json({
        success: false,
        error: authError.message,
      });
    }

    const userId = authData.user.id;

    // ----------------------------------------------------------------
    // STEP 2: Insert profile record into public.profiles
    // ----------------------------------------------------------------
    console.log('[registerUser] Step 2 — Inserting profile for user ID:', userId, '| role:', normalizedRole);
    const { data: profileData, error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id:          authData.user.id,
        role:        normalizedRole,
        id_number,
        last_name,
        first_name,
        middle_name: middle_name || null,
        ext_name:    ext_name || null,
        birthdate,
        email,
        address:     address || null,
        department:  department || 'Computer Studies Department',
        college:     college || 'COS',
        year:        normalizedRole === 'student' ? (parsedYear !== null ? parsedYear : Number(year)) : null,
        course:      normalizedRole === 'student' ? course : null,
        block:       normalizedRole === 'student' ? block : null,
        is_approved: null, // Explicitly null; approval happens later in admin waitlist
      })
      .select()
      .single();

    // ----------------------------------------------------------------
    // STEP 3: Rollback — delete auth user if profile insert fails
    // ----------------------------------------------------------------
    if (profileError) {
      console.error('[registerUser] Supabase Profiles Insert Error:', profileError.message);
      console.error('[registerUser] Full profileError object:', profileError);
      await supabaseAdmin.auth.admin.deleteUser(userId);

      return res.status(500).json({
        success: false,
        error: `Failed to create profile: ${profileError.message}`,
      });
    }

    // ----------------------------------------------------------------
    // STEP 4: Success
    // ----------------------------------------------------------------
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: profileData,
    });
  } catch (err) {
    console.error('[registerUser] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected server error occurred.',
    });
  }
};

/**
 * Controller: loginUser
 * POST /api/auth/login
 *
 * Flexible dual-identifier login supporting either Email OR ID Number + Password.
 * Resolves ID Number against public.profiles, then authenticates via Supabase Auth.
 */
export const loginUser = async (req, res) => {
  try {
    const rawIdentifier = req.body.identifier || req.body.emailOrId || req.body.email;
    const password = req.body.password;

    // 1. Input Validation
    if (!rawIdentifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both your Email/ID Number and password.'
      });
    }

    const trimmedIdentifier = rawIdentifier.trim();
    let targetEmail = trimmedIdentifier;
    let profileData = null;

    // 2. Resolve Identifier (Email vs. ID Number)
    const isEmail = trimmedIdentifier.includes('@');

    if (!isEmail) {
      // Treat as ID Number: Normalize to uppercase and search profiles table
      const formattedId = trimmedIdentifier.toUpperCase();
      const { data: profile, error: profileErr } = await supabaseAdmin
        .from('profiles')
        .select('id, id_number, email, role, first_name, last_name, department, college, is_approved')
        .ilike('id_number', formattedId)
        .maybeSingle();

      if (profileErr || !profile) {
        return res.status(404).json({
          success: false,
          error: `No registered account found with ID Number: "${formattedId}".`
        });
      }

      targetEmail = profile.email;
      profileData = profile;
    }

    // 3. Authenticate with Supabase Auth using resolved targetEmail + password
    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email: targetEmail,
      password: password
    });

    if (authError) {
      // Differentiate invalid credentials from other auth errors
      if (authError.message.toLowerCase().includes('invalid login credentials')) {
        return res.status(401).json({
          success: false,
          error: 'Incorrect password. Please verify your credentials and try again.'
        });
      }
      return res.status(401).json({
        success: false,
        error: authError.message
      });
    }

    // 4. If logged in via Email directly, fetch the associated profile
    if (!profileData) {
      const { data: profile, error: profileErr } = await supabaseAdmin
        .from('profiles')
        .select('id, id_number, email, role, first_name, last_name, department, college, is_approved')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (!profileErr && profile) {
        profileData = profile;
      }
    }

    // 5. Success Response
    return res.status(200).json({
      success: true,
      message: 'Authentication successful',
      user: {
        id: authData.user.id,
        email: targetEmail,
        id_number: profileData?.id_number || 'N/A',
        role: profileData?.role || 'student',
        first_name: profileData?.first_name || '',
        last_name: profileData?.last_name || '',
        college: profileData?.college || '',
        department: profileData?.department || '',
        is_approved: profileData?.is_approved
      },
      session: {
        access_token: authData.session?.access_token,
        expires_at: authData.session?.expires_at
      }
    });

  } catch (err) {
    console.error('Login Endpoint Error:', err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected server error occurred during login.'
    });
  }
};

