import React, { useState } from "react";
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
   EQUIPMENT LOOKUP DICTIONARY & MODEL SPECIFICATIONS
   ══════════════════════════════════════════════════════════════ */
const EQUIPMENT_TITLES = {
  "interactive-board": "Interactive Board",
  "smart-tv": "Smart TV",
  projector: "Projector",
  chair: "Chair",
  table: "Table",
  "hdmi-cable": "HDMI Cable",
  "extension-cord": "Extension Cord",
  "electric-fan": "Electric Fan",
};

const EQUIPMENT_MODEL_DETAILS = {
  // Interactive Board
  "IB-2026-1": {
    name: "Promethean ActivPanel 75\" 4K Pro",
    specs: "75\" 4K UHD Ultra-HD, 20-Point Multi-Touch, Stylus Pen, Android & Windows OS compatible, HDMI/USB-C",
  },
  // Smart TV
  "STV-2026-1": {
    name: "Samsung 55\" Crystal UHD 4K (CU7000)",
    specs: "3840x2160 4K UHD, HDR10+, 3x HDMI, 2x USB, Wireless Screen Mirroring & DeX support",
  },
  "STV-2026-2": {
    name: "LG 65\" UHD Commercial Display (UR7800)",
    specs: "65\" 4K UHD Display, Quad Core 4K Processor, Apple AirPlay 2 & Miracast, HDMI 2.1 eARC",
  },
  "STV-2026-3": {
    name: "TCL 43\" Digital Presentation Display (43S450G)",
    specs: "43\" 4K UHD Google TV, Dolby Audio, Bluetooth 5.0, Chromecast built-in, 3x HDMI",
  },
  // Projector
  "PRJ-2026-A": {
    name: "Epson EB-X06 3LCD Multimedia Projector",
    specs: "3600 Lumens Brightness, XGA (1024x768), 3LCD 3-Chip Technology, 16,000:1 Contrast, HDMI/VGA",
  },
  "PRJ-2026-B": {
    name: "ViewSonic PA503W WXGA Projector",
    specs: "3800 Lumens, WXGA (1280x800), SuperColor Technology, 22,000:1 Contrast, HDMI/VGA Inputs",
  },
  "PRJ-2026-C": {
    name: "Acer X1123HP SVGA DLP Projector",
    specs: "3600 Lumens, HDMI/VGA, XGA Resolution",
  },
  // Chair
  "CHR-2026-BLK": {
    name: "Black Ergonomic Mesh Stacking Chair",
    specs: "Breathable lumbar mesh back, contoured cushioned foam seat, chrome steel frame, integrated armrests",
  },
  "CHR-2026-WHT": {
    name: "White Conference Sled Chair",
    specs: "High-impact polypropylene white shell, sled-base chrome steel legs, non-marking protective floor glides",
  },
  "CHR-2026-CRM": {
    name: "Cream Stacking Event Chair",
    specs: "High-density stackable up to 12 chairs high, padded cream vinyl upholstery, powder-coated steel frame",
  },
  // Table
  "TBL-2026-LAB": {
    name: "Standard Lab Workstation Table",
    specs: "150cm x 75cm x 75cm, Chemical-resistant heavy laminate top, dual cable grommets, steel box-beam frame",
  },
  "TBL-2026-CNF": {
    name: "Foldable Conference Utility Table",
    specs: "180cm x 60cm x 74cm, High-density blow-molded polyethylene top, heavy-duty folding steel legs with locking rings",
  },
  // HDMI Cable
  "HDMI-2026-1.5M": {
    name: "HDMI 1.5m 4K High-Speed Cable",
    specs: "1.5 meters, HDMI 2.0 18Gbps Bandwidth, 4K@60Hz HDR, 24K Gold-Plated Connectors, Nylon Braided",
  },
  "HDMI-2026-3M": {
    name: "HDMI 3m 4K Extended Reach Cable",
    specs: "3.0 meters, HDMI 2.0 4K UHD, Triple-Shielded Oxygen-Free Copper, Molded Strain-Relief Boots",
  },
  "HDMI-2026-5M": {
    name: "HDMI 5m High-Speed Long-Run Cable",
    specs: "5.0 meters, 4K UHD 60Hz, Dual Ferrite Cores for EMI/RFI Noise Suppression, Flexible PVC Jacket",
  },
  "HDMI-2026-10M": {
    name: "HDMI 10m Heavy Duty Reel Cable",
    specs: "10.0 meters, Integrated Active Signal Booster Chipset, Heavy-Duty Armored Sheath for Stage/Auditorium",
  },
  "HDMI-2026-USBC": {
    name: "Type-C to HDMI 4K Adapter Cable (2m)",
    specs: "2.0 meters, USB Type-C (Thunderbolt 3/4 compatible) to HDMI Male, 4K@60Hz Plug-and-Play, Aluminum Shell",
  },
  "HDMI-01": {
    name: "HDMI 1.5m 4K High-Speed Cable",
    specs: "1.5 meters, HDMI 2.0 18Gbps Bandwidth, 4K@60Hz HDR, 24K Gold-Plated Connectors, Nylon Braided",
  },
  // Extension Cord
  "EXT-2026-3G": {
    name: "3-Gang 3m Universal Extension Strip",
    specs: "3 Universal Grounded Outlets, 3-Meter Cord, 10A / 2500W Max, Individual Illuminated Safety Switches",
  },
  "EXT-2026-4G": {
    name: "4-Gang 5m Heavy Duty Wheel Reel",
    specs: "4 Universal Grounded Sockets, 5-Meter Heavy-Gauge Cord, Resettable Thermal Breaker, High-Impact Reel Frame",
  },
  "EXT-2026-6G": {
    name: "6-Gang Surge Protector Power Strip",
    specs: "6 Grounded Outlets + 2 USB-A Charging Ports, 1050 Joules Surge Protection, Overload Switch, 3m Cable",
  },
  // Electric Fan
  "EF-2026-IND": {
    name: "Industrial Stand Fan 18\"",
    specs: "18-inch Precision Aluminum Blades, 3-Speed Rotary Control, 90° Wide Oscillation, Height-Adjustable Heavy Steel Pole",
  },
  "EF-2026-WAL": {
    name: "Wall-Mounted Oscillating Fan 16\"",
    specs: "16-inch Aerodynamic Blades, Dual Pull-String Speed & Oscillation Control, Thermal Fuse Motor Safety",
  },
  "EF-2026-DSK": {
    name: "Desk Turbo Air Circulator 12\"",
    specs: "12-inch Deep-Pitch Aerodynamic Grill, 3-Speed Quiet Induction Motor, 90° Vertical Tilt Head",
  },
};

