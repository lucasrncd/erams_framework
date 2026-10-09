import { useState } from "react";
import Navbar from "../../components/Navbar";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS
   ══════════════════════════════════════════════════════════════ */

function IconMail() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-[#550000]"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function IconLock() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-[#550000]"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   DEFAULT PROFILE MOCK DATA
   ══════════════════════════════════════════════════════════════ */

const DEFAULT_PROFILE = {
  name: "John Doe",
  initials: "JD",
  idNumber: "TUP-23-2213",
  role: "Student",
  email: "john.doe@tup.edu.ph",
  college: "College of Science",
  department: "Computer Studies Department",
  course: "BS Computer Science",
  yearBlock: "4th - B",
  contactNo: "09123456789",
};

/* ══════════════════════════════════════════════════════════════
   MAIN USER PROFILE COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function UserProfile({ initialData = DEFAULT_PROFILE }) {
  // Profile state
  const [profileData, setProfileData] = useState(initialData);

  // Email update modal state
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState("");
  const [emailStatusMsg, setEmailStatusMsg] = useState(null);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility toggles
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Password submit notification state
  const [pwdFeedback, setPwdFeedback] = useState(null);

  // Handle email change submission
  const handleOpenEmailModal = () => {
    setNewEmailInput(profileData.email);
    setIsEmailModalOpen(true);
    setEmailStatusMsg(null);
  };

  const handleSaveEmail = (e) => {
    e.preventDefault();
    if (!newEmailInput || !newEmailInput.includes("@")) {
      setEmailStatusMsg({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    setProfileData((prev) => ({ ...prev, email: newEmailInput }));
    setIsEmailModalOpen(false);
    setEmailStatusMsg({ type: "success", text: "Email address updated successfully." });
    setTimeout(() => setEmailStatusMsg(null), 4000);
  };

  // Handle password form submission
  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (!currentPassword.trim()) {
      setPwdFeedback({ type: "error", text: "Please enter your current password." });
      return;
    }

    if (!newPassword) {
      setPwdFeedback({ type: "error", text: "Please enter a new password." });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdFeedback({ type: "error", text: "New passwords do not match. Please verify." });
      return;
    }

    // Success simulation
    setPwdFeedback({
      type: "success",
      text: "Password updated successfully!",
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setTimeout(() => {
      setPwdFeedback(null);
    }, 4500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-['Poppins',sans-serif]">
      {/* ═══════════════════════════════════════
          A. NAVBAR
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT CONTAINER
          ═══════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">

        {/* ─────────────────────────────────────
            B. PAGE HEADER / BANNER
            Matches UserDashboard welcome banner aesthetic
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#e8dede] p-6 sm:px-8 sm:py-7 shadow-sm flex flex-col justify-center"
          aria-labelledby="profile-heading"
        >
          <h1
            id="profile-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[#3a0000] tracking-tight leading-tight m-0"
          >
            My Profile
          </h1>
          <p className="text-sm text-[#666666] mt-1.5 font-normal leading-relaxed m-0">
            View your account details and update your credentials.
          </p>
        </section>

        {/* Global Feedback Notifications (if any) */}
        {emailStatusMsg && (
          <div
            role="alert"
            className={`flex items-center justify-between px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              emailStatusMsg.type === "success"
                ? "bg-green-50 border-green-200 text-green-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {emailStatusMsg.type === "success" && <IconCheck />}
              <span>{emailStatusMsg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setEmailStatusMsg(null)}
              className="text-gray-500 hover:text-gray-700 p-1"
              aria-label="Dismiss message"
            >
              <IconClose />
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────
            C. MAIN GRID LAYOUT
            2-Column Responsive Layout:
            Left: Profile Details (1 col)
            Right: Account Management (2 cols)
            ───────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ═════════════════════════════════════
              LEFT COLUMN: PROFILE DETAILS CARD
              ═════════════════════════════════════ */}
          <div className="lg:col-span-1">
            <section
              className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm flex flex-col"
              aria-labelledby="profile-overview-title"
            >
              <h2 id="profile-overview-title" className="sr-only">
                Profile Overview
              </h2>

              {/* User Identity Header */}
              <div className="flex flex-col items-center text-center">
                {/* Circular Avatar Badge with user initials */}
                <div
                  className="w-20 h-20 rounded-full bg-[#550000] text-white flex items-center justify-center text-2xl font-bold tracking-wider shadow-sm select-none"
                  aria-label={`Avatar for ${profileData.name}`}
                >
                  {profileData.initials || "JD"}
                </div>

                {/* Full Name */}
                <h3 className="text-xl font-bold text-[#222222] mt-3 mb-0">
                  {profileData.name}
                </h3>

                {/* ID Number */}
                <p className="text-sm text-[#666666] mt-0.5 mb-1.5 font-medium">
                  {profileData.idNumber}
                </p>

                {/* Role Badge */}
                <span className="inline-flex items-center bg-[#550000]/10 text-[#550000] text-xs font-semibold px-3 py-0.5 rounded-full mt-1">
                  {profileData.role}
                </span>
              </div>

              {/* Horizontal Divider */}
              <hr className="border-t border-[#d3d3d3] my-5" />

              {/* Academic & Contact Details (Vertical Stack) */}
              <div className="flex flex-col gap-4">
                {/* College */}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider">
                    College
                  </span>
                  <span className="text-sm font-medium text-[#222222] mt-0.5">
                    {profileData.college}
                  </span>
                </div>

                {/* Department */}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider">
                    Department
                  </span>
                  <span className="text-sm font-medium text-[#222222] mt-0.5">
                    {profileData.department}
                  </span>
                </div>

                {/* Course */}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider">
                    Course
                  </span>
                  <span className="text-sm font-medium text-[#222222] mt-0.5">
                    {profileData.course}
                  </span>
                </div>

                {/* Year & Block */}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider">
                    Year &amp; Block
                  </span>
                  <span className="text-sm font-medium text-[#222222] mt-0.5">
                    {profileData.yearBlock}
                  </span>
                </div>

                {/* Contact No. */}
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider">
                    Contact No.
                  </span>
                  <span className="text-sm font-medium text-[#222222] mt-0.5">
                    {profileData.contactNo}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* ═════════════════════════════════════
              RIGHT COLUMN: ACCOUNT MANAGEMENT (2 CARDS)
              ═════════════════════════════════════ */}
          <div className="lg:col-span-2 flex flex-col gap-6">

            {/* ── CARD 1: CHANGE / UPDATE EMAIL ── */}
            <section
              className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm"
              aria-labelledby="card-email-title"
            >
              {/* Card Title */}
              <div className="flex items-center gap-2 mb-4">
                <IconMail />
                <h2
                  id="card-email-title"
                  className="text-base font-bold text-[#550000] m-0"
                >
                  Update Email
                </h2>
              </div>

              {/* Email Field Group */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="user-email-display"
                  className="text-xs font-semibold text-[#666666] uppercase tracking-wider"
                >
                  EMAIL ADDRESS
                </label>

                {/* Input Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-1">
                  <input
                    id="user-email-display"
                    type="email"
                    value={profileData.email}
                    readOnly
                    disabled
                    aria-readonly="true"
                    className="bg-[#f7f3f3] text-[#666666] cursor-not-allowed border border-[#d3d3d3] rounded-lg px-3 py-2 flex-1 text-sm font-medium outline-none"
                  />
                  <button
                    id="btn-change-email"
                    type="button"
                    onClick={handleOpenEmailModal}
                    className="bg-[#550000] hover:bg-[#3a0000] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shrink-0 text-center"
                  >
                    Change
                  </button>
                </div>
              </div>
            </section>

            {/* ── CARD 2: CHANGE PASSWORD ── */}
            <section
              className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm"
              aria-labelledby="card-password-title"
            >
              {/* Card Title */}
              <div className="flex items-center gap-2 mb-5">
                <IconLock />
                <h2
                  id="card-password-title"
                  className="text-base font-bold text-[#550000] m-0"
                >
                  Change Password
                </h2>
              </div>

              {/* Password Feedback Banner */}
              {pwdFeedback && (
                <div
                  role="alert"
                  className={`mb-4 flex items-center justify-between px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    pwdFeedback.type === "success"
                      ? "bg-green-50 border-green-200 text-green-800"
                      : "bg-red-50 border-red-200 text-red-800"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {pwdFeedback.type === "success" && <IconCheck />}
                    <span>{pwdFeedback.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPwdFeedback(null)}
                    className="text-gray-500 hover:text-gray-700 p-1"
                    aria-label="Dismiss notification"
                  >
                    <IconClose />
                  </button>
                </div>
              )}

              {/* Form Fields */}
              <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
                {/* 1. Current Password */}
                <div className="flex flex-col gap-1.5 text-left">
                  <label
                    htmlFor="current-password"
                    className="text-xs font-semibold text-[#666666] uppercase tracking-wider"
                  >
                    CURRENT PASSWORD
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="current-password"
                      type={showCurrent ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      required
                      className="w-full rounded-lg border border-[#d3d3d3] px-3.5 py-2 text-sm text-[#222222] placeholder-gray-400 outline-none transition duration-200 focus:border-[#550000] focus:ring-1 focus:ring-[#550000]"
                      style={{ paddingRight: "2.6rem" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((p) => !p)}
                      aria-label={showCurrent ? "Hide current password" : "Show current password"}
                      className="absolute right-3 text-gray-400 hover:text-[#550000] transition-colors p-1"
                    >
                      {showCurrent ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </div>

                {/* 2. New Password */}
                <div className="flex flex-col gap-1.5 text-left">
                  <label
                    htmlFor="new-password"
                    className="text-xs font-semibold text-[#666666] uppercase tracking-wider"
                  >
                    NEW PASSWORD
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="new-password"
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      required
                      className="w-full rounded-lg border border-[#d3d3d3] px-3.5 py-2 text-sm text-[#222222] placeholder-gray-400 outline-none transition duration-200 focus:border-[#550000] focus:ring-1 focus:ring-[#550000]"
                      style={{ paddingRight: "2.6rem" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      aria-label={showNew ? "Hide new password" : "Show new password"}
                      className="absolute right-3 text-gray-400 hover:text-[#550000] transition-colors p-1"
                    >
                      {showNew ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                  {/* CRITICAL NOTE: NO helper text under this field as instructed */}
                </div>

                {/* 3. Confirm New Password */}
                <div className="flex flex-col gap-1.5 text-left">
                  <label
                    htmlFor="confirm-password"
                    className="text-xs font-semibold text-[#666666] uppercase tracking-wider"
                  >
                    CONFIRM NEW PASSWORD
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      required
                      className="w-full rounded-lg border border-[#d3d3d3] px-3.5 py-2 text-sm text-[#222222] placeholder-gray-400 outline-none transition duration-200 focus:border-[#550000] focus:ring-1 focus:ring-[#550000]"
                      style={{ paddingRight: "2.6rem" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                      className="absolute right-3 text-gray-400 hover:text-[#550000] transition-colors p-1"
                    >
                      {showConfirm ? <IconEyeOff /> : <IconEye />}
                    </button>
                  </div>
                </div>

                {/* Action Button: Left-aligned */}
                <div className="pt-2 flex justify-start">
                  <button
                    id="btn-change-password"
                    type="submit"
                    className="bg-[#550000] hover:bg-[#3a0000] text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-sm transition-all duration-200 cursor-pointer"
                  >
                    Change Password
                  </button>
                </div>
              </form>
            </section>

          </div>
        </div>

      </main>

      {/* ── UPDATE EMAIL MODAL ── */}
      {isEmailModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-email-title"
        >
          <div className="bg-white rounded-2xl border border-[#d3d3d3] max-w-md w-full p-6 shadow-lg flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconMail />
                <h3 id="modal-email-title" className="text-lg font-bold text-[#3a0000] m-0">
                  Change Email Address
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
                aria-label="Close modal"
              >
                <IconClose />
              </button>
            </div>

            <p className="text-xs text-[#666666] m-0">
              Enter your new university or personal email address. A verification link may be sent to verify this address.
            </p>

            <form onSubmit={handleSaveEmail} className="flex flex-col gap-4 mt-1">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-email-input"
                  className="text-xs font-semibold text-[#666666] uppercase tracking-wider"
                >
                  NEW EMAIL ADDRESS
                </label>
                <input
                  id="new-email-input"
                  type="email"
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  placeholder="name@tup.edu.ph"
                  required
                  autoFocus
                  className="rounded-lg border border-[#d3d3d3] px-3.5 py-2 text-sm text-[#222222] placeholder-gray-400 outline-none transition duration-200 focus:border-[#550000] focus:ring-1 focus:ring-[#550000]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEmailModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-[#666666] hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
                >
                  Save Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
