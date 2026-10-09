import React from 'react';

/**
 * RegistrationSuccessModal
 *
 * Pop-up modal displayed upon receiving HTTP 201 from /api/auth/register.
 * Renders complete profile summary information and allows user to proceed to login.
 */
export default function RegistrationSuccessModal({ isOpen, data, onGoToLogin }) {
  if (!isOpen || !data) return null;

  const isStudent = (data.role || '').toLowerCase() === 'student';

  // Construct full name with optional middle and extension names
  const fullName = [
    data.first_name,
    data.middle_name,
    data.last_name,
    data.ext_name,
  ]
    .filter(Boolean)
    .join(' ');

  // Format birthdate nicely if valid string
  const formatBirthdate = (dobStr) => {
    if (!dobStr) return 'N/A';
    try {
      const date = new Date(dobStr + (dobStr.includes('T') ? '' : 'T00:00:00'));
      if (isNaN(date.getTime())) return dobStr;
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dobStr;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-6 sm:p-8 relative">
        {/* Header Icon */}
        <div className="mx-auto w-14 h-14 bg-emerald-100 border border-emerald-200 rounded-full flex items-center justify-center mb-4 shadow-sm">
          <svg
            className="w-7 h-7 text-emerald-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Header Title & Subtitle */}
        <h2 className="text-2xl font-bold text-[#550000] text-center mb-1">
          Registration Test Passed
        </h2>
        <p className="text-sm text-gray-600 text-center mb-4">
          Account created in Supabase Auth &amp; profile saved to database.
        </p>

        {/* Summary Detail Box */}
        <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl p-4 my-4 space-y-2.5 text-sm text-[#222222]">
          {/* Account Role */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Account Role</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                isStudent
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : 'bg-purple-100 text-purple-800 border border-purple-200'
              }`}
            >
              {isStudent ? 'Student' : 'Faculty'}
            </span>
          </div>

          {/* ID Number */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">ID Number</span>
            <span className="font-mono font-bold tracking-wider text-[#550000]">
              {data.id_number || 'N/A'}
            </span>
          </div>

          {/* Full Name */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Full Name</span>
            <span className="font-medium text-right">{fullName || 'N/A'}</span>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Email</span>
            <span className="font-medium text-right text-gray-800 truncate max-w-[240px]">
              {data.email || 'N/A'}
            </span>
          </div>

          {/* Birthdate */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Birthdate</span>
            <span className="font-medium text-right">
              {formatBirthdate(data.birthdate)}
            </span>
          </div>

          {/* College & Department */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">College &amp; Dept</span>
            <span className="font-medium text-right text-xs sm:text-sm">
              {data.college || 'COS'} &mdash; {data.department || 'Computer Studies Department'}
            </span>
          </div>

          {/* Academic Info (Student only) */}
          {isStudent && (
            <div className="flex items-center justify-between py-1 border-b border-gray-200">
              <span className="font-semibold text-gray-600">Academic Info</span>
              <span className="font-medium text-right">
                {data.course || 'BSCS'} &mdash; Year {data.year || '1'}, Block {data.block || 'A'}
              </span>
            </div>
          )}

          {/* Status */}
          <div className="flex items-center justify-between pt-1">
            <span className="font-semibold text-gray-600">Status</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Pending Admin Approval (is_approved: null)
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={onGoToLogin}
            className="w-full py-3 bg-[#550000] hover:bg-[#3a0000] text-white font-semibold text-sm rounded-xl shadow-md transition-all cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </div>
    </div>
  );
}