function resolveEquipmentDetails(id, rawItem) {
  let modelCode = rawItem?.modelCode || "";
  let modelName = rawItem?.modelName || "";
  let specs = rawItem?.specs || rawItem?.specification || "";

  if (!modelCode && rawItem?.model) {
    if (rawItem.model.includes(" : ")) {
      const parts = rawItem.model.split(" : ");
      modelCode = parts[0].trim();
      if (!modelName) modelName = parts.slice(1).join(" : ").trim();
    } else if (rawItem.model.includes(" - ")) {
      const parts = rawItem.model.split(" - ");
      modelCode = parts[0].trim();
      if (!modelName) modelName = parts.slice(1).join(" - ").trim();
    } else {
      modelCode = rawItem.model.trim();
    }
  }

  const lookup =
    EQUIPMENT_MODEL_DETAILS[modelCode] ||
    EQUIPMENT_MODEL_DETAILS[rawItem?.model] ||
    null;

  if (lookup) {
    if (!modelName) modelName = lookup.name;
    if (!specs) specs = lookup.specs;
  }

  if (!modelCode) modelCode = "STD-01";
  if (!modelName) modelName = rawItem?.title || EQUIPMENT_TITLES[id] || "Standard Unit";
  if (!specs) specs = "3600 Lumens, HDMI/VGA, XGA Resolution";

  return { modelCode, modelName, specs };
}

/* ══════════════════════════════════════════════════════════════
   FALLBACK MOCK DATA (renders smoothly if navigated directly)
   ══════════════════════════════════════════════════════════════ */
