import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { supabase } from "../../config/supabaseClient";
import VerificationBadge from "../../components/VerificationBadge";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS
   ══════════════════════════════════════════════════════════════ */

function UserIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function AcademicCapIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function ShieldCheckIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockClosedIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ClipboardDocumentListIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  );
}

function ChevronRightIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

function LogOutIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function IconCheck({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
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

/* ══════════════════════════════════════════════════════════════
   DEFAULT CLEAN MOCK FALLBACK
   ══════════════════════════════════════════════════════════════ */

const DEFAULT_PROFILE = {
  fullName: "Student User",
  firstName: "Student",
  lastName: "User",
  initials: "SU",
  email: "student@tup.edu.ph",
  role: "Student",
  idNumber: "TUP-23-2213",
  verification_status: "pending",
};

/* ══════════════════════════════════════════════════════════════
   DATA EXTRACTION & SANITIZATION HELPERS
   ══════════════════════════════════════════════════════════════ */

function parseUserData(raw) {
  if (!raw) return DEFAULT_PROFILE;

  const p = raw.profile || raw;
  const meta = raw.user_metadata || {};

  // 1. Resolve first & last names
  let firstName = (p.first_name || meta.first_name || "").trim();
  let lastName = (p.last_name || meta.last_name || "").trim();

  if (!firstName && !lastName) {
    const rawFullName = (p.name || p.full_name || meta.full_name || meta.name || "").trim();
    if (rawFullName) {
      const parts = rawFullName.split(/\s+/);
      firstName = parts[0] || "";
      lastName = parts.slice(1).join(" ") || "";
    }
  }

  // 2. Resolve raw email
  const email = (p.email || raw.email || meta.email || "").trim() || "student@tup.edu.ph";

  // 3. Resolve role
  const role = (p.role || meta.role || "Student").trim();

  // 4. Resolve ID Number
  const idNumber = (p.id_number || p.idNumber || meta.id_number || "TUP-23-2213").trim();

  // 5. Resolve verification status
  const verification_status = (p.verification_status || meta.verification_status || "pending").toLowerCase();

  // 6. Construct formatted full name
  let fullName = "Student User";
  if (firstName || lastName) {
    fullName = `${firstName} ${lastName}`.trim();
  } else if (p.name || meta.full_name) {
    fullName = (p.name || meta.full_name).trim();
  }

  // 7. Compute avatar initials
  let initials = "SU";
  if (firstName && lastName) {
    initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  } else if (fullName && fullName !== "Student User") {
    const parts = fullName.split(/\s+/);
    if (parts.length >= 2) {
      initials = `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
    } else if (parts[0]) {
      initials = parts[0].slice(0, 2).toUpperCase();
    }
  }

  return {
    firstName: firstName || "Student",
    lastName: lastName || "User",
    fullName,
    initials,
    email,
    role,
    idNumber,
    verification_status,
  };
}

function formatRole(role) {
  if (!role) return "Student";
  const str = String(role).trim();
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Resolves affiliation title and subtitle dynamically based on email domain.
 * - Institutional (@tup.edu.ph / .edu.ph): "Technological University of the Philippines. Confirmed via school email."
 * - Personal email (!isEduEmail): "Personal Account • University affiliation unconfirmed"
 */
function getAffiliationData(role, email = "") {
  const normalizedRole = formatRole(role || "student");
  const normalizedEmail = (email || "").toLowerCase();
  const isEduEmail = normalizedEmail.endsWith("@tup.edu.ph") || normalizedEmail.endsWith(".edu.ph");

  if (!isEduEmail) {
    return {
      title: normalizedRole,
      subtitle: "Personal Account • University affiliation unconfirmed",
      isEduEmail: false,
    };
  }

  return {
    title: normalizedRole,
    subtitle: "Technological University of the Philippines. Confirmed via school email.",
    isEduEmail: true,
  };
}

/* ══════════════════════════════════════════════════════════════
   MAIN USER PROFILE COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function UserProfile({ initialData = null }) {
  const navigate = useNavigate();

  // Hydrate from localStorage synchronously on initial render
  const [profile, setProfile] = useState(() => {
    try {
      const cached = localStorage.getItem("user_profile");
      if (cached) {
        return parseUserData(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Unable to read cached user profile:", err);
    }
    return initialData ? parseUserData(initialData) : DEFAULT_PROFILE;
  });

  // Dynamic Supabase session & profile loader
  useEffect(() => {
    let isMounted = true;

    async function fetchSessionAndProfile() {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        let authUser = session?.user;
        if (!authUser) {
          const { data: { user } } = await supabase.auth.getUser();
          authUser = user;
        }

        if (authUser) {
          const { data: dbProfile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", authUser.id)
            .maybeSingle();

          if (dbProfile) {
            const merged = {
              ...authUser,
              profile: dbProfile,
              ...dbProfile,
              email: authUser.email || dbProfile.email,
            };
            if (isMounted) {
              const parsed = parseUserData(merged);
              setProfile(parsed);
              localStorage.setItem("user_profile", JSON.stringify(merged));
            }
            return;
          } else {
            if (isMounted) {
              const parsed = parseUserData(authUser);
              setProfile(parsed);
            }
            return;
          }
        }

        const cached = localStorage.getItem("user_profile");
        if (cached) {
          const parsedCached = parseUserData(JSON.parse(cached));
          if (isMounted) {
            setProfile(parsedCached);
          }
          return;
        }

        if (isMounted && initialData) {
          setProfile(parseUserData(initialData));
        }
      } catch (err) {
        console.error("Error loading user profile session:", err);
      }
    }

    fetchSessionAndProfile();

    return () => {
      isMounted = false;
    };
  }, [initialData]);

  // Handle Logout / Sign Out
  const handleSignOut = async () => {
    try {
      localStorage.removeItem("user_profile");
      localStorage.removeItem("sb_token");
      sessionStorage.clear();
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      navigate("/login");
    }
  };

  // Action placeholder handlers
  const handleDeleteAccount = () => {
    console.log("Delete account placeholder");
    alert("Please contact the administrator at adminerams@tup.edu.ph to delete your account.");
  };

  const handleIdCheckClick = () => {
    console.log("ID check placeholder");
    alert("ID verification upload feature coming soon.");
  };

  const handleSchoolEmailClick = () => {
    console.log("School email link placeholder");
    alert("Link School Email modal coming soon.");
  };

  const handleChangePasswordClick = () => {
    console.log("Change password placeholder");
    alert("Change password feature coming soon.");
  };

  const affiliation = getAffiliationData(profile.role, profile.email);
  const isEduEmail = affiliation.isEduEmail;
  const isIdVerified = profile.verification_status === "verified";

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-sans">
      {/* ═══════════════════════════════════════
          A. NAVBAR
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT CONTAINER
          Clean, centered single-column layout
          ═══════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">

        {/* ═════════════════════════════════════
            SECTION 1: YOUR ACCOUNT
            ═════════════════════════════════════ */}
        <section aria-labelledby="section-account">
          <h2
            id="section-account"
            className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-2 px-1"
          >
            Your account
          </h2>

          <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-xs divide-y divide-[#ececec] overflow-hidden">
            {/* User Identity Row */}
            <div className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                {/* Circular avatar badge with user initials */}
                <div
                  className="w-12 h-12 rounded-full bg-[#550000] text-white flex items-center justify-center font-bold text-base sm:text-lg select-none shrink-0 shadow-xs"
                  aria-label={`Initials for ${profile.fullName}`}
                >
                  {profile.initials}
                </div>

                <div className="min-w-0">
                  {/* Dynamic Name + Interactive Verification Badge Button */}
                  <div className="flex items-center flex-wrap gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-[#222222] truncate m-0">
                      {profile.fullName}
                    </h3>
                    <VerificationBadge profile={profile} />
                  </div>

                  {/* Strictly Raw Supabase Email — No @username handle or · Profile suffix */}
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 truncate m-0 font-normal">
                    {profile.email}
                  </p>
                </div>
              </div>

              <div className="shrink-0 ml-4 flex items-center">
                <ChevronRightIcon className="w-5 h-5 text-[#999999]" />
              </div>
            </div>

            {/* Affiliation / Role Row */}
            <div className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors">
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#222222] m-0">
                    {affiliation.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    {affiliation.subtitle}
                  </p>
                </div>
              </div>
              <div className="shrink-0 ml-4"></div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════
            SECTION 2: VERIFICATION
            ═════════════════════════════════════ */}
        <section aria-labelledby="section-verification">
          <h2
            id="section-verification"
            className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-2 px-1"
          >
            Verification
          </h2>

          <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-xs divide-y divide-[#ececec] overflow-hidden">
            {/* School Email Row */}
            {isEduEmail ? (
              /* Verified School Email */
              <div className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                    <AcademicCapIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-[#222222] m-0">
                      School email
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                      Confirmed. Verifies your official university affiliation.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 ml-4">
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    <IconCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </div>
              </div>
            ) : (
              /* Unconfirmed Personal Email (Actionable Link) */
              <div
                onClick={handleSchoolEmailClick}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSchoolEmailClick();
                  }
                }}
                className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors cursor-pointer group focus:outline-none focus:bg-[#faf8f8]"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                    <AcademicCapIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0">
                      School email
                    </h3>
                    <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                      Optional. Link your school email to confirm student affiliation.
                    </p>
                  </div>
                </div>

                <div className="shrink-0 ml-4 flex items-center gap-1.5">
                  <span className="text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                    Unconfirmed
                  </span>
                  <ChevronRightIcon className="w-4 h-4 text-[#999999] group-hover:text-[#222222] transition-colors" />
                </div>
              </div>
            )}

            {/* ID Check Row */}
            <div
              onClick={handleIdCheckClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleIdCheckClick();
                }
              }}
              className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors cursor-pointer group focus:outline-none focus:bg-[#faf8f8]"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0">
                    ID check
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    Required. Upload ID to borrow items.
                  </p>
                </div>
              </div>

              <div className="shrink-0 ml-4 flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
                {isIdVerified ? (
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    <IconCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                ) : profile.verification_status === "rejected" ? (
                  <span className="text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    Rejected
                    <ChevronRightIcon className="w-4 h-4 text-red-400" />
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5 text-[#666666] group-hover:text-[#222222] transition-colors">
                    <span>Not checked</span>
                    <ChevronRightIcon className="w-4 h-4 text-[#999999] group-hover:text-[#222222] transition-colors" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════
            SECTION 3: PREFERENCES
            ═════════════════════════════════════ */}
        <section aria-labelledby="section-preferences">
          <h2
            id="section-preferences"
            className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-2 px-1"
          >
            Preferences
          </h2>

          <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-xs divide-y divide-[#ececec] overflow-hidden">
            {/* Change Password Row */}
            <div
              onClick={handleChangePasswordClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleChangePasswordClick();
                }
              }}
              className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors cursor-pointer group focus:outline-none focus:bg-[#faf8f8]"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                  <LockClosedIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0">
                    Change password
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    Update your login password and security settings.
                  </p>
                </div>
              </div>

              <div className="shrink-0 ml-4 flex items-center">
                <ChevronRightIcon className="w-5 h-5 text-[#999999] group-hover:text-[#222222] transition-colors" />
              </div>
            </div>

            {/* My Request Row */}
            <div
              onClick={() => navigate("/user/requests")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate("/user/requests");
                }
              }}
              className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#faf8f8] transition-colors cursor-pointer group focus:outline-none focus:bg-[#faf8f8]"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                  <ClipboardDocumentListIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0">
                    My Request
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    View and track the status of your equipment and resource requests.
                  </p>
                </div>
              </div>

              <div className="shrink-0 ml-4 flex items-center">
                <ChevronRightIcon className="w-5 h-5 text-[#999999] group-hover:text-[#222222] transition-colors" />
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════
            SECTION 4: ACCOUNT ACTIONS (BOTTOM)
            ═════════════════════════════════════ */}
        <section className="pt-2 flex flex-col items-center gap-2" aria-label="Account Actions">
          {/* Sign Out Button */}
          <button
            id="btn-profile-signout"
            type="button"
            onClick={handleSignOut}
            className="w-full border border-[#d3d3d3] hover:bg-[#f7f3f3] text-[#222222] font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all bg-white"
          >
            <LogOutIcon className="w-5 h-5 text-[#550000]" />
            <span>Sign Out</span>
          </button>

          {/* Delete Account Button */}
          <button
            id="btn-delete-account"
            type="button"
            onClick={handleDeleteAccount}
            className="text-red-600 hover:text-red-700 font-semibold text-sm py-2 hover:underline cursor-pointer block mx-auto text-center mt-2 bg-transparent border-0"
          >
            Delete Account
          </button>
        </section>

      </main>
    </div>
  );
}
