import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";
import { getStoredUser } from "../../utils/authSession";
import { supabase } from "../../config/supabaseClient";
import { submitRequest } from "../../services/requestService";

/* ══════════════════════════════════════════════════════════════
   HELPER UTILITIES
   ══════════════════════════════════════════════════════════════ */

function getDraft(key) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function resolveIsoTimestamp(val, fallbackTime = "") {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) return val.toISOString();
  if (typeof val === "object") {
    const dStr = val.dateString || val.date || val.startDate || val.endDate;
    const tStr = val.timeString || val.time || val.startTime || val.endTime || fallbackTime;
    if (dStr && tStr) {
      const d = new Date(`${dStr} ${tStr}`);
      if (!isNaN(d.getTime())) return d.toISOString();
    }
    if (dStr) {
      const d = new Date(dStr);
      if (!isNaN(d.getTime())) return d.toISOString();
    }
    if (val.display) {
      const d = new Date(val.display.replace(" at ", " "));
      if (!isNaN(d.getTime())) return d.toISOString();
    }
  }
  if (typeof val === "string") {
    const direct = new Date(val);
    if (!isNaN(direct.getTime())) return direct.toISOString();
    if (fallbackTime) {
      const combined = new Date(`${val.trim()} ${fallbackTime.trim()}`);
      if (!isNaN(combined.getTime())) return combined.toISOString();
    }
    const cleanDisplay = new Date(val.replace(" at ", " "));
    if (!isNaN(cleanDisplay.getTime())) return cleanDisplay.toISOString();
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS
   ══════════════════════════════════════════════════════════════ */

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

function IconShieldCheck({ className = "w-5 h-5" }) {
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

function IconShieldAlert({ className = "w-5 h-5" }) {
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
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconIdCard({ className = "w-4 h-4" }) {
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
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <line x1="15" y1="8" x2="17" y2="8" />
      <line x1="15" y1="12" x2="17" y2="12" />
      <line x1="7" y1="16" x2="17" y2="16" />
    </svg>
  );
}

function IconClock({ className = "w-4 h-4" }) {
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
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconAlertTriangle({ className = "w-4 h-4" }) {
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
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function IconFileText({ className = "w-4 h-4" }) {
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function IconClose({ className = "w-5 h-5" }) {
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
   STEP 4: TERMS & CONDITIONS COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function TermsAndConditions() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read draft sessions for persistence/fallback
  const verifiedDraft = getDraft("erams_request_verified");
  const step2Draft = getDraft("erams_request_step2");
  const step1Draft = getDraft("erams_request_step1");

  // 1. Determine item type ('equipment' | 'resource')
  const itemType =
    (location.state?.itemType ||
      verifiedDraft?.itemType ||
      step2Draft?.itemType ||
      step1Draft?.itemType) === "resource"
      ? "resource"
      : "equipment";

  // 2. User Warning Count (fallback to 0)
  const initialWarnings =
    location.state?.userWarnings ??
    location.state?.user?.warnings ??
    0;
  const [userWarnings] = useState(initialWarnings);

  // User Profile & Verification Status Guard
  const [userProfile] = useState(() => {
    try {
      const stored = localStorage.getItem("user_profile");
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.profile || parsed.user || parsed;
      }
    } catch (e) {
      console.warn("Could not read user_profile", e);
    }
    return null;
  });

  const [userEmail, setUserEmail] = useState(() => {
    try {
      const stored = localStorage.getItem("user_profile");
      if (stored) {
        const parsed = JSON.parse(stored);
        const p = parsed.profile || parsed.user || parsed;
        if (p?.email) return p.email;
        if (p?.school_email) return p.school_email;
      }
    } catch (e) {
      console.warn("Could not read user email from storage", e);
    }
    return getStoredUser()?.email || "";
  });

  useEffect(() => {
    async function loadAuthEmail() {
      if (!userEmail) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user?.email) {
            setUserEmail(data.user.email);
          }
        } catch (e) {
          console.warn("Could not load user email from supabase auth:", e);
        }
      }
    }
    loadAuthEmail();
  }, [userEmail]);

  // 3. Agreement state
  const [isAgreed, setIsAgreed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Submission & pop-up modal states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [submittedReqId, setSubmittedReqId] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  // Modal controlled checkbox states
  const [checkboxes, setCheckboxes] = useState({
    purpose: false,
    responsibility: false,
    condition: false,
  });

  const allChecked =
    checkboxes.purpose &&
    checkboxes.responsibility &&
    checkboxes.condition;

  // Sync checkboxes if already agreed
  const handleOpenModal = () => {
    if (isAgreed) {
      setCheckboxes({
        purpose: true,
        responsibility: true,
        condition: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleConfirmAgreement = () => {
    if (!allChecked) return;
    setIsAgreed(true);
    setIsModalOpen(false);
  };

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isModalOpen) handleCloseModal();
        if (showErrorModal) setShowErrorModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, showErrorModal]);

  // 4. Navigation Handlers
  const handleBackToStep3 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request/summary", {
      state: location.state,
    });
  };

  const handleBackToStep2 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request/info", {
      state: location.state,
    });
  };

  const handleBackToStep1 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request", {
      state: location.state,
    });
  };

  const handleSubmitRequest = async () => {
    if (!isAgreed || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Gather all accumulated data sources
      const vDraft = getDraft("erams_request_verified") || {};
      const s2Draft = getDraft("erams_request_step2") || {};
      const s1Draft = getDraft("erams_request_step1") || {};

      const storedUser = getStoredUser();
      let activeUserId =
        location.state?.user_id ||
        location.state?.user?.id ||
        vDraft?.user_id ||
        vDraft?.user?.id ||
        s2Draft?.user_id ||
        userProfile?.id ||
        userProfile?.user_id ||
        storedUser?.id ||
        null;

      let activeUserEmail =
        userEmail ||
        userProfile?.email ||
        userProfile?.school_email ||
        location.state?.user_email ||
        location.state?.user?.email ||
        vDraft?.user_email ||
        storedUser?.email ||
        null;

      if (!activeUserId || !activeUserEmail) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user?.id && !activeUserId) {
            activeUserId = data.user.id;
          }
          if (data?.user?.email && !activeUserEmail) {
            activeUserEmail = data.user.email;
          }
        } catch (authErr) {
          console.warn("Could not retrieve user from supabase auth:", authErr);
        }
      }

      if (activeUserEmail && activeUserEmail !== userEmail) {
        setUserEmail(activeUserEmail);
      }

      if (!activeUserId) {
        throw new Error("User session is missing. Please log in again.");
      }

      const effectiveFormData =
        location.state?.formData ||
        location.state?.formDetails ||
        vDraft?.formData ||
        vDraft?.formDetails ||
        s2Draft?.formData ||
        s2Draft?.formDetails ||
        {};

      const rawPurpose = effectiveFormData.rawPurpose || effectiveFormData.purpose || "";
      const isOthers =
        rawPurpose === "Others" ||
        (typeof rawPurpose === "string" && rawPurpose.toLowerCase().startsWith("others"));
      let finalPurpose = effectiveFormData.purpose;
      if (isOthers && (effectiveFormData.customPurpose || effectiveFormData.otherPurpose)) {
        finalPurpose = (effectiveFormData.customPurpose || effectiveFormData.otherPurpose).trim();
      } else if (effectiveFormData.purpose === "Others") {
        finalPurpose = (effectiveFormData.customPurpose || effectiveFormData.otherPurpose || "Others").trim();
      }

      // Schedule resolution
      const rawStart =
        effectiveFormData.start_of_use ||
        effectiveFormData.startSchedule ||
        effectiveFormData.startDate ||
        effectiveFormData.schedule?.start;
      const rawEnd =
        effectiveFormData.end_of_use ||
        effectiveFormData.endSchedule ||
        effectiveFormData.endDate ||
        effectiveFormData.schedule?.end;

      const resolvedStartIso = resolveIsoTimestamp(rawStart, effectiveFormData.startTime);
      const resolvedEndIso = resolveIsoTimestamp(rawEnd, effectiveFormData.endTime);

      if (!resolvedStartIso || !resolvedEndIso) {
        throw new Error("Missing or invalid start/end schedule dates. Please review Step 2.");
      }

      const rawEquipments =
        location.state?.selectedEquipments ||
        vDraft?.selectedEquipments ||
        s1Draft?.selectedEquipments ||
        s2Draft?.items?.selectedItems ||
        [];

      const rawResource =
        location.state?.selectedResource ||
        vDraft?.selectedResource ||
        s1Draft?.selectedResource ||
        s2Draft?.items?.resource ||
        null;

      let equipmentRows = [];
      if (Array.isArray(rawEquipments)) {
        equipmentRows = rawEquipments
          .filter(
            (item) =>
              item &&
              item.selected !== false &&
              Number(item.quantity_requested || item.quantity || 0) > 0
          )
          .map((item) => ({
            equipment_id: Number(item.equipment_id || item.id),
            quantity_requested: Number(item.quantity_requested || item.quantity || 1),
          }));
      } else if (rawEquipments && typeof rawEquipments === "object") {
        equipmentRows = Object.entries(rawEquipments)
          .filter(
            ([, item]) =>
              item &&
              item.selected !== false &&
              Number(item.quantity_requested || item.quantity || 0) > 0
          )
          .map(([key, item]) => ({
            equipment_id: Number(item.equipment_id || item.id || key),
            quantity_requested: Number(item.quantity_requested || item.quantity || 1),
          }));
      }

      const resolvedResourceId =
        rawResource?.resource_id ||
        rawResource?.id ||
        location.state?.selectedResource?.resource_id ||
        location.state?.selectedResource?.id ||
        null;

      // Schema constraint: address, course, year, and block reside in public.profiles.
      // NEVER send address, course, year, or block to public.request_form_tbl.
      const payload = {
        user_id: activeUserId,
        user_email: activeUserEmail || null,
        user_name:
          userProfile?.first_name || userProfile?.last_name
            ? `${userProfile?.first_name || ""} ${userProfile?.last_name || ""}`.trim()
            : undefined,
        type: itemType,
        purpose: finalPurpose || "Not specified",
        subject: itemType === "equipment" ? (effectiveFormData.subject || null) : null,
        location:
          itemType === "equipment"
            ? (effectiveFormData.location || effectiveFormData.roomLocation || null)
            : null,
        start_of_use: resolvedStartIso,
        end_of_use: resolvedEndIso,
        endorsing_professor:
          itemType === "equipment"
            ? (effectiveFormData.endorsing_professor ||
               effectiveFormData.endorsingProfessor ||
               effectiveFormData.endorsingProf ||
               null)
            : null,
        selectedEquipments:
          itemType === "equipment"
            ? equipmentRows
            : [],
        selectedResource:
          itemType === "resource" && resolvedResourceId
            ? { resource_id: Number(resolvedResourceId) }
            : null,
      };

      console.log("Submitting request payload to /api/requests:", payload);

      const data = await submitRequest(payload);

      // Success
      setSubmittedReqId(data?.reqform_id || null);

      // Clear the temporary request draft keys from sessionStorage
      try {
        sessionStorage.removeItem("erams_request_step1");
        sessionStorage.removeItem("erams_request_step2");
        sessionStorage.removeItem("erams_request_verified");
      } catch (clearErr) {
        console.warn("Could not clear request draft keys from sessionStorage:", clearErr);
      }

      setShowSuccessModal(true);
    } catch (err) {
      console.error("Submission error:", err);
      setSubmitError(
        err.message ||
          "We encountered an issue while saving your request to the database. Please check your connection and try again."
      );
      setShowErrorModal(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f7f3f3] min-h-screen pb-12 font-sans text-[#222222]">
      {/* ═══════════════════════════════════════
          1. TOP NAVBAR
          ═══════════════════════════════════════ */}
      <RequestNavbar />

      {/* Main Container */}
      <div className="w-full px-4 sm:px-6 md:px-8 mt-5">
        {/* ═══════════════════════════════════════
            2. TOP HEADER CARD (White Container)
            ═══════════════════════════════════════ */}
        <header
          className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4"
          aria-labelledby="terms-heading"
        >
          {/* Left Side */}
          <div className="text-left w-full md:w-auto">
            <h1
              id="terms-heading"
              className="text-2xl font-bold text-[#550000] tracking-tight leading-tight m-0"
            >
              Terms &amp; Conditions
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 leading-relaxed m-0">
              Read the borrowing policies, credential surrender guidelines, and penalty matrix.
            </p>
          </div>

          {/* Right Side (Compact Circled Stepper 1–4) */}
          <nav aria-label="Request flow stepper" className="shrink-0 select-none">
            <ol className="flex items-center gap-2 sm:gap-2.5 text-xs whitespace-nowrap">
              {/* Step 1: Completed */}
              <li className="flex items-center gap-1.5" title="Step 1: Select Item (Completed)">
                <button
                  type="button"
                  id="stepper-step-1"
                  onClick={handleBackToStep1}
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs hover:bg-[#3a0000] transition-colors cursor-pointer"
                  aria-label="Go back to Step 1: Select Item"
                >
                  <IconCheck className="w-3.5 h-3.5 text-white" />
                </button>
                <span
                  onClick={handleBackToStep1}
                  className="text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                >
                  Select Item
                </span>
              </li>

              <span className="text-gray-400 font-bold text-xs" aria-hidden="true">
                →
              </span>

              {/* Step 2: Completed */}
              <li className="flex items-center gap-1.5" title="Step 2: Request Info (Completed)">
                <button
                  type="button"
                  id="stepper-step-2"
                  onClick={handleBackToStep2}
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs hover:bg-[#3a0000] transition-colors cursor-pointer"
                  aria-label="Go back to Step 2: Request Info"
                >
                  <IconCheck className="w-3.5 h-3.5 text-white" />
                </button>
                <span
                  onClick={handleBackToStep2}
                  className="text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                >
                  Request Info
                </span>
              </li>

              <span className="text-gray-400 font-bold text-xs" aria-hidden="true">
                →
              </span>

              {/* Step 3: Completed */}
              <li className="flex items-center gap-1.5" title="Step 3: Summary (Completed)">
                <button
                  type="button"
                  id="stepper-step-3"
                  onClick={handleBackToStep3}
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs hover:bg-[#3a0000] transition-colors cursor-pointer"
                  aria-label="Go back to Step 3: Summary"
                >
                  <IconCheck className="w-3.5 h-3.5 text-white" />
                </button>
                <span
                  onClick={handleBackToStep3}
                  className="text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                >
                  Summary
                </span>
              </li>

              <span className="text-gray-400 font-bold text-xs" aria-hidden="true">
                →
              </span>

              {/* Step 4: Active */}
              <li className="flex items-center gap-1.5" aria-current="step">
                <div
                  id="stepper-step-4"
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs"
                >
                  4
                </div>
                <span className="text-xs font-bold text-[#550000]">
                  Terms &amp; Conditions
                </span>
              </li>
            </ol>
          </nav>
        </header>

        {/* ═══════════════════════════════════════
            4. MAIN BODY CONTAINER (Panels Layout)
            ═══════════════════════════════════════ */}
        <main className="bg-white rounded-2xl border border-[#d3d3d3] p-6 sm:p-8 shadow-sm max-w-5xl mx-auto space-y-6">

          {/* ─────────────────────────────────────
              PANEL 1 — INSTRUCTIONS & CREDENTIAL SURRENDER
              ───────────────────────────────────── */}
          <section
            aria-labelledby="panel-instructions-heading"
            className="bg-white border border-[#d3d3d3] rounded-2xl p-5 sm:p-6 transition-all"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2
                id="panel-instructions-heading"
                className="text-sm font-bold tracking-wider text-[#550000] uppercase m-0 flex items-center gap-2"
              >
                <IconFileText className="w-4 h-4 text-[#550000]" />
                Borrowing Instructions &amp; Requirements
              </h2>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider bg-[#550000]/10 text-[#550000] border border-[#550000]/20">
                {itemType === "resource" ? "Learning Resource Policy" : "Instructional Equipment Policy"}
              </span>
            </div>

            {/* Dynamic Policy Text */}
            <div className="space-y-3.5 text-xs sm:text-sm text-[#333333] leading-relaxed">
              {itemType === "resource" ? (
                <>
                  {/* Resource Policy 1: Credential Surrender */}
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-[#e5e0e0]">
                    <div className="w-8 h-8 rounded-lg bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0 mt-0.5">
                      <IconIdCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#550000] mb-0.5">
                        Credential Surrender (COR)
                      </p>
                      <p className="text-[#444444] m-0">
                        You must surrender your <strong className="text-[#222222]">Certificate of Registration (COR)</strong> upon claiming the resource. Your COR will strictly only be released once the learning resource is safely returned and inspected.
                      </p>
                    </div>
                  </div>

                  {/* Resource Policy 2: Alternative / TUP ID */}
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-[#e5e0e0]">
                    <div className="w-8 h-8 rounded-lg bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0 mt-0.5">
                      <IconShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#550000] mb-0.5">
                        Physical Identity Verification
                      </p>
                      <p className="text-[#444444] m-0">
                        Borrowers must also present their <strong className="text-[#222222]">TUP ID</strong> for physical identity verification at the counter.
                      </p>
                    </div>
                  </div>

                  {/* Resource Policy 3: 15-Minute Grace Period */}
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-[#e5e0e0]">
                    <div className="w-8 h-8 rounded-lg bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0 mt-0.5">
                      <IconClock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#550000] mb-0.5">
                        15-Minute Grace Period
                      </p>
                      <p className="text-[#444444] m-0">
                        The system grants a strict <strong className="text-[#222222]">15-minute grace period</strong> after your selected End of Use time. Returning beyond the grace period will automatically register a violation.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Equipment Policy 1: Credential Surrender */}
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-[#e5e0e0]">
                    <div className="w-8 h-8 rounded-lg bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0 mt-0.5">
                      <IconIdCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#550000] mb-0.5">
                        Credential Surrender (TUP ID)
                      </p>
                      <p className="text-[#444444] m-0">
                        You must surrender your valid <strong className="text-[#222222]">TUP Student / Faculty ID</strong> to the Faculty Department Head or the Admin prior to equipment release. Your ID will be securely held and returned only after all units are returned in working order.
                      </p>
                    </div>
                  </div>

                  {/* Equipment Policy 2: 15-Minute Grace Period */}
                  <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-[#e5e0e0]">
                    <div className="w-8 h-8 rounded-lg bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0 mt-0.5">
                      <IconClock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#550000] mb-0.5">
                        15-Minute Grace Period
                      </p>
                      <p className="text-[#444444] m-0">
                        All equipment must be returned within <strong className="text-[#222222]">15 minutes</strong> of your scheduled end time. Exceeding this grace period will trigger an immediate system penalty.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Warning Icon Strip */}
            <div className="mt-4 p-3.5 bg-amber-50/90 border border-amber-200/90 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm text-amber-900 font-medium">
              <span className="text-base select-none" aria-hidden="true">⚠️</span>
              <span>
                Failure to surrender the required credential prevents {itemType === "resource" ? "resource" : "equipment"} release.
              </span>
            </div>
          </section>

          {/* ─────────────────────────────────────
              PANEL 2 — PENALTY & VIOLATION MATRIX
              ───────────────────────────────────── */}
          <section
            aria-labelledby="panel-penalty-heading"
            className="border border-[#d3d3d3] rounded-2xl p-5 sm:p-6 bg-white space-y-4"
          >
            {/* Header */}
            <div>
              <h2
                id="panel-penalty-heading"
                className="text-sm font-bold tracking-wider text-[#550000] uppercase m-0 flex items-center gap-2"
              >
                <IconAlertTriangle className="w-4 h-4 text-[#550000]" />
                Penalty &amp; Violation Matrix
              </h2>
              <p className="text-xs text-[#666666] mt-1 mb-0">
                Borrowers are held accountable for late returns, damages, and equipment misuse under laboratory regulations.
              </p>
            </div>

            {/* Current Standing Strip */}
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                userWarnings === 0
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-amber-50 border-amber-300 text-amber-900"
              }`}
            >
              <div className="flex items-center gap-3">
                {userWarnings === 0 ? (
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700">
                    <IconShieldCheck className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
                    <IconShieldAlert className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <p className="text-xs sm:text-sm font-semibold m-0">
                    {userWarnings === 0 ? (
                      <>
                        You currently have <strong className="font-bold underline">0 warnings</strong>. Your borrowing privileges are fully active.
                      </>
                    ) : (
                      <>
                        Notice: You have <strong className="font-bold underline">{userWarnings} warning(s)</strong> on your account.
                      </>
                    )}
                  </p>
                  <p className="text-[11px] opacity-80 m-0 mt-0.5">
                    {userWarnings === 0
                      ? "Keep returning borrowed items on time to maintain active standing."
                      : "Accumulating further violations will lead to mandatory borrowing suspension."}
                  </p>
                </div>
              </div>

              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto shrink-0 ${
                  userWarnings === 0
                    ? "bg-emerald-200/60 text-emerald-900 border border-emerald-300"
                    : "bg-amber-200/70 text-amber-950 border border-amber-300"
                }`}
              >
                {userWarnings === 0 ? "Standing: Clear" : `Warnings: ${userWarnings} / 3`}
              </span>
            </div>

            {/* Disciplinary Escalation Table / List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
              {/* Tier 1 */}
              <div className="bg-white border border-[#d3d3d3] rounded-xl p-4 flex flex-col justify-between hover:border-[#550000]/30 transition-colors shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                      1st Warning
                    </span>
                    <span className="text-[11px] font-semibold text-[#666666]">Level 1</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#222222] m-0 mb-1">
                    Official Warning
                  </h3>
                  <p className="text-xs text-[#555555] m-0 leading-relaxed">
                    Record logged in system audit; no immediate suspension.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#e2dddd] text-[11px] text-[#666666]">
                  Trigger: First late return beyond 15-min grace period or minor mishandling.
                </div>
              </div>

              {/* Tier 2 */}
              <div className="bg-white border border-[#d3d3d3] rounded-xl p-4 flex flex-col justify-between hover:border-[#550000]/30 transition-colors shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md bg-orange-100 text-orange-800 border border-orange-200">
                      2nd Warning
                    </span>
                    <span className="text-[11px] font-semibold text-[#666666]">Level 2</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#222222] m-0 mb-1">
                    1-Week Suspension
                  </h3>
                  <p className="text-xs text-[#555555] m-0 leading-relaxed">
                    Account locked from submitting any new equipment or resource requests for 7 calendar days.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#e2dddd] text-[11px] text-[#666666]">
                  Trigger: Repeat tardiness or failure to report damages immediately.
                </div>
              </div>

              {/* Tier 3 */}
              <div className="bg-white border border-[#d3d3d3] rounded-xl p-4 flex flex-col justify-between hover:border-[#550000]/30 transition-colors shadow-2xs">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200">
                      3rd Warning
                    </span>
                    <span className="text-[11px] font-semibold text-[#666666]">Level 3</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#222222] m-0 mb-1">
                    Account Termination
                  </h3>
                  <p className="text-xs text-[#555555] m-0 leading-relaxed">
                    Permanent revocation of borrowing privileges and account deactivation.
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#e2dddd] text-[11px] text-[#666666]">
                  Trigger: Unreturned assets, deliberate property damage, or 3rd policy violation.
                </div>
              </div>
            </div>
          </section>

          {/* ─────────────────────────────────────
              PANEL 3 — AGREEMENT TRIGGER & CONFIRMATION
              ───────────────────────────────────── */}
          {/* ═══════════════════════════════════════
              4. BORROWER AGREEMENT TRIGGER CARD
              ═══════════════════════════════════════ */}
          <section
            aria-labelledby="panel-agreement-heading"
            className={`rounded-2xl p-5 sm:p-6 transition-all ${
              isAgreed
                ? "bg-[#f6fbf8] border border-emerald-300 shadow-2xs"
                : "bg-[#fdfbfb] border border-[#d3d3d3]"
            }`}
          >
            <h2 id="panel-agreement-heading" className="sr-only">
              Borrower Agreement Acknowledgment
            </h2>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {!isAgreed ? (
                <>
                  {/* Left Side: Notice */}
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#550000]/10 text-[#550000] flex items-center justify-center shrink-0">
                      <IconFileText className="w-5 h-5 text-[#550000]" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#222222] m-0">
                        Borrower Agreement Required
                      </p>
                      <p className="text-xs text-[#666666] m-0 mt-0.5">
                        Please read and acknowledge the borrower agreement before submitting.
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Read & Agree Trigger Button */}
                  <button
                    type="button"
                    id="btn-read-agree"
                    onClick={handleOpenModal}
                    className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer text-sm shrink-0 shadow-2xs hover:shadow-sm active:scale-98"
                  >
                    Read &amp; Agree to Terms
                  </button>
                </>
              ) : (
                <>
                  {/* Left Side: View Agreement Button */}
                  <div className="flex items-center">
                    <button
                      type="button"
                      id="btn-view-agreement"
                      onClick={handleOpenModal}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#550000] bg-white border border-[#550000] hover:bg-[#550000] hover:text-white transition-all cursor-pointer shadow-2xs hover:shadow-sm active:scale-98 shrink-0"
                      title="View agreement"
                    >
                      <IconFileText className="w-4 h-4" />
                      View Agreement
                    </button>
                  </div>

                  {/* Right Side: Terms & Condition Acknowledged with checkmark */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-bold text-[#222222] m-0 leading-tight">
                        Terms &amp; Condition Acknowledged
                      </p>
                      <p className="text-xs text-[#666666] m-0 mt-0.5">
                        Policies, guidelines, and penalty rules accepted.
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200 shadow-2xs">
                      <IconCheck className="w-5 h-5 text-emerald-700" />
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* ═══════════════════════════════════════
              5. CENTERED BOTTOM ACTION BUTTONS
              ═══════════════════════════════════════ */}
          <div className="flex items-center justify-center gap-4 pt-6 border-t border-[#d3d3d3]">
            {/* Back Button */}
            <button
              type="button"
              id="btn-terms-back"
              onClick={handleBackToStep3}
              className="bg-white border border-[#d3d3d3] text-[#222222] hover:bg-[#f7f3f3] px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm cursor-pointer active:scale-98"
            >
              ← Back
            </button>

            {/* Submit Request Button */}
            <button
              type="button"
              id="btn-terms-submit"
              disabled={!isAgreed || isSubmitting}
              onClick={handleSubmitRequest}
              className={`px-8 py-2.5 rounded-xl text-sm font-semibold transition-all select-none ${
                !isAgreed || isSubmitting
                  ? "bg-[#d3d3d3] text-[#777777] cursor-not-allowed shadow-none"
                  : "bg-[#550000] hover:bg-[#3a0000] text-white shadow-md hover:shadow-lg active:scale-98 cursor-pointer"
              }`}
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Submitting...
                </span>
              ) : (
                "Submit Request"
              )}
            </button>
          </div>
        </main>
      </div>

      {/* ═══════════════════════════════════════
          POP-UP MODAL (TermsAgreementModal)
          ═══════════════════════════════════════ */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-agreement-title"
          onClick={handleCloseModal}
        >
          {/* Modal Container */}
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl max-w-lg w-full p-6 sm:p-8 relative transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              id="btn-modal-close-x"
              onClick={handleCloseModal}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <IconClose className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="mb-6 pr-8">
              <h2
                id="modal-agreement-title"
                className="text-xl font-bold text-[#550000] tracking-tight m-0"
              >
                Borrower Agreement
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] mt-1.5 m-0 leading-relaxed">
                Check all boxes to confirm your compliance with laboratory policies.
              </p>
            </div>

            {/* Checklist */}
            <div className="space-y-3.5 mb-6">
              {itemType === "equipment" ? (
                <>
                  {/* Equipment Checkbox 1 */}
                  <label
                    htmlFor="agree-proper-use"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-proper-use"
                      checked={checkboxes.purpose}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          purpose: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I agree to use the equipment properly and only for the approved purpose.
                    </span>
                  </label>

                  {/* Equipment Checkbox 2 */}
                  <label
                    htmlFor="agree-responsibility"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-responsibility"
                      checked={checkboxes.responsibility}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          responsibility: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I accept responsibility for any damage or loss due to misuse.
                    </span>
                  </label>

                  {/* Equipment Checkbox 3 */}
                  <label
                    htmlFor="agree-good-condition"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-good-condition"
                      checked={checkboxes.condition}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          condition: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I will return the equipment in good working condition after use.
                    </span>
                  </label>
                </>
              ) : (
                <>
                  {/* Resource Checkbox 1 */}
                  <label
                    htmlFor="agree-proper-use-res"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-proper-use-res"
                      checked={checkboxes.purpose}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          purpose: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I agree to use the resource properly and only for the approved purpose.
                    </span>
                  </label>

                  {/* Resource Checkbox 2 */}
                  <label
                    htmlFor="agree-responsibility-res"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-responsibility-res"
                      checked={checkboxes.responsibility}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          responsibility: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I accept responsibility for any damage or loss due to misuse.
                    </span>
                  </label>

                  {/* Resource Checkbox 3 */}
                  <label
                    htmlFor="agree-good-condition-res"
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[#d3d3d3] hover:border-[#550000]/40 hover:bg-[#f7f3f3]/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      id="agree-good-condition-res"
                      checked={checkboxes.condition}
                      onChange={(e) =>
                        setCheckboxes((prev) => ({
                          ...prev,
                          condition: e.target.checked,
                        }))
                      }
                      className="mt-0.5 w-4 h-4 rounded text-[#550000] accent-[#550000] focus:ring-[#550000] cursor-pointer shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#222222] leading-relaxed select-none">
                      I will return the resource in good working condition after use.
                    </span>
                  </label>
                </>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#d3d3d3]">
              {/* Cancel Button */}
              <button
                type="button"
                id="btn-modal-cancel"
                onClick={handleCloseModal}
                className="bg-white border border-[#d3d3d3] text-[#222222] hover:bg-[#f7f3f3] px-5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer"
              >
                Cancel
              </button>

              {/* Agree Button */}
              <button
                type="button"
                id="btn-modal-agree"
                disabled={!allChecked}
                onClick={handleConfirmAgreement}
                className={`text-sm font-bold px-6 py-2 rounded-xl transition-all ${
                  !allChecked
                    ? "opacity-50 cursor-not-allowed bg-[#d3d3d3] text-[#666666]"
                    : "bg-[#550000] hover:bg-[#3a0000] text-white cursor-pointer shadow-sm active:scale-98"
                }`}
              >
                I Agree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          SUCCESS POP-UP MODAL
          ═══════════════════════════════════════ */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-success-title"
        >
          <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl max-w-md w-full p-6 sm:p-8 text-center">
            {/* Green Check Icon inside Soft Emerald Circle */}
            <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7"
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
            </div>

            {/* Heading */}
            <h2
              id="modal-success-title"
              className="text-2xl font-bold text-[#222222] mb-2"
            >
              Request Successfully Submitted!
            </h2>

            {/* Clear Sub-message */}
            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed m-0">
              Your request (<strong>Ticket #{submittedReqId || "REF"}</strong>) has been successfully submitted and is now <strong className="font-bold text-[#222222]">Pending</strong> approval.
            </p>

            {/* Email Confirmation Callout Box */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl p-3.5 my-4 text-xs text-[#444444] text-left space-y-1.5">
              <p className="m-0 leading-relaxed">
                ✉️ A confirmation email with your Pending status has been sent to{" "}
                <strong className="text-[#222222] font-semibold">
                  {userEmail || "your registered email"}
                </strong>.
              </p>
              <p className="m-0 text-[#666666] leading-relaxed">
                ⏳ What&apos;s next: Please wait for the department admin to review your request. You will receive an email update once it is ready to claim.
              </p>
            </div>

            {/* Action Button: Go to My Requests */}
            <button
              type="button"
              id="btn-go-to-my-requests"
              onClick={() => {
                setShowSuccessModal(false);
                window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                navigate("/user/requests");
              }}
              className="bg-[#550000] hover:bg-[#3a0000] text-white font-semibold px-6 py-2.5 rounded-xl w-full mt-2 transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-98"
            >
              Go to My Requests
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          ERROR POP-UP MODAL
          ═══════════════════════════════════════ */}
      {showErrorModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-error-title"
          onClick={() => setShowErrorModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl max-w-md w-full p-6 sm:p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Red Warning/Error Icon inside Soft Red Circle */}
            <div className="w-14 h-14 bg-red-50 border border-red-200 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-7 h-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>

            {/* Heading */}
            <h2
              id="modal-error-title"
              className="text-xl font-bold text-[#550000] mb-2"
            >
              Submission Failed
            </h2>

            {/* Body Text */}
            <p className="text-xs sm:text-sm text-[#555555] leading-relaxed m-0">
              {submitError || "We encountered an issue while saving your request to the database. Please check your connection and try again."}
            </p>

            {/* Action Buttons: Close and Retry Again */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                id="btn-error-close"
                onClick={() => setShowErrorModal(false)}
                className="bg-white border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                id="btn-error-retry"
                onClick={() => {
                  setShowErrorModal(false);
                  handleSubmitRequest();
                }}
                className="bg-[#550000] hover:bg-[#3a0000] text-white font-semibold px-6 py-2.5 rounded-xl cursor-pointer transition-all active:scale-98 shadow-sm"
              >
                Retry Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
