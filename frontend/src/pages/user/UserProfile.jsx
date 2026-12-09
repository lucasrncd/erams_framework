import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import VerificationBadge from "../../components/VerificationBadge";
import {
  getStoredUser,
  fetchLatestUserProfile,
  clearUserSession,
} from "../../utils/authSession";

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

function XMarkIcon({ className = "w-5 h-5" }) {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   DEFAULT CLEAN MOCK FALLBACK
   ══════════════════════════════════════════════════════════════ */

const DEFAULT_PROFILE = {
  id: "",
  fullName: "Student User",
  firstName: "Student",
  lastName: "User",
  initials: "SU",
  email: "student@tup.edu.ph",
  school_email: null,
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

  // 3. Resolve school_email
  const schoolEmail = (p.school_email || raw.school_email || meta.school_email || "").trim();

  // 4. Resolve role
  const role = (p.role || meta.role || "Student").trim();

  // 5. Resolve ID Number
  const idNumber = (p.id_number || p.idNumber || meta.id_number || "TUP-23-2213").trim();

  // 6. Resolve verification status
  const verification_status = (p.verification_status || meta.verification_status || "pending").toLowerCase();

  // 7. Resolve user ID
  const id = p.id || raw.id || meta.id || raw.auth_user_id || "";

  // 8. Construct formatted full name
  let fullName = "Student User";
  if (firstName || lastName) {
    fullName = `${firstName} ${lastName}`.trim();
  } else if (p.name || meta.full_name) {
    fullName = (p.name || meta.full_name).trim();
  }

  // 9. Compute avatar initials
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
    id,
    firstName: firstName || "Student",
    lastName: lastName || "User",
    fullName,
    initials,
    email,
    school_email: schoolEmail || null,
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
function getAffiliationData(role, email = "", schoolEmail = "") {
  const normalizedRole = formatRole(role || "student");
  const normalizedEmail = (email || "").toLowerCase();
  const normalizedSchoolEmail = (schoolEmail || "").toLowerCase();
  const isEduEmail =
    normalizedSchoolEmail.endsWith("@tup.edu.ph") ||
    normalizedSchoolEmail.endsWith(".edu.ph") ||
    normalizedEmail.endsWith("@tup.edu.ph") ||
    normalizedEmail.endsWith(".edu.ph");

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
   API REQUEST HELPERS FOR SCHOOL EMAIL OTP
   ══════════════════════════════════════════════════════════════ */

async function sendSchoolOtpRequest(userId, schoolEmail, userEmail) {
  const payload = { userId, schoolEmail, userEmail };
  try {
    const res = await fetch("/api/auth/send-school-email-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res;
  } catch {
    return fetch("http://localhost:5000/api/auth/send-school-email-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }
}

async function verifySchoolOtpRequest(userId, schoolEmail, token, userEmail) {
  const payload = { userId, schoolEmail, token, userEmail };
  try {
    const res = await fetch("/api/auth/verify-school-email-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res;
  } catch {
    return fetch("http://localhost:5000/api/auth/verify-school-email-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }
}

function formatCountdown(seconds) {
  const safeSec = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(safeSec / 60);
  const s = safeSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ══════════════════════════════════════════════════════════════
   MAIN USER PROFILE COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function UserProfile({ initialData = null }) {
  const navigate = useNavigate();

  // Hydrate from localStorage synchronously on initial render
  const [profile, setProfile] = useState(() => {
    try {
      const cached = getStoredUser();
      if (cached) {
        return parseUserData(cached);
      }
    } catch (err) {
      console.warn("Unable to read cached user profile:", err);
    }
    return initialData ? parseUserData(initialData) : DEFAULT_PROFILE;
  });

  // Dynamic session & profile loader
  useEffect(() => {
    let isMounted = true;

    async function loadUserProfile() {
      try {
        const cached = getStoredUser();
        if (cached && isMounted) {
          setProfile(parseUserData(cached));
        }

        const freshUser = await fetchLatestUserProfile();
        if (isMounted && freshUser) {
          setProfile(parseUserData(freshUser));
        }
      } catch (err) {
        console.error("Error loading user profile session:", err);
      }
    }

    loadUserProfile();

    return () => {
      isMounted = false;
    };
  }, [initialData]);

  // Handle Logout / Sign Out
  const handleSignOut = async () => {
    try {
      await clearUserSession();
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      navigate("/login");
    }
  };

  // Modal state for School Email Verification
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showIdComingSoon, setShowIdComingSoon] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [schoolEmailInput, setSchoolEmailInput] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [otpStatus, setOtpStatus] = useState("idle"); // 'idle' | 'verifying' | 'success' | 'error'
  const [shakeKey, setShakeKey] = useState(0);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [timerActive, setTimerActive] = useState(false);
  const [otpExpiresAt, setOtpExpiresAt] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const isVerifyingRef = useRef(false);
  const otpInputRefs = useRef([]);

  // Resend cooldown timer effect (starts at 60s / 01:00 down to 00:00)
  useEffect(() => {
    let interval = null;
    if (timerActive && countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setTimerActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, countdown]);

  // Expiration check effect (strictly 3 minutes / 180 seconds window)
  useEffect(() => {
    if (!otpExpiresAt || modalStep !== 2 || otpStatus === "success") return;

    const checkExpiration = () => {
      if (Date.now() >= otpExpiresAt) {
        setIsExpired(true);
        setOtpStatus("error");
        setOtpError(
          "Verification code has expired after 3 minutes. Please request a new code."
        );
      }
    };

    const interval = setInterval(checkExpiration, 1000);
    checkExpiration();

    return () => clearInterval(interval);
  }, [otpExpiresAt, modalStep, otpStatus]);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isModalOpen) {
        handleCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  // Dynamic box styling matching OTPVerification.jsx
  const getOtpBoxClassName = (index) => {
    const isFilled = otpDigits[index] !== "";
    const base =
      "w-12 h-14 sm:w-13 sm:h-15 text-xl sm:text-2xl font-bold text-center rounded-xl outline-none transition-all duration-200 caret-black";

    if (otpStatus === "success") {
      return `${base} border-2 border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400/30 scale-102`;
    }
    if (otpStatus === "error") {
      return `${base} border-2 border-red-500 bg-red-50 text-red-700 ring-2 ring-red-400/30 animate-shake`;
    }
    return `${base} border-2 ${
      isFilled ? "border-black" : "border-[#d3d3d3]"
    } bg-white text-[#222222] focus:border-black focus:ring-2 focus:ring-black/15`;
  };

  // Modal open & close handlers
  const handleSchoolEmailClick = () => {
    setIsModalOpen(true);
    setModalStep(1);
    setSchoolEmailInput("");
    setSubmittedEmail("");
    setEmailError("");
    setOtpError("");
    setOtpStatus("idle");
    setShakeKey(0);
    setOtpDigits(["", "", "", "", "", ""]);
    setCountdown(60);
    setTimerActive(false);
    setOtpExpiresAt(null);
    setIsExpired(false);
    isVerifyingRef.current = false;
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalStep(1);
    setSchoolEmailInput("");
    setEmailError("");
    setOtpError("");
    setOtpStatus("idle");
    setShakeKey(0);
    setOtpDigits(["", "", "", "", "", ""]);
    setCountdown(60);
    setTimerActive(false);
    setOtpExpiresAt(null);
    setIsExpired(false);
    isVerifyingRef.current = false;
  };

  // Step 1: Send Verification Code
  const handleSendSchoolOtp = async (e) => {
    if (e) e.preventDefault();
    const trimmed = schoolEmailInput.trim().toLowerCase();

    if (!trimmed || !trimmed.endsWith("@tup.edu.ph")) {
      setEmailError("Please enter a valid @tup.edu.ph email address.");
      return;
    }

    setIsSendingOtp(true);
    setEmailError("");

    const currentUserId =
      profile?.id || getStoredUser()?.id || getStoredUser()?.user?.id || "";
    const currentUserEmail = profile?.email || getStoredUser()?.email || "";

    try {
      const res = await sendSchoolOtpRequest(
        currentUserId,
        trimmed,
        currentUserEmail
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setEmailError(
          data.error || "Failed to send verification code. Please try again."
        );
        setIsSendingOtp(false);
        return;
      }

      setSubmittedEmail(trimmed);
      setModalStep(2);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpStatus("idle");
      setOtpError("");
      const cooldownSec = data.resendCooldownSeconds || 60;
      setCountdown(cooldownSec);
      setTimerActive(true);
      const expirySec = data.expiresInSeconds || 180;
      setOtpExpiresAt(Date.now() + expirySec * 1000);
      setIsExpired(false);
      isVerifyingRef.current = false;
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } catch (err) {
      console.error("Error sending school email OTP:", err);
      setEmailError("Network error sending verification code. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Step 2: Resend Code
  const handleResendSchoolOtp = async () => {
    if (
      countdown > 0 ||
      isSendingOtp ||
      otpStatus === "verifying" ||
      isVerifyingRef.current
    )
      return;
    setIsSendingOtp(true);
    setOtpError("");
    setOtpStatus("idle");

    const currentUserId =
      profile?.id || getStoredUser()?.id || getStoredUser()?.user?.id || "";
    const currentUserEmail = profile?.email || getStoredUser()?.email || "";

    try {
      const res = await sendSchoolOtpRequest(
        currentUserId,
        submittedEmail,
        currentUserEmail
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setOtpStatus("error");
        setOtpError(data.error || "Failed to resend code. Please try again.");
        if (data.retryAfter) {
          setCountdown(data.retryAfter);
          setTimerActive(true);
        }
        setIsSendingOtp(false);
        return;
      }

      const cooldownSec = data.resendCooldownSeconds || 60;
      setCountdown(cooldownSec);
      setTimerActive(true);
      const expirySec = data.expiresInSeconds || 180;
      setOtpExpiresAt(Date.now() + expirySec * 1000);
      setIsExpired(false);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpStatus("idle");
      isVerifyingRef.current = false;
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } catch (err) {
      console.error("Error resending school email OTP:", err);
      setOtpStatus("error");
      setOtpError("Network error resending code. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Step 2: Execute verification against backend
  const executeVerify = async (codeToVerify) => {
    const normalizedCode = String(codeToVerify || "").replace(/\D/g, "").trim();

    if (normalizedCode.length !== 6) {
      setOtpStatus("error");
      setShakeKey((prev) => prev + 1);
      setOtpError("Please enter all 6 digits of your verification code.");
      return;
    }

    // Guard against double submission / concurrent calls
    if (
      isVerifyingRef.current ||
      otpStatus === "verifying" ||
      otpStatus === "success"
    ) {
      return;
    }
    isVerifyingRef.current = true;

    setOtpStatus("verifying");
    setIsVerifyingOtp(true);
    setOtpError("");

    const currentUserId =
      profile?.id || getStoredUser()?.id || getStoredUser()?.user?.id || "";
    const currentUserEmail = profile?.email || getStoredUser()?.email || "";

    try {
      const res = await verifySchoolOtpRequest(
        currentUserId,
        submittedEmail,
        normalizedCode,
        currentUserEmail
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setOtpStatus("error");
        setShakeKey((prev) => prev + 1);
        setOtpDigits(["", "", "", "", "", ""]);
        setOtpError(
          data.error || "Invalid or expired 6-digit code. Please try again."
        );
        setIsVerifyingOtp(false);
        isVerifyingRef.current = false;
        otpInputRefs.current[0]?.focus();
        return;
      }

      // Correct code: trigger GREEN lit state
      setOtpStatus("success");
      const verifiedEmail = data.schoolEmail || submittedEmail;

      // 1. Update localStorage user_profile
      const cached = getStoredUser() || {};
      const updatedUser = {
        ...cached,
        ...(data.user || {}),
        school_email: verifiedEmail,
      };
      setStoredUser(updatedUser);

      // 2. Update React profile state
      setProfile((prev) => ({
        ...prev,
        ...(data.user ? parseUserData(data.user) : {}),
        school_email: verifiedEmail,
      }));

      // 3. Pause briefly (800ms) for green visual confirmation, then close modal
      setTimeout(() => {
        handleCloseModal();
        setIsVerifyingOtp(false);
        isVerifyingRef.current = false;
      }, 800);
    } catch (err) {
      console.error("Error verifying school email OTP:", err);
      setOtpStatus("error");
      setShakeKey((prev) => prev + 1);
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpError("Network error verifying code. Please try again.");
      setIsVerifyingOtp(false);
      isVerifyingRef.current = false;
      otpInputRefs.current[0]?.focus();
    }
  };

  const handleManualVerifyOtp = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (
      isVerifyingRef.current ||
      otpStatus === "verifying" ||
      otpStatus === "success"
    )
      return;
    const code = otpDigits.join("");
    if (code.length === 6) {
      executeVerify(code);
    } else {
      setOtpStatus("error");
      setShakeKey((prev) => prev + 1);
      setOtpError("Please enter all 6 digits of your verification code.");
    }
  };

  const handleOtpDigitChange = (val, index) => {
    const numericChar = val.replace(/\D/g, "").slice(-1);

    // If typing after an error, reset the rest of the boxes for clean re-entry
    let updated;
    if (otpStatus === "error") {
      updated = ["", "", "", "", "", ""];
      updated[index] = numericChar;
    } else {
      updated = [...otpDigits];
      updated[index] = numericChar;
    }
    setOtpDigits(updated);

    // Reset status back to idle upon typing
    if (otpStatus !== "idle") {
      setOtpStatus("idle");
      setOtpError("");
    }

    // Auto-advance to next box if digit entered
    if (numericChar && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are filled
    const fullCode = updated.join("");
    if (
      fullCode.length === 6 &&
      updated.every((d) => d !== "") &&
      !isVerifyingRef.current &&
      otpStatus !== "verifying" &&
      otpStatus !== "success"
    ) {
      executeVerify(fullCode);
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otpDigits[index] !== "") {
        const updated = [...otpDigits];
        updated[index] = "";
        setOtpDigits(updated);
        if (otpStatus !== "idle") {
          setOtpStatus("idle");
          setOtpError("");
        }
      } else if (index > 0) {
        const updated = [...otpDigits];
        updated[index - 1] = "";
        setOtpDigits(updated);
        if (otpStatus !== "idle") {
          setOtpStatus("idle");
          setOtpError("");
        }
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    if (
      isVerifyingRef.current ||
      otpStatus === "verifying" ||
      otpStatus === "success"
    )
      return;
    const pasteData = e.clipboardData.getData("text");
    const digitsOnly = pasteData.replace(/\D/g, "").slice(0, 6);
    if (!digitsOnly) return;

    const updated = ["", "", "", "", "", ""];
    for (let i = 0; i < digitsOnly.length; i++) {
      updated[i] = digitsOnly[i] || "";
    }
    setOtpDigits(updated);

    if (otpStatus !== "idle") {
      setOtpStatus("idle");
      setOtpError("");
    }

    if (digitsOnly.length === 6) {
      otpInputRefs.current[5]?.focus();
      executeVerify(digitsOnly);
    } else {
      otpInputRefs.current[digitsOnly.length]?.focus();
    }
  };

  // Action placeholder handlers
  const handleDeleteAccount = () => {
    console.log("Delete account placeholder");
    alert("Please contact the administrator at adminerams@tup.edu.ph to delete your account.");
  };

  const handleIdCheckClick = () => {
    setShowIdComingSoon(true);
  };

  const handleChangePasswordClick = () => {
    console.log("Change password placeholder");
    alert("Change password feature coming soon.");
  };

  const affiliation = getAffiliationData(profile.role, profile.email, profile.school_email);
  const isEduEmail = affiliation.isEduEmail;
  const isIdVerified = profile.verification_status === "verified";
  const verifiedSchoolEmail = profile.school_email || (profile.email?.toLowerCase().endsWith("@tup.edu.ph") ? profile.email : "");
  const isSchoolEmailConfirmed = Boolean(profile.school_email || profile.email?.toLowerCase().endsWith("@tup.edu.ph"));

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
            {isSchoolEmailConfirmed ? (
              /* Verified / Confirmed School Email */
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
                      Confirmed. {verifiedSchoolEmail}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 ml-4">
                  <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    <IconCheck className="w-3.5 h-3.5" />
                    Confirmed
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
              aria-expanded={showIdComingSoon}
              aria-controls="id-verification-coming-soon"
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
                    <span className="ml-2 text-[10px] font-semibold tracking-wide text-[#666666] bg-[#f7f3f3] border border-[#d3d3d3] rounded-full px-2 py-0.5 align-middle">
                      (SOON)
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    Required for borrowing. Verification is coming soon.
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
                ) : profile.verification_status === "suspended" ? (
                  <span className="text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    Suspended
                    <ChevronRightIcon className="w-4 h-4 text-amber-500" />
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5 text-[#666666] group-hover:text-[#222222] transition-colors">
                    <span>Not checked</span>
                    <ChevronRightIcon className="w-4 h-4 text-[#999999] group-hover:text-[#222222] transition-colors" />
                  </div>
                )}
              </div>
            </div>
            {showIdComingSoon && (
              <div
                id="id-verification-coming-soon"
                role="status"
                className="px-5 py-3 bg-[#f7f3f3] border-t border-[#d3d3d3] text-sm font-medium text-[#550000]"
              >
                ID verification feature coming soon.
              </div>
            )}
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
                    Change password (Optional)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5 leading-snug m-0">
                    Optional. Update your login password and security settings.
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

      {/* ═══════════════════════════════════════
          SCHOOL EMAIL VERIFICATION POP-UP MODAL
          ═══════════════════════════════════════ */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs transition-opacity"
          role="dialog"
          aria-modal="true"
          aria-labelledby="school-email-modal-title"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-8 sm:p-10 text-center relative overflow-hidden space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Modal (X) */}
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute top-5 right-5 text-[#888888] hover:text-[#222222] transition-colors p-2 rounded-xl hover:bg-[#f7f3f3] cursor-pointer"
              aria-label="Close dialog"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>

            {modalStep === 1 ? (
              /* ── STEP 1: School Email Input ── */
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#550000]/10 text-[#550000] flex items-center justify-center mb-2">
                    <AcademicCapIcon className="w-8 h-8" />
                  </div>
                  <h3
                    id="school-email-modal-title"
                    className="text-2xl font-bold text-[#550000] m-0"
                  >
                    Link School Email
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed m-0">
                    Enter your TUP email address to confirm your university affiliation.
                  </p>
                </div>

                <form onSubmit={handleSendSchoolOtp} className="space-y-5 text-left">
                  <div>
                    <label
                      htmlFor="school-email-input"
                      className="block text-xs font-semibold text-[#444444] mb-1.5"
                    >
                      TUP School Email
                    </label>
                    <input
                      id="school-email-input"
                      type="email"
                      value={schoolEmailInput}
                      onChange={(e) => {
                        setSchoolEmailInput(e.target.value);
                        setEmailError("");
                      }}
                      placeholder="firstname.lastname@tup.edu.ph"
                      disabled={isSendingOtp}
                      className={`w-full px-4 py-3 text-sm rounded-xl border bg-white text-[#222222] placeholder:text-[#999999] transition-all focus:outline-none ${
                        emailError
                          ? "border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500"
                          : "border-[#d3d3d3] focus:border-black focus:ring-2 focus:ring-black/15"
                      }`}
                      autoFocus
                    />
                    {emailError && (
                      <p className="text-xs text-red-600 font-medium mt-1.5 m-0">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingOtp}
                    className="w-full py-3.5 bg-[#550000] hover:bg-[#3a0000] disabled:bg-[#550000]/60 text-white font-semibold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSendingOtp ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Sending Verification Code...</span>
                      </>
                    ) : (
                      <span>Send Verification Code</span>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              /* ── STEP 2: 6-Digit OTP Input ── */
              <div className="space-y-6">
                {/* Header Block (space-y-3) */}
                <div className="space-y-3">
                  {/* Top circular icon badge */}
                  <div
                    className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                      otpStatus === "success"
                        ? "bg-emerald-100 text-emerald-600 ring-4 ring-emerald-50"
                        : otpStatus === "error"
                        ? "bg-red-100 text-red-600 ring-4 ring-red-50"
                        : otpStatus === "verifying"
                        ? "bg-[#550000]/10 text-[#550000] animate-pulse"
                        : "bg-[#550000]/10 text-[#550000]"
                    }`}
                  >
                    {otpStatus === "success" ? (
                      <svg
                        className="w-8 h-8 text-emerald-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : otpStatus === "error" ? (
                      <svg
                        className="w-8 h-8 text-red-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                        />
                        <line x1="12" y1="8" x2="12" y2="12.5" strokeLinecap="round" strokeWidth="2.5" />
                        <circle cx="12" cy="16" r="1.1" fill="currentColor" stroke="none" />
                      </svg>
                    ) : otpStatus === "verifying" ? (
                      <svg
                        className="w-8 h-8 animate-spin text-[#550000]"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <ShieldCheckIcon className="w-8 h-8" />
                    )}
                  </div>

                  <h3
                    id="school-email-modal-title"
                    className="text-2xl font-bold text-[#550000] m-0 tracking-tight"
                  >
                    Enter 6-Digit Code
                  </h3>

                  <p className="text-sm text-[#666666] leading-relaxed m-0">
                    We sent a 6-digit verification code to
                    <br />
                    <strong className="text-sm font-bold text-[#222222] mt-1 inline-block break-all">
                      {submittedEmail}
                    </strong>
                    <br />
                    <span className="text-xs text-[#888888] inline-block mt-1">
                      Code expires in 3 minutes.
                    </span>
                  </p>
                </div>

                <form
                  onSubmit={handleManualVerifyOtp}
                  noValidate
                  className="space-y-5"
                >
                  {/* 6-Box OTP Input System */}
                  <div
                    key={shakeKey}
                    className={`flex justify-center items-center gap-2.5 sm:gap-3.5 py-2 ${
                      otpStatus === "error" ? "animate-shake" : ""
                    }`}
                    onPaste={handleOtpPaste}
                  >
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpInputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={digit}
                        disabled={otpStatus === "verifying" || otpStatus === "success"}
                        onChange={(e) => handleOtpDigitChange(e.target.value, index)}
                        onKeyDown={(e) => handleOtpKeyDown(e, index)}
                        aria-label={`Digit ${index + 1} of verification code`}
                        className={getOtpBoxClassName(index)}
                      />
                    ))}
                  </div>

                  {/* Error / Status Feedback Area */}
                  <div className="min-h-[20px] flex items-center justify-center">
                    {otpStatus === "error" && otpError ? (
                      <p className="text-xs sm:text-sm font-medium text-red-600 m-0 animate-fade-in text-center">
                        {otpError}
                      </p>
                    ) : otpStatus === "success" ? (
                      <p className="text-xs sm:text-sm font-medium text-emerald-600 m-0 animate-fade-in flex items-center gap-1.5">
                        <IconCheck className="w-4 h-4 text-emerald-600" />
                        <span>Verification successful! Identity confirmed.</span>
                      </p>
                    ) : null}
                  </div>

                  {/* Resend Timer Row */}
                  <div className="text-sm text-[#666666] flex items-center justify-center gap-1.5 flex-wrap">
                    <span>Didn&apos;t receive the code?</span>
                    {countdown > 0 ? (
                      <span className="text-[#888888] inline-flex items-center gap-1 font-medium">
                        Resend code in{" "}
                        <strong className="font-semibold text-[#222222]">
                          {formatCountdown(countdown)}
                        </strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={
                          isSendingOtp ||
                          otpStatus === "verifying" ||
                          otpStatus === "success"
                        }
                        onClick={handleResendSchoolOtp}
                        className="text-[#550000] font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0 text-sm transition-colors focus:outline-none disabled:opacity-50"
                      >
                        {isSendingOtp ? "Sending..." : "Resend Code"}
                      </button>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      disabled={
                        otpDigits.some((d) => d === "") ||
                        otpStatus === "verifying" ||
                        otpStatus === "success"
                      }
                      className="w-full py-3.5 bg-[#550000] hover:bg-[#3a0000] text-white font-semibold text-sm rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {otpStatus === "verifying" ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Verifying Code...</span>
                        </>
                      ) : otpStatus === "success" ? (
                        <>
                          <IconCheck className="w-4 h-4" />
                          <span>Verified!</span>
                        </>
                      ) : (
                        <span>Verify Code</span>
                      )}
                    </button>

                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setModalStep(1);
                          setOtpStatus("idle");
                          setOtpError("");
                          setOtpDigits(["", "", "", "", "", ""]);
                          setOtpExpiresAt(null);
                          setIsExpired(false);
                          isVerifyingRef.current = false;
                        }}
                        className="text-xs sm:text-sm text-[#666666] hover:text-[#222222] font-medium inline-block pt-1 cursor-pointer bg-transparent border-0 transition-colors focus:outline-none"
                      >
                        Change email
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
