import React, { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";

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

function IconCalendar({ className = "w-4 h-4" }) {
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
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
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

function IconBox({ className = "w-4 h-4" }) {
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
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

function IconBook({ className = "w-4 h-4" }) {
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
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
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
   HELPER FORMATTING UTILITIES
   ══════════════════════════════════════════════════════════════ */

/**
 * Formats schedule into standard display format:
 * "[Month] [D], [YYYY] at [HH:MM AM/PM] ([Day of Week])"
 * Example: "November 7, 2026 at 10:30 AM (Saturday)"
 */
function formatScheduleDateTime(scheduleInput, fallbackTime = "") {
  if (!scheduleInput) return "Not specified";

  let dateStr = "";
  let timeStr = "";

  if (typeof scheduleInput === "object") {
    dateStr =
      scheduleInput.dateString ||
      scheduleInput.date ||
      scheduleInput.startDate ||
      "";
    timeStr =
      scheduleInput.timeString ||
      scheduleInput.time ||
      scheduleInput.startTime ||
      fallbackTime ||
      "";
  } else if (typeof scheduleInput === "string") {
    const trimmed = scheduleInput.trim();
    if (!trimmed) return "Not specified";

    // ISO string format with T (e.g. 2026-11-07T10:30:00)
    if (trimmed.includes("T")) {
      const d = new Date(trimmed);
      if (!isNaN(d.getTime())) {
        const monthName = d.toLocaleDateString("en-US", { month: "long" });
        const dayNum = d.getDate();
        const yearNum = d.getFullYear();
        const weekday = d.toLocaleDateString("en-US", { weekday: "long" });
        const timePart = d.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
        return `${monthName} ${dayNum}, ${yearNum} at ${timePart} (${weekday})`;
      }
    }

    // Match "YYYY-MM-DD" or "YYYY-MM-DD HH:MM [AM/PM]"
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})(?:\s+(.*))?$/);
    if (match) {
      dateStr = match[1];
      timeStr = match[2] || fallbackTime;
    } else {
      return trimmed;
    }
  }

  if (dateStr) {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const [y, m, d] = parts.map(Number);
        const dateObj = new Date(y, m - 1, d);
        if (!isNaN(dateObj.getTime())) {
          const monthName = dateObj.toLocaleDateString("en-US", {
            month: "long",
          });
          const dayNum = dateObj.getDate();
          const yearNum = dateObj.getFullYear();
          const weekday = dateObj.toLocaleDateString("en-US", {
            weekday: "long",
          });

          let formattedTime = (timeStr || "").trim();
          if (formattedTime) {
            // If 24h format e.g. "14:30" or "09:30" without AM/PM
            const time24Match = formattedTime.match(/^(\d{1,2}):(\d{2})$/);
            if (time24Match) {
              const hour = parseInt(time24Match[1], 10);
              const min = time24Match[2];
              const ampm = hour >= 12 ? "PM" : "AM";
              const hour12 = hour % 12 || 12;
              formattedTime = `${String(hour12).padStart(2, "0")}:${min} ${ampm}`;
            }
            return `${monthName} ${dayNum}, ${yearNum} at ${formattedTime} (${weekday})`;
          }
          return `${monthName} ${dayNum}, ${yearNum} (${weekday})`;
        }
      }
    } catch {
      // Fallback
    }
  }

  return "Schedule specified";
}

/**
 * Displays Section in compact format: "[Course] - [Year][Block]"
 * e.g., "BS Computer Science - 4B"
 */
function formatSectionDisplay(fd) {
  if (!fd) return "Not specified";

  const course = (fd.course || fd.section?.course || "").trim();
  let year =
    fd.year ?? fd.yearLevel ?? fd.section?.year ?? fd.section?.yearLevel ?? "";
  let block = (fd.block || fd.section?.block || "").toString().trim();

  // Extract numeric year from strings like "4th Year" or "4"
  if (typeof year === "string") {
    const match = year.match(/\d+/);
    if (match) year = match[0];
  }

  // Strip prefix "Block" if present (e.g. "Block B" -> "B")
  if (block) {
    block = block.replace(/^block\s*/i, "").trim();
  }

  const yearBlock = `${year}${block}`.trim();

  if (course && yearBlock) {
    return `${course} - ${yearBlock}`;
  }
  if (course) {
    return course;
  }
  if (yearBlock) {
    return yearBlock;
  }
  if (typeof fd.section === "string" && fd.section) {
    return fd.section;
  }
  return "Not specified";
}