const FALLBACK_EQUIPMENTS = {
  projector: {
    selected: true,
    title: "Projector",
    model: "PRJ-2026-C",
    modelCode: "PRJ-2026-C",
    modelName: "Acer X1123HP SVGA DLP Projector",
    specs: "3600 Lumens, HDMI/VGA, XGA Resolution",
    quantity: 1,
  },
  "hdmi-cable": {
    selected: true,
    title: "HDMI Cable",
    model: "HDMI-2026-1.5M",
    modelCode: "HDMI-2026-1.5M",
    modelName: "HDMI 1.5m 4K High-Speed Cable",
    specs: "1.5 meters, HDMI 2.0 18Gbps Bandwidth, 4K@60Hz HDR, 24K Gold-Plated Connectors, Nylon Braided",
    quantity: 1,
  },
};

const FALLBACK_RESOURCE = {
  id: "TH-2026-001",
  title: "Adaptive Autonomous Drone Navigation for Disaster Surveillance",
  author: "Gabriel Mendoza, Beatrice Alcantara, Kenneth Sy",
  year: "2026",
  course: "BSCS",
  category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
  abstract:
    "This study proposes an autonomous obstacle-avoidance and path-planning system for unmanned aerial vehicles (UAVs) operating in post-disaster terrains.",
};

const FALLBACK_FORM_DETAILS = {
  purpose: "Lecture",
  subject: "CS401 - Advanced Software Engineering",
  roomLocation: "Room 402 - Tech Building",
  endorsingProfessor: "Dr. Roberto Hernandez",
  address: "123 Ayala Blvd, Ermita, Manila",
  section: {
    course: "BS Computer Science",
    yearLevel: "4",
    block: "B",
  },
  schedule: {
    start: {
      dateString: "2026-04-24",
      timeString: "08:30 AM",
      display: "Thu, Apr 24, 2026 • 08:30 AM",
    },
    end: {
      dateString: "2026-04-24",
      timeString: "11:30 AM",
      display: "Thu, Apr 24, 2026 • 11:30 AM",
    },
  },
};

/* ══════════════════════════════════════════════════════════════
   HELPER FORMATTING UTILITIES
   ══════════════════════════════════════════════════════════════ */

/**
 * Formats schedule object into standard display format:
 * "Thursday, April 24, 2026 at 08:30 AM"
 */
function formatScheduleDateTime(scheduleObj) {
  if (!scheduleObj) return "Not specified";

  const dateStr =
    scheduleObj.dateString ||
    scheduleObj.date ||
    (typeof scheduleObj === "string" ? scheduleObj : null);
  const timeStr = scheduleObj.timeString || scheduleObj.time || "";

  if (dateStr && timeStr) {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const [y, m, d] = parts.map(Number);
        const date = new Date(y, m - 1, d);
        const longDate = date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        });
        return `${longDate} at ${timeStr}`;
      }
    } catch {
      // Fallback below
    }
  }

  if (scheduleObj.displayString) return scheduleObj.displayString;
  if (scheduleObj.display) return scheduleObj.display;
  if (scheduleObj.formattedDate && timeStr) {
    return `${scheduleObj.formattedDate} at ${timeStr}`;
  }

  return "Schedule specified";
}

/**
 * Formats section object into "Course - Year & Block"
 * e.g. "BS Computer Science - 4th Year, Block B"
 */
