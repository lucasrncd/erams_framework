import { logError } from '../utils/securityLog.js';
import { supabaseAdmin } from '../config/supabase.js';

const PROFILE_COLUMNS = [
  'id',
  'role',
  'id_number',
  'last_name',
  'first_name',
  'middle_name',
  'ext_name',
  'email',
  'school_email',
  'address',
  'department',
  'college',
  'year',
  'course',
  'block',
  'verification_status',
  'rejection_reason',
  'created_at',
];

const trim = (value) => String(value ?? '').trim();

const isUuid = (value) => (
  // PostgreSQL also accepts seeded UUIDs without RFC version/variant bits.
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
);

const composeName = (profile) => [
  profile.first_name,
  profile.middle_name,
  profile.last_name,
  profile.ext_name,
].filter((part) => trim(part)).join(' ');

const initials = (profile) => [
  trim(profile.first_name).charAt(0),
  trim(profile.last_name).charAt(0),
].join('').toUpperCase();

const mapWaitlistProfile = (profile) => ({
  id: profile.id,
  fullName: composeName(profile),
  email: profile.email || profile.school_email || '',
  employeeNo: profile.id_number || '',
  address: profile.address || '',
  department: profile.department || '',
  initials: initials(profile),
  role: profile.role,
  year: profile.year,
  course: profile.course || '',
  block: profile.block || '',
  createdAt: profile.created_at,
});

const getWaitlistProfiles = () => supabaseAdmin
  .from('profiles')
  .select(PROFILE_COLUMNS.join(', '))
  .eq('verification_status', 'pending')
  .in('role', ['student', 'faculty'])
  .order('created_at', { ascending: false });

const findProfile = (id) => supabaseAdmin
  .from('profiles')
  .select(PROFILE_COLUMNS.join(', '))
  .eq('id', id)
  .eq('verification_status', 'pending')
  .in('role', ['student', 'faculty'])
  .maybeSingle();

export const listWaitlist = async (req, res) => {
  try {
    const search = trim(req.query.search).toLowerCase();
    const { data, error } = await getWaitlistProfiles();

    if (error) throw error;

    const filtered = (data || []).filter((profile) => {
      if (!search) return true;
      return [
        composeName(profile),
        profile.email,
        profile.school_email,
        profile.id_number,
        profile.department,
        profile.course,
      ].some((value) => trim(value).toLowerCase().includes(search));
    });

    return res.status(200).json({
      success: true,
      data: filtered.map(mapWaitlistProfile),
    });
  } catch (error) {
    logError('adminWaitlistController.failed', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to load waitlist.',
    });
  }
};

export const getWaitlistProfile = async (req, res) => {
  const id = req.params.id;

  if (!isUuid(id)) {
    return res.status(400).json({
      success: false,
      error: 'Profile ID must be a valid UUID.',
    });
  }

  try {
    const { data, error } = await findProfile(id);
    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'Pending profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: mapWaitlistProfile(data),
    });
  } catch (error) {
    logError('adminWaitlistController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to load waitlist profile.',
    });
  }
};

export const approveWaitlistProfile = async (req, res) => {
  const id = req.params.id;

  if (!isUuid(id)) {
    return res.status(400).json({
      success: false,
      error: 'Profile ID must be a valid UUID.',
    });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ verification_status: 'verified', rejection_reason: null, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('verification_status', 'pending')
      .in('role', ['student', 'faculty'])
      .select('id, verification_status')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'Pending profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile approved.',
      data,
    });
  } catch (error) {
    logError('adminWaitlistController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to approve profile.',
    });
  }
};

export const rejectWaitlistProfile = async (req, res) => {
  const id = req.params.id;
  const reason = trim(req.body?.reason);

  if (!isUuid(id)) {
    return res.status(400).json({
      success: false,
      error: 'Profile ID must be a valid UUID.',
    });
  }

  if (!reason) {
    return res.status(400).json({
      success: false,
      error: 'A rejection reason is required.',
    });
  }

  try {
    const update = {
      verification_status: 'rejected',
      rejection_reason: reason,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(update)
      .eq('id', id)
      .eq('verification_status', 'pending')
      .in('role', ['student', 'faculty'])
      .select('id, verification_status, rejection_reason')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'Pending profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile rejected.',
      data,
    });
  } catch (error) {
    logError('adminWaitlistController.failed');
    return res.status(500).json({
      success: false,
      error: 'Failed to reject profile.',
    });
  }
};
