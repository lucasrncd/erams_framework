import React from 'react';

/**
 * LoginSuccessModal
 *
 * Pop-up modal displayed upon successful dual-identifier login verification.
 * Displays user profile details returned from Supabase Auth & PostgreSQL Profiles.
 */
export default function LoginSuccessModal({ isOpen, userData, onClose }) {
  if (!isOpen || !userData) return null;

  const role = (userData.role || 'student').toLowerCase();
  const isStudent = role === 'student';
  const isFaculty = role === 'faculty';

  const fullName = [userData.first_name, userData.last_name]
    .filter(Boolean)
    .join(' ')
    .trim() || 'N/A';

  const collegeDept = (userData.college && userData.department)
    ? `${userData.college} - ${userData.department}`
    : (userData.college || userData.department || 'N/A');

  const approvalText = (userData.is_approved === 1 || userData.is_approved === true)
    ? 'Approved (1)'
    : `Pending (is_approved: ${userData.is_approved === null ? 'null' : userData.is_approved})`;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl max-w-md w-full p-6 sm:p-8 text-center relative">
        {/* Header Icon */}
        <div className="bg-emerald-100 text-emerald-600 rounded-full w-14 h-14 mx-auto flex items-center justify-center text-2xl mb-3 shadow-xs">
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

        {/* Main Heading */}
        <h2 className="text-2xl font-bold text-[#550000]">
          Login Module Test Passed
        </h2>

        {/* Subheading */}
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Dual authentication verified via Supabase Auth &amp; PostgreSQL Profiles.
        </p>

        {/* Account Details Card */}
        <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl p-4 my-4 text-left text-xs sm:text-sm space-y-1.5 text-[#222222]">
          {/* Account Role */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Account Role</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                isStudent
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : isFaculty
                  ? 'bg-purple-100 text-purple-800 border border-purple-200'
                  : 'bg-gray-100 text-gray-800 border border-gray-200'
              }`}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </span>
          </div>

          {/* Full Name */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Full Name</span>
            <span className="font-medium text-right text-[#222222]">{fullName}</span>
          </div>

          {/* ID Number */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">ID Number</span>
            <span className="font-mono font-bold tracking-wider text-[#550000]">
              {userData.id_number || 'N/A'}
            </span>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">Email</span>
            <span className="font-medium text-right text-gray-800 truncate max-w-[200px] sm:max-w-[240px]">
              {userData.email || 'N/A'}
            </span>
          </div>

          {/* College / Dept */}
          <div className="flex items-center justify-between py-1 border-b border-gray-200">
            <span className="font-semibold text-gray-600">College / Dept</span>
            <span className="font-medium text-right text-xs">
              {collegeDept}
            </span>
          </div>

          {/* Approval Status */}
          <div className="flex items-center justify-between pt-1">
            <span className="font-semibold text-gray-600">Approval Status</span>
            <span className="font-medium text-right text-xs">
              {approvalText}
            </span>
          </div>
        </div>

        {/* Modal Actions */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#550000] hover:bg-[#3a0000] text-white font-semibold rounded-xl transition-all shadow-sm cursor-pointer"
        >
          Test Another Account
        </button>
      </div>
    </div>
  );
}