/* ══════════════════════════════════════════════════════════════
   STEP 3: SUMMARY COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function Summary() {
  const location = useLocation();
  const navigate = useNavigate();

  // Step 4 "Coming Soon" notification modal state
  const [showStep4Modal, setShowStep4Modal] = useState(false);

  // Verification finalize state
  const [isFinalized, setIsFinalized] = useState(false);

  // 1. Retrieve Tracked Data from Step 1 & Step 2 (location.state with sessionStorage fallback)
  const step1Data = useMemo(() => {
    if (
      location.state?.itemType ||
      location.state?.selectedEquipments ||
      location.state?.selectedResource
    ) {
      return location.state;
    }
    try {
      const raw = sessionStorage.getItem("erams_request_step1");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const step2Data = useMemo(() => {
    if (location.state?.formData) return location.state.formData;
    if (location.state?.formDetails) return location.state.formDetails;
    try {
      const raw = sessionStorage.getItem("erams_request_step2");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.formData || parsed?.formDetails || parsed;
    } catch {
      return null;
    }
  }, [location.state]);

  // Determine item type ('equipment' | 'resource')
  const itemType =
    location.state?.itemType ||
    step1Data?.itemType ||
    step2Data?.itemType ||
    (step1Data?.selectedResource ? "resource" : "equipment");

  // Redirect if accessed directly without any valid selection or step data
  useEffect(() => {
    if (!step1Data && !step2Data && !location.state) {
      navigate("/request", { replace: true });
    }
  }, [step1Data, step2Data, location.state, navigate]);

  // 2. Extract selected items directly from incoming payload (No mock/hardcoded data)
  const rawEquipments =
    location.state?.selectedEquipments ||
    step1Data?.selectedEquipments ||
    step2Data?.selectedEquipments ||
    location.state?.items?.selectedItems ||
    step1Data?.items?.selectedItems ||
    null;

  const rawResource =
    location.state?.selectedResource ||
    step1Data?.selectedResource ||
    step2Data?.selectedResource ||
    location.state?.items?.resource ||
    step1Data?.items?.resource ||
    null;

  // Build verified selectedEquipments list directly from payload
  let equipmentList = [];
  if (itemType === "equipment" && rawEquipments) {
    if (Array.isArray(rawEquipments)) {
      equipmentList = rawEquipments
        .filter(
          (item) =>
            item &&
            item.selected !== false &&
            Number(item.quantity_requested || item.quantity || 0) > 0
        )
        .map((item) => ({
          ...item,
          equipment_id: item.equipment_id ?? item.id,
          equipment_name:
            item.equipment_name || item.title || item.name || "Equipment",
          model_code: item.model_code || item.modelCode || "",
          model_name: item.model_name || item.modelName || "",
          specification: item.specification || item.specs || "",
          quantity_requested: Number(
            item.quantity_requested || item.quantity || 1
          ),
          quantity: Number(item.quantity_requested || item.quantity || 1),
        }));
    } else if (typeof rawEquipments === "object") {
      equipmentList = Object.entries(rawEquipments)
        .filter(
          ([, item]) =>
            item &&
            item.selected !== false &&
            Number(item.quantity_requested || item.quantity || 0) > 0
        )
        .map(([id, item]) => ({
          ...item,
          equipment_id: item.equipment_id ?? item.id ?? id,
          equipment_name:
            item.equipment_name || item.title || item.name || "Equipment",
          model_code: item.model_code || item.modelCode || "",
          model_name: item.model_name || item.modelName || "",
          specification: item.specification || item.specs || "",
          quantity_requested: Number(
            item.quantity_requested || item.quantity || 1
          ),
          quantity: Number(item.quantity_requested || item.quantity || 1),
        }));
    }
  }

  const selectedEquipments = equipmentList;

  // Resource data bound directly from incoming payload (No mock/hardcoded data)
  const selectedResource = useMemo(() => {
    if (itemType !== "resource" || !rawResource) return null;
    return {
      ...rawResource,
      resource_id: rawResource.resource_id ?? rawResource.id,
      resource_code:
        rawResource.resource_code || rawResource.id || "RESOURCE",
      id: rawResource.resource_code || String(rawResource.resource_id || rawResource.id),
      title: rawResource.title || "Resource Title",
      authors: rawResource.authors || rawResource.author || "Not specified",
      author: rawResource.authors || rawResource.author || "Not specified",
      year: rawResource.year || "Not specified",
      course: rawResource.course || "Not specified",
      category: rawResource.category || "Not specified",
      quantity: 1,
      quantity_requested: 1,
    };
  }, [itemType, rawResource]);

  // Total counts for equipment (dynamically calculated)
  const totalEquipmentTypes = selectedEquipments.length;
  const totalEquipmentUnits = selectedEquipments.reduce(
    (sum, item) => sum + Number(item.quantity_requested || item.quantity || 1),
    0
  );

  // 3. Extract borrower and schedule details (binding from Step 2)
  const formData =
    step2Data ||
    location.state?.formData ||
    location.state?.formDetails ||
    null;

  // Purpose formatting
  const purposeDisplay =
    formData?.purpose === "Others"
      ? formData?.customPurpose || formData?.otherPurpose || "Others"
      : formData?.purpose || "Not specified";

  // Section formatting in compact [Course] - [Year][Block] format
  const sectionDisplay = formatSectionDisplay(formData);

  // Schedule formatting in [Month] [D], [YYYY] at [HH:MM AM/PM] ([Day of Week]) format
  const startOfUseDisplay = formatScheduleDateTime(
    formData?.start_of_use ||
      formData?.startSchedule ||
      formData?.startDate ||
      formData?.schedule?.start,
    formData?.startTime
  );

  const endOfUseDisplay = formatScheduleDateTime(
    formData?.end_of_use ||
      formData?.endSchedule ||
      formData?.endDate ||
      formData?.schedule?.end,
    formData?.endTime
  );

  // 4. Navigation Handlers
  const handleBackToStep2 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const returnPayload = {
      ...step1Data,
      ...location.state,
      itemType,
      selectedEquipments: rawEquipments || selectedEquipments,
      selectedResource,
      formData: step2Data || formData,
      formDetails: step2Data || formData,
    };

    navigate("/request/info", {
      state: returnPayload,
    });
  };

  const handleBackToStep1 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request", {
      state: {
        ...step1Data,
        ...location.state,
        itemType,
        selectedEquipments: rawEquipments || selectedEquipments,
        selectedResource,
        formData: step2Data || formData,
        formDetails: step2Data || formData,
      },
    });
  };

  const handleNextStep4 = () => {
    if (!isFinalized) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const verifiedPayload = {
      ...location.state,
      ...step1Data,
      itemType,
      selectedEquipments: itemType === "equipment" ? selectedEquipments : [],
      selectedResource: itemType === "resource" ? selectedResource : null,
      formData: step2Data || formData,
      formDetails: step2Data || formData,
      user_id:
        step2Data?.user_id ||
        formData?.user_id ||
        location.state?.user_id ||
        step1Data?.user?.id ||
        null,
      user: location.state?.user || step1Data?.user || null,
      isFinalized: true,
    };

    try {
      sessionStorage.setItem(
        "erams_request_verified",
        JSON.stringify(verifiedPayload)
      );
    } catch (err) {
      console.warn("Failed to save verified payload to sessionStorage:", err);
    }

    navigate("/request/terms", {
      state: verifiedPayload,
    });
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
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4"
          aria-labelledby="summary-heading"
        >
          {/* Left Side */}
          <div className="text-left w-full md:w-auto">
            <h1
              id="summary-heading"
              className="text-2xl font-bold text-[#550000] tracking-tight leading-tight m-0"
            >
              Summary
            </h1>
            <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 leading-relaxed m-0">
              Review and verify your request details and borrower information before proceeding.
            </p>
          </div>

          {/* Right Side (Compact Stepper) */}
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

              {/* Step 3: Active */}
              <li className="flex items-center gap-1.5" aria-current="step">
                <div
                  id="stepper-step-3"
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs"
                >
                  3
                </div>
                <span className="text-xs font-bold text-[#550000]">
                  Summary
                </span>
              </li>

              <span className="text-gray-300 font-bold text-xs" aria-hidden="true">
                →
              </span>

              {/* Step 4: Terms & Conditions */}
              <li className="flex items-center gap-1.5 opacity-80" title="Step 4: Terms & Conditions">
                <button
                  type="button"
                  id="stepper-step-4"
                  disabled={!isFinalized}
                  onClick={handleNextStep4}
                  className={`w-7 h-7 text-xs flex items-center justify-center rounded-full border transition-colors ${
                    isFinalized
                      ? "text-[#550000] border-[#550000] bg-white hover:bg-[#550000] hover:text-white cursor-pointer shadow-2xs"
                      : "text-[#666666] border-[#d3d3d3] bg-white cursor-not-allowed"
                  }`}
                  aria-label="Go to Step 4: Terms & Conditions"
                >
                  4
                </button>
                <span
                  onClick={isFinalized ? handleNextStep4 : undefined}
                  className={`text-xs ${
                    isFinalized
                      ? "font-semibold text-[#550000] hover:underline cursor-pointer"
                      : "text-[#666666]"
                  }`}
                >
                  Terms &amp; Conditions
                </span>
              </li>
            </ol>
          </nav>
        </section>

        {/* ═══════════════════════════════════════
            3. MAIN BODY CONTAINER (Split Rectangle Card)
            ═══════════════════════════════════════ */}
        <main className="bg-white rounded-2xl border border-[#d3d3d3] p-6 sm:p-8 shadow-sm max-w-5xl mx-auto">
          {/* Two-Column Responsive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* ────────────────────────────────────
                A. LEFT COLUMN: Item Selection Summary
                ──────────────────────────────────── */}
            <section
              className="flex flex-col h-full justify-between"
              aria-labelledby="left-column-title"
            >
              <div>
                {/* Header with Type Badge */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                  <h2
                    id="left-column-title"
                    className="text-lg font-bold text-[#222222] flex items-center gap-2 m-0"
                  >
                    {itemType === "equipment" ? (
                      <IconBox className="w-5 h-5 text-[#550000]" />
                    ) : (
                      <IconBook className="w-5 h-5 text-[#550000]" />
                    )}
                    Selected Items
                  </h2>

                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#550000]/10 text-[#550000] border border-[#550000]/20">
                    {itemType === "equipment" ? "EQUIPMENT" : "RESOURCE"}
                  </span>
                </div>

                {/* Conditional Item Rendering */}
                {itemType === "equipment" ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#666666] m-0 mb-1">
                      The following equipment and selected models will be reserved for your schedule:
                    </p>

                    {selectedEquipments.length === 0 ? (
                      <div className="border border-dashed border-[#d3d3d3] rounded-2xl bg-white p-6 text-center text-xs text-[#666666]">
                        No equipment selected. Please return to Step 1 to select equipment.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                        {selectedEquipments.map((item) => (
                          <div
                            key={item.equipment_id || item.id}
                            className="border border-[#d3d3d3] rounded-2xl bg-white p-5 flex flex-col gap-1.5 transition-all hover:border-gray-400"
                          >
                            {/* Line 1 (Horizontal row) */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-sm text-[#222222]">
                                {item.equipment_name} · {item.model_code}
                              </span>
                              <span className="font-bold text-sm text-[#222222]">
                                {item.quantity_requested || item.quantity} unit(s)
                              </span>
                            </div>

                            {/* Line 2 */}
                            <div className="text-xs font-semibold text-[#550000]">
                              {item.model_name}
                            </div>

                            {/* Line 3 */}
                            <div className="text-xs text-[#666666] leading-relaxed">
                              {item.specification}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Resource Item Display */
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#666666] m-0 mb-1">
                      Selected learning resource / thesis book:
                    </p>

                    {!selectedResource ? (
                      <div className="border border-dashed border-[#d3d3d3] rounded-2xl bg-white p-6 text-center text-xs text-[#666666]">
                        No learning resource selected. Please return to Step 1 to select a resource.
                      </div>
                    ) : (
                      <div className="border border-[#d3d3d3] rounded-2xl bg-white p-5 flex flex-col gap-3 relative">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#550000] uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-[#d3d3d3]">
                            {selectedResource.resource_code || selectedResource.id}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            1 unit
                          </span>
                        </div>

                        <div>
                          <blockquote className="text-sm font-bold text-[#222222] leading-snug m-0 border-l-2 border-[#550000] pl-2.5 italic">
                            “{selectedResource.title}”
                          </blockquote>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200/70 text-xs">
                          <div>
                            <span className="text-[10px] uppercase font-semibold text-[#666666] block tracking-wider">
                              Authors
                            </span>
                            <span className="text-xs font-medium text-[#222222]">
                              {selectedResource.authors}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] uppercase font-semibold text-[#666666] block tracking-wider">
                              Publication Year
                            </span>
                            <span className="text-xs font-medium text-[#222222]">
                              {selectedResource.year}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] uppercase font-semibold text-[#666666] block tracking-wider">
                              Course Focus
                            </span>
                            <span className="text-xs font-medium text-[#222222]">
                              {selectedResource.course}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] uppercase font-semibold text-[#666666] block tracking-wider">
                              Category
                            </span>
                            <span className="text-xs font-medium text-[#222222]">
                              {selectedResource.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Equipment Summary Footer Pill */}
              {itemType === "equipment" && (
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs bg-gray-50/80 px-3.5 py-2.5 rounded-xl border border-gray-200">
                  <span className="text-[#666666] font-medium">
                    Total Types: <strong className="text-[#222222]">{totalEquipmentTypes}</strong>
                  </span>
                  <span className="text-[#550000] font-bold bg-white px-2.5 py-1 rounded-md border border-[#d3d3d3] shadow-2xs">
                    Total Units: {totalEquipmentUnits}
                  </span>
                </div>
              )}
            </section>

            {/* ────────────────────────────────────
                B. RIGHT COLUMN: Borrower & Schedule Details
                ──────────────────────────────────── */}
            <section
              className="flex flex-col h-full"
              aria-labelledby="right-column-title"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
                <h2
                  id="right-column-title"
                  className="text-lg font-bold text-[#222222] m-0"
                >
                  Request &amp; Schedule Details
                </h2>
                <button
                  type="button"
                  id="btn-edit-details"
                  onClick={handleBackToStep2}
                  className="text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                  title="Edit details in Step 2"
                >
                  Edit Details
                </button>
              </div>

              {/* Stacked Key-Value List */}
              <div className="bg-white border border-[#d3d3d3] rounded-2xl p-6 flex flex-col gap-3.5">
                {/* Purpose */}
                <div className="border-b border-gray-200/80 pb-2.5">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                    Purpose
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {purposeDisplay}
                  </p>
                </div>

                {/* Subject / Event Title (Equipment) OR Address (Resource) */}
                {itemType === "equipment" ? (
                  <>
                    <div className="border-b border-gray-200/80 pb-2.5">
                      <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                        Subject / Event Title
                      </span>
                      <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                        {formData?.subject || "Not specified"}
                      </p>
                    </div>

                    <div className="border-b border-gray-200/80 pb-2.5">
                      <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                        Location / Room
                      </span>
                      <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                        {formData?.location ||
                          formData?.roomLocation ||
                          "Not specified"}
                      </p>
                    </div>

                    <div className="border-b border-gray-200/80 pb-2.5">
                      <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                        Endorsing Professor
                      </span>
                      <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                        {formData?.endorsing_professor ||
                          formData?.endorsingProfessor ||
                          formData?.endorsingProf ||
                          "Not specified"}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="border-b border-gray-200/80 pb-2.5">
                    <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                      CURRENT ADDRESS
                    </span>
                    <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                      {formData?.address || "Not specified"}
                    </p>
                  </div>
                )}

                {/* Section */}
                <div className="border-b border-gray-200/80 pb-2.5">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                    Section
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {sectionDisplay}
                  </p>
                </div>

                {/* Start of Use */}
                <div className="border-b border-gray-200/80 pb-2.5">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider flex items-center gap-1.5">
                    <IconCalendar className="w-3.5 h-3.5 text-[#550000]" />
                    Start of Use
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {startOfUseDisplay}
                  </p>
                </div>

                {/* End of Use / Return Schedule */}
                <div>
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider flex items-center gap-1.5">
                    <IconClock className="w-3.5 h-3.5 text-[#550000]" />
                    End of Use / Return Schedule
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {endOfUseDisplay}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* ═══════════════════════════════════════
              4. VERIFICATION & FINALIZE CHECK ACTION
              ═══════════════════════════════════════ */}
          <section
            className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-8 transition-colors"
            aria-label="Confirmation and verification"
          >
            {/* Left text */}
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isFinalized
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-white border border-[#d3d3d3] text-[#550000]"
                }`}
              >
                {isFinalized ? (
                  <IconCheck className="w-5 h-5 text-emerald-700" />
                ) : (
                  <IconShieldCheck className="w-5 h-5 text-[#550000]" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#222222] m-0">
                  Confirm Information Accuracy
                </h3>
                <p className="text-xs text-[#666666] m-0 mt-0.5">
                  Please verify that all schedule and item details are correct before proceeding.
                </p>
              </div>
            </div>

            {/* Right action toggle / confirm button */}
            <div className="shrink-0 w-full sm:w-auto flex justify-end">
              <button
                type="button"
                id="btn-finalize-toggle"
                role="checkbox"
                aria-checked={isFinalized}
                onClick={() => setIsFinalized((prev) => !prev)}
                className={`w-full sm:w-auto px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
                  isFinalized
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700"
                    : "bg-white hover:bg-gray-50 text-[#550000] border-2 border-[#550000]"
                }`}
                aria-pressed={isFinalized}
              >
                {isFinalized ? (
                  <>
                    <IconCheck className="w-4 h-4 text-white" />
                    <span>Details Verified</span>
                  </>
                ) : (
                  <span>Confirm</span>
                )}
              </button>
            </div>
          </section>

          {/* ═══════════════════════════════════════
              5. CENTERED NAVIGATION ACTION BUTTONS
              ═══════════════════════════════════════ */}
          <div className="flex items-center justify-center gap-4 mt-8 pt-6 border-t border-[#d3d3d3]">
            {/* Back Button */}
            <button
              type="button"
              id="btn-summary-back"
              onClick={handleBackToStep2}
              className="bg-white border border-[#d3d3d3] text-[#222222] hover:bg-[#f7f3f3] px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm cursor-pointer"
            >
              ← Back
            </button>

            {/* Next Button */}
            <button
              type="button"
              id="btn-summary-next"
              disabled={!isFinalized}
              onClick={handleNextStep4}
              className={`font-semibold px-8 py-2.5 rounded-xl text-sm transition-all shadow-sm ${
                !isFinalized
                  ? "opacity-50 cursor-not-allowed bg-[#d3d3d3] text-[#666666]"
                  : "bg-[#550000] hover:bg-[#3a0000] text-white cursor-pointer hover:shadow-md active:scale-98"
              }`}
            >
              Next: Terms and Condition →
            </button>
          </div>
        </main>
      </div>

      {/* ═══════════════════════════════════════
          STEP 4 PLACEHOLDER MODAL (Coming Soon)
          ═══════════════════════════════════════ */}
      {showStep4Modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowStep4Modal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-md w-full p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#550000]/10 text-[#550000] flex items-center justify-center font-bold text-sm">
                  4
                </div>
                <h4 className="text-base font-bold text-[#222222] m-0">
                  Step 4: Coming Soon
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowStep4Modal(false)}
                className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                aria-label="Close"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#666666] leading-relaxed bg-[#f7f3f3] p-4 rounded-xl border border-[#d3d3d3]">
              <p className="m-0 font-medium text-gray-800">
                Proceeding to Step 4 (Coming Soon)
              </p>
              <p className="m-0 mt-1">
                Your request details have been validated and confirmed. Step 4 (Submission &amp; Receipt) is currently in development per the strict project scope rules.
              </p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                id="btn-step4-close"
                onClick={() => setShowStep4Modal(false)}
                className="px-5 py-2 text-xs font-semibold bg-[#550000] hover:bg-[#3a0000] text-white rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
