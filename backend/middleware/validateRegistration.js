/**
 * Middleware: validateRegistration
 *
 * Validates and sanitizes incoming registration payloads against the revised
 * public.profiles database schema and Supabase Auth rules.
 *
 * Key behaviors:
 *  - Strips obsolete fields (contact_number, is_approve, is_approved)
 *  - Enforces required fields (email, first_name, last_name, id_number, birthdate, role)
 *  - Allows password to be optional when auth_user_id is present (Google OAuth);
 *    if password is provided, validates min 6 characters.
 *  - Normalizes role ('student' | 'faculty') and rejects 'admin' with 403 Forbidden.
 *  - Student-specific: requires course, year, block; parses year to integer 1..4.
 *  - Faculty-specific: explicitly nullifies year, course, and block.
 *  - Normalizes empty strings to null for optional columns.
 *  - Defaults college to 'COS' and department to 'Computer Studies Department'.
 *  - Enforces verification_status = 'pending' and rejection_reason = null.
 */

function parseYear(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return isNaN(raw) ? null : raw;
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? null : parsed;
}

export const validateRegistration = (req, res, next) => {
  // ── 1. Role Normalization & Security (reject admin self-registration) ──────
  if (req.body.role) {
    const rawRole = String(req.body.role).toLowerCase().trim();

    if (rawRole === 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: you cannot self-register as admin.',
      });
    }

    req.body.role = rawRole;
  }

  const {
    auth_user_id,
    email,
    password,
    role,
    id_number,
    first_name,
    last_name,
    birthdate,
  } = req.body;

  // ── 2. Required Fields Check ────────────────────────────────────────────────
  const missing = [];
  if (!email || !String(email).trim())           missing.push('email');
  if (!role || !String(role).trim())             missing.push('role');
  if (!id_number || !String(id_number).trim())   missing.push('id_number');
  if (!first_name || !String(first_name).trim()) missing.push('first_name');
  if (!last_name || !String(last_name).trim())   missing.push('last_name');
  if (!birthdate || !String(birthdate).trim())   missing.push('birthdate');

  // Password is required only for standard registration (without Google OAuth auth_user_id)
  if (!auth_user_id && (!password || !String(password).trim())) {
    missing.push('password');
  }

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Missing required fields: ${missing.join(', ')}`,
    });
  }

  // ── 3. Role Whitelist ───────────────────────────────────────────────────────
  const allowedRoles = ['student', 'faculty'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      error: `Invalid role "${role}". Allowed values: student, faculty.`,
    });
  }

  // ── 4. Email Format Check ───────────────────────────────────────────────────
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(String(email).trim())) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format.',
    });
  }

  // ── 5. Password Validation (min 6 characters if provided) ───────────────────
  if (password && String(password).trim().length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 6 characters.',
    });
  }

  // ── 6. Year Constraint & Role-Based Field Sanitization ─────────────────────
  if (role === 'student') {
    const studentMissing = [];
    if (req.body.year === undefined || req.body.year === null || req.body.year === '') {
      studentMissing.push('year');
    }
    if (!req.body.course || !String(req.body.course).trim()) {
      studentMissing.push('course');
    }
    if (!req.body.block || !String(req.body.block).trim()) {
      studentMissing.push('block');
    }

    if (studentMissing.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing student-specific fields: ${studentMissing.join(', ')}`,
      });
    }

    const parsedYear = parseYear(req.body.year);
    if (parsedYear === null || parsedYear < 1 || parsedYear > 4) {
      return res.status(400).json({
        success: false,
        error: 'Invalid academic year. Year must be an integer between 1 and 4.',
      });
    }
    req.body.year = parsedYear;
  } else if (role === 'faculty') {
    req.body.year = null;
    req.body.course = null;
    req.body.block = null;
  }

  // ── 7. Nullable & Default Fields ───────────────────────────────────────────
  req.body.middle_name = req.body.middle_name ? String(req.body.middle_name).trim() || null : null;
  req.body.ext_name    = req.body.ext_name ? String(req.body.ext_name).trim() || null : null;
  req.body.address     = req.body.address ? String(req.body.address).trim() || null : null;

  req.body.college    = req.body.college && String(req.body.college).trim() ? String(req.body.college).trim() : 'COS';
  req.body.department = req.body.department && String(req.body.department).trim() ? String(req.body.department).trim() : 'Computer Studies Department';

  req.body.verification_status = 'pending';
  req.body.rejection_reason = null;

  next();
};
