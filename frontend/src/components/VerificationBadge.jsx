import { useState } from "react";

export default function VerificationBadge({ profile, className = "" }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const email = (profile?.email || "").toLowerCase();
  const schoolEmail = (profile?.school_email || "").toLowerCase();
  const role = (profile?.role || "student").toLowerCase();
  const isEduEmail =
    schoolEmail.endsWith("@tup.edu.ph") ||
    schoolEmail.endsWith(".edu.ph") ||
    email.endsWith("@tup.edu.ph") ||
    email.endsWith(".edu.ph");
  const verificationStatus = (profile?.verification_status || "pending").toLowerCase();
  const isIdVerified = verificationStatus === "verified";

  // Determine badge config
  const getConfig = () => {
    // 0. Suspended / Rejected Status
    if (verificationStatus === "suspended") {
      return {
        shortLabel: "Suspended",
        fullDescription: "Account Suspended — Please contact the administrator.",
        buttonClasses: "bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200",
        icon: (
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        ),
      };
    }
    if (verificationStatus === "rejected") {
      return {
        shortLabel: "ID Rejected",
        fullDescription: "ID verification was rejected. Please re-upload your credentials.",
        buttonClasses: "bg-red-100 text-red-800 border border-red-300 hover:bg-red-200",
        icon: (
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        ),
      };
    }

    // 1. School Email (TUP)
    if (isEduEmail) {
      if (isIdVerified) {
        return {
          shortLabel: role === "faculty" ? "Faculty · Verified" : "School email · Verified",
          fullDescription: "Signed in with an official school email. Identity (ID) fully verified.",
          buttonClasses: "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200",
          icon: (
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          ),
        };
      }
      return {
        shortLabel: "School email",
        fullDescription: "Signed in with a verified school email. ID not yet verified.",
        buttonClasses: "bg-blue-100 text-blue-800 border border-blue-200 hover:bg-blue-200",
        icon: (
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        ),
      };
    }

    // 2. Personal Account
    if (isIdVerified) {
      return {
        shortLabel: "Personal · ID Verified",
        fullDescription: "Signed in with personal email. Identity (ID) fully verified.",
        buttonClasses: "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200",
        icon: (
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        ),
      };
    }

    return {
      shortLabel: "Personal Account",
      fullDescription: "Personal Account — ID not yet verified. Link school email or upload ID to verify.",
      buttonClasses: "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200",
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M14.243 5.757a6 6 0 10-.986 9.284 1 1 0 111.087 1.678A8 8 0 1118 10a3 3 0 01-4.8 2.401A4 4 0 1114 10v1a1 1 0 102 0V10a6 6 0 00-1.757-4.243zM12 10a2 2 0 10-4 0 2 2 0 004 0z" clipRule="evenodd" />
        </svg>
      ),
    };
  };

  const badge = getConfig();
  const combinedClasses = className ? `${badge.buttonClasses} ${className}` : badge.buttonClasses;

  return (
    <button
      type="button"
      onClick={() => setIsExpanded((prev) => !prev)}
      aria-expanded={isExpanded}
      title={badge.fullDescription}
      className={`inline-flex items-center h-6 rounded-full transition-all duration-200 cursor-pointer select-none focus:outline-none focus:ring-1 focus:ring-offset-1 align-middle ml-2 ${combinedClasses}`}
    >
      {/* Icon Area */}
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center">
        {badge.icon}
      </span>

      {/* Expandable Label */}
      <span
        className={`overflow-hidden transition-[max-width,opacity] duration-200 ease-out ${
          isExpanded ? "max-w-36 opacity-100 pr-2.5" : "max-w-0 opacity-0"
        }`}
      >
        <span className="block whitespace-nowrap text-xs font-semibold">
          {badge.shortLabel}
        </span>
      </span>
    </button>
  );
}
