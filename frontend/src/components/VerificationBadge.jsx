import { useState } from "react";

export default function VerificationBadge({ profile, className = "" }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const email = (profile?.email || "").toLowerCase();
  const role = (profile?.role || "student").toLowerCase();
  const isEduEmail = email.endsWith("@tup.edu.ph") || email.endsWith(".edu.ph");
  const isIdVerified = profile?.verification_status === "verified";

  // Determine badge config
  const getConfig = () => {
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
