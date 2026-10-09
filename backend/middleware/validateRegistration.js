/**
 * Middleware: validateRegistration
 *
 * Validates and normalizes the registration request body before
 * passing control to the controller.
 *
 * Responsibilities:
 *  - Enforce required fields
 *  - Normalize role to lowercase
 *  - Block 'admin' role self-registration (403)
 *  - Enforce minimum password length (6 chars — Supabase Auth minimum)
 *  - Enforce student-specific required fields
 *  - Nullify student-only fields for faculty payloads
 */
export const validateRegistration = (req, res, next) => {
  // ── 1. Role normalization (must happen before any role checks) ──────────────
  if (req.body.role) {
    const rawRole = String(req.body.role).toLowerCase().trim();

    // Block admin self-registration
    if (rawRole === 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: you cannot self-register as admin.',
      });
    }

    req.body.role = rawRole; // mutate in place so controller receives lowercase
  }

  const { email, password, role, id_number, first_name, last_name, birthdate } = req.body;

  // ── 2. Required field checks ────────────────────────────────────────────────
  const missing = [];
  if (!email)     missing.push('email');
  if (!password)  missing.push('password');
  if (!role)      missing.push('role');
  if (!id_number) missing.push('id_number');
  if (!first_name)missing.push('first_name');
  if (!last_name) missing.push('last_name');
  if (!birthdate) missing.push('birthdate');

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Missing required fields: ${missing.join(', ')}`,
    });
  }

  // ── 3. Role whitelist ───────────────────────────────────────────────────────
  const allowedRoles = ['student', 'faculty'];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      error: `Invalid role "${role}". Allowed values: student, faculty.`,
    });
  }

  // ── 4. Email format check ───────────────────────────────────────────────────
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid email format.',
    });
  }

  // ── 5. Password minimum length (Supabase Auth requires at least 6 chars) ────
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 6 characters.',
    });
  }

  // ── 6. Student-specific required fields ────────────────────────────────────
  if (role === 'student') {
    const studentMissing = [];
    if (req.body.year  === undefined || req.body.year  === null || req.body.year  === '')
      studentMissing.push('year');
    if (!req.body.course) studentMissing.push('course');
    if (!req.body.block)  studentMissing.push('block');

    if (studentMissing.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing student-specific fields: ${studentMissing.join(', ')}`,
      });
    }
  }

  // ── 7. Faculty: nullify student-only fields ─────────────────────────────────
  if (role === 'faculty') {
    req.body.year   = null;
    req.body.course = null;
    req.body.block  = null;
  }

  next();
};

