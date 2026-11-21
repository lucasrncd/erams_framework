/**
 * Verification Badge Utility
 *
 * Evaluates the user's profile against their email domain, role,
 * and verification_status to configure the verification badge data,
 * short label, native title tooltip, and visual styling.
 */

export function getBadgeData(profile) {
  if (!profile) {
    return {
      shortLabel: "Guest Account",
      fullDescription: "Guest Account — Not verified.",
      buttonClasses:
        "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200",
      iconType: "dashedCircle",
    };
  }

  const { email = "", school_email = "", role = "student", verification_status = "pending" } = profile;
  const normalizedEmail = (email || "").toLowerCase();
  const normalizedSchoolEmail = (school_email || "").toLowerCase();
  const normalizedRole = (role || "student").toLowerCase();
  const normalizedStatus = (verification_status || "pending").toLowerCase();

  const isEduEmail =
    normalizedSchoolEmail.endsWith("@tup.edu.ph") ||
    normalizedSchoolEmail.endsWith(".edu.ph") ||
    normalizedEmail.endsWith("@tup.edu.ph") ||
    normalizedEmail.endsWith(".edu.ph");
  const isIdVerified = normalizedStatus === "verified";

  // 1. Rejected Status
  if (normalizedStatus === "rejected") {
    return {
      shortLabel: "ID Rejected",
      fullDescription: "ID Rejected — Document re-upload required.",
      buttonClasses: "bg-red-100 text-red-800 border border-red-200 hover:bg-red-200",
      iconType: "alert",
    };
  }

  // 2. Faculty + School Email
  if (normalizedRole === "faculty") {
    if (isEduEmail) {
      return {
        shortLabel: isIdVerified ? "Verified Faculty" : "Faculty (ID Pending)",
        fullDescription:
          "Official Faculty Account — Technological University of the Philippines.",
        buttonClasses:
          "bg-[#550000]/10 text-[#550000] border border-[#550000]/30 hover:bg-[#550000]/20",
        iconType: "solidRosette",
      };
    }
    return {
      shortLabel: isIdVerified ? "Faculty · ID Verified" : "Faculty (Personal)",
      fullDescription:
        "Faculty Account (Personal) — Technological University of the Philippines.",
      buttonClasses:
        "bg-[#550000]/10 text-[#550000] border border-[#550000]/30 hover:bg-[#550000]/20",
      iconType: "solidRosette",
    };
  }

  // 3. School Email (TUP)
  if (isEduEmail) {
    if (isIdVerified) {
      return {
        shortLabel: "School email · ID Verified",
        fullDescription:
          "Signed in with a verified school email. Identity (ID) fully verified.",
        buttonClasses:
          "bg-blue-100 text-blue-800 border border-blue-200 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-200",
        iconType: "solidRosette",
      };
    }
    return {
      shortLabel: "School email",
      fullDescription:
        "Signed in with a verified school email. ID not yet verified.",
      buttonClasses:
        "bg-blue-100 text-blue-800 border border-blue-200 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-200",
      iconType: "solidRosette",
    };
  }

  // 4. Personal Account + ID Verified
  if (isIdVerified) {
    return {
      shortLabel: "Personal Acc · ID Verified",
      fullDescription:
        "Signed in with a personal account. Identity (ID) verified.",
      buttonClasses:
        "bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200",
      iconType: "solidRosette",
    };
  }

  // 5. Personal Account + ID Pending
  return {
    shortLabel: "Personal Account",
    fullDescription:
      "Personal Account — ID not yet verified. Link school email or upload ID to verify.",
    buttonClasses:
      "bg-gray-100 text-gray-700 border-2 border-dashed border-gray-400 hover:bg-gray-200",
    iconType: "dashedCircle",
  };
}