function formatSection(section) {
  if (!section) return "Not specified";
  if (typeof section === "string") return section;

  const course = section.course || "BS Computer Science";
  let yearStr = String(section.yearLevel || "1");
  if (yearStr === "1") yearStr = "1st Year";
  else if (yearStr === "2") yearStr = "2nd Year";
  else if (yearStr === "3") yearStr = "3rd Year";
  else if (yearStr === "4") yearStr = "4th Year";
  else if (!yearStr.toLowerCase().includes("year")) yearStr = `${yearStr} Year`;

  const block = section.block ? `Block ${section.block}` : "";
  return `${course} - ${yearStr}${block ? `, ${block}` : ""}`;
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

  // 1. Determine item type ('equipment' | 'resource')
  const itemType =
    location.state?.itemType === "resource" ? "resource" : "equipment";

  // 2. Extract selected items with fallback
  const rawEquipments =
    location.state?.selectedEquipments ||
    location.state?.items?.selectedItems ||
    null;
  const rawResource =
    location.state?.selectedResource ||
    location.state?.items?.resource ||
    null;

  // Filter equipment entries that are selected and have quantity > 0
  let equipmentList = [];
  if (itemType === "equipment") {
    if (rawEquipments && Object.keys(rawEquipments).length > 0) {
      equipmentList = Object.entries(rawEquipments)
        .filter(([, item]) => item && item.selected && item.quantity > 0)
        .map(([id, item]) => {
          const details = resolveEquipmentDetails(id, item);
          return {
            id,
            name: item.title || EQUIPMENT_TITLES[id] || id,
            modelCode: details.modelCode,
            modelName: details.modelName,
            specs: details.specs,
            quantity: item.quantity || 1,
          };
        });
    }

    // Fallback if empty
    if (equipmentList.length === 0) {
      equipmentList = Object.entries(FALLBACK_EQUIPMENTS).map(([id, item]) => {
        const details = resolveEquipmentDetails(id, item);
        return {
          id,
          name: item.title || EQUIPMENT_TITLES[id] || id,
          modelCode: details.modelCode,
          modelName: details.modelName,
          specs: details.specs,
          quantity: item.quantity,
        };
      });
    }
  }

  // Resource data with fallback
  const selectedResource =
    itemType === "resource"
      ? rawResource || FALLBACK_RESOURCE
      : null;

  // Total counts for equipment
  const totalEquipmentTypes = equipmentList.length;
  const totalEquipmentUnits = equipmentList.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  // 3. Extract borrower and schedule details with fallback
  const formDetails = location.state?.formDetails || FALLBACK_FORM_DETAILS;

  const purpose =
    formDetails.purpose ||
    FALLBACK_FORM_DETAILS.purpose;

  const section =
    formDetails.section ||
    FALLBACK_FORM_DETAILS.section;

  const subjectOrEvent =
    formDetails.subject ||
    FALLBACK_FORM_DETAILS.subject;

  const roomLocation =
    formDetails.location ||
    formDetails.roomLocation ||
    FALLBACK_FORM_DETAILS.roomLocation;

  const endorsingProf =
    formDetails.endorsingProfessor ||
    formDetails.endorsingProf ||
    FALLBACK_FORM_DETAILS.endorsingProfessor;

  const address =
    formDetails.address ||
    FALLBACK_FORM_DETAILS.address;

  const startSchedule =
    formDetails.schedule?.start ||
    FALLBACK_FORM_DETAILS.schedule.start;

  const endSchedule =
    formDetails.schedule?.end ||
    FALLBACK_FORM_DETAILS.schedule.end;

  // 4. Navigation Handlers
  const handleBackToStep2 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const persistentFormData = {
      purpose: formDetails.rawPurpose || formDetails.purpose || location.state?.formData?.purpose || "",
      rawPurpose: formDetails.rawPurpose || formDetails.purpose || location.state?.formData?.rawPurpose || "",
      otherPurpose: formDetails.otherPurpose || location.state?.formData?.otherPurpose || "",
      subject: formDetails.subject || location.state?.formData?.subject || "",
      location: formDetails.location || formDetails.roomLocation || location.state?.formData?.location || "",
      roomLocation: formDetails.location || formDetails.roomLocation || location.state?.formData?.roomLocation || "",
      endorsingProfessor: formDetails.endorsingProfessor || formDetails.endorsingProf || formDetails.endorsing_professor || location.state?.formData?.endorsingProfessor || "",
      endorsingProf: formDetails.endorsingProfessor || formDetails.endorsingProf || formDetails.endorsing_professor || location.state?.formData?.endorsingProf || "",
      endorsing_professor: formDetails.endorsingProfessor || formDetails.endorsingProf || formDetails.endorsing_professor || location.state?.formData?.endorsing_professor || "",
      course: formDetails.section?.course || formDetails.course || location.state?.formData?.course || "",
      yearLevel: formDetails.section?.yearLevel || formDetails.yearLevel || location.state?.formData?.yearLevel || "",
      block: formDetails.section?.block || formDetails.block || location.state?.formData?.block || "",
      address: formDetails.address || location.state?.formData?.address || "",
      startSchedule: formDetails.schedule?.start || location.state?.formData?.startSchedule || null,
      endSchedule: formDetails.schedule?.end || location.state?.formData?.endSchedule || null,
      startOfUse: formDetails.schedule?.start || location.state?.formData?.startOfUse || null,
      endOfUse: formDetails.schedule?.end || location.state?.formData?.endOfUse || null,
      schedule: formDetails.schedule || location.state?.formData?.schedule,
      section: formDetails.section || location.state?.formData?.section,
    };

    navigate("/request/info", {
      state: {
        ...location.state,
        itemType,
        selectedEquipments: rawEquipments || FALLBACK_EQUIPMENTS,
        selectedResource,
        formDetails,
        formData: persistentFormData,
      },
    });
  };

  const handleBackToStep1 = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request", {
      state: {
        ...location.state,
        itemType,
        selectedEquipments: rawEquipments || FALLBACK_EQUIPMENTS,
        selectedResource,
        formDetails,
        formData: location.state?.formData || formDetails,
      },
    });
  };

  const handleNextStep4 = () => {
    if (!isFinalized) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request/terms", {
      state: {
        ...location.state,
        itemType,
        selectedEquipments: rawEquipments || FALLBACK_EQUIPMENTS,
        selectedResource,
        formDetails,
      },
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

                    <div className="flex flex-col gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                      {equipmentList.map((item) => (
                        <div
                          key={item.id}
                          className="border border-[#d3d3d3] rounded-2xl bg-white p-5 flex flex-col gap-1.5 transition-all hover:border-gray-400"
                        >
                          {/* Line 1 (Horizontal Row / Flex justify-between) */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-[#222222]">
                              {item.name} · {item.modelCode}
                            </span>
                            <span className="font-bold text-sm text-[#222222]">
                              {item.quantity} {item.quantity === 1 ? "unit" : "units"}
                            </span>
                          </div>

                          {/* Line 2 */}
                          <div className="text-xs font-semibold text-[#550000]">
                            {item.modelName}
                          </div>

                          {/* Line 3 */}
                          <div className="text-xs text-[#666666] leading-relaxed">
                            {item.specs}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Resource Item Display */
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-[#666666] m-0 mb-1">
                      Selected learning resource / thesis book:
                    </p>

                    {selectedResource && (
                      <div className="border border-[#d3d3d3] rounded-2xl bg-white p-5 flex flex-col gap-3 relative">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#550000] uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-[#d3d3d3]">
                            {selectedResource.id}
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
                              {selectedResource.author}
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
                    {purpose}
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
                        {subjectOrEvent || "Not specified"}
                      </p>
                    </div>

                    <div className="border-b border-gray-200/80 pb-2.5">
                      <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                        Location / Room
                      </span>
                      <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                        {roomLocation || "Not specified"}
                      </p>
                    </div>

                    <div className="border-b border-gray-200/80 pb-2.5">
                      <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                        Endorsing Professor
                      </span>
                      <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                        {endorsingProf || "Not specified"}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="border-b border-gray-200/80 pb-2.5">
                    <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                      Current Borrower Address
                    </span>
                    <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                      {address || "Not specified"}
                    </p>
                  </div>
                )}

                {/* Section */}
                <div className="border-b border-gray-200/80 pb-2.5">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                    Section
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {formatSection(section)}
                  </p>
                </div>

                {/* Start of Use */}
                <div className="border-b border-gray-200/80 pb-2.5">
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider flex items-center gap-1.5">
                    <IconCalendar className="w-3.5 h-3.5 text-[#550000]" />
                    Start of Use
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {formatScheduleDateTime(startSchedule)}
                  </p>
                </div>

                {/* End of Use / Return Schedule */}
                <div>
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider flex items-center gap-1.5">
                    <IconClock className="w-3.5 h-3.5 text-[#550000]" />
                    End of Use / Return Schedule
                  </span>
                  <p className="text-sm font-semibold text-[#222222] mt-0.5 m-0">
                    {formatScheduleDateTime(endSchedule)}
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
