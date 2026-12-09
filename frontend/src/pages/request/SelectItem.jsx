import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";
import CategoryDropdown from "../../components/CategoryDropdown";
import { getStoredUser } from "../../utils/authSession";
import {
  RESOURCE_CATEGORIES,
  getCategoryBadge,
  getCategory,
  matchesCategory,
} from "../../constants/categories";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (zero external icon dependency)
   ══════════════════════════════════════════════════════════════ */

function IconBook({ className = "w-7 h-7" }) {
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

function IconMonitorHardware({ className = "w-7 h-7" }) {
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
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconSearch({ className = "w-4 h-4" }) {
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
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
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

function IconCalendarCheck({ className = "w-5 h-5" }) {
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
      <path d="m9 16 2 2 4-4" />
    </svg>
  );
}

function formatReservationSlot(startIso, endIso) {
  const formatPart = (isoString) => {
    if (!isoString) return { date: "N/A", time: "N/A" };
    const d = new Date(isoString);
    if (isNaN(d.getTime())) {
      return { date: String(isoString), time: "N/A" };
    }
    const date = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const time = d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return { date, time };
  };

  const start = formatPart(startIso);
  const end = formatPart(endIso);

  return {
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    dateStr: start.date,
    timeStr: start.time !== "N/A" && end.time !== "N/A" ? `${start.time} – ${end.time}` : start.time,
  };
}

function IconBox({ className = "w-5 h-5" }) {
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

function IconProjector({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="8" cy="12" r="3" />
      <line x1="16" y1="10" x2="18" y2="10" />
      <line x1="16" y1="14" x2="18" y2="14" />
    </svg>
  );
}

function IconSmartTV({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconChair({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3h10v8H7z" />
      <path d="M5 11h14v4H5z" />
      <line x1="6" y1="15" x2="4" y2="21" />
      <line x1="18" y1="15" x2="20" y2="21" />
    </svg>
  );
}

function IconTable({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h18v3H3z" />
      <line x1="5" y1="11" x2="5" y2="20" />
      <line x1="19" y1="11" x2="19" y2="20" />
    </svg>
  );
}

function IconCable({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      <rect x="2" y="8" width="6" height="6" rx="1" />
      <rect x="16" y="8" width="6" height="6" rx="1" />
      <line x1="5" y1="4" x2="5" y2="8" />
      <line x1="19" y1="4" x2="19" y2="8" />
    </svg>
  );
}

function IconCord({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5V2" />
      <path d="M19 12h3" />
    </svg>
  );
}

function IconFan({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10C12 7 13.5 5 15 5s2 1.5 2 3c0 2-2 3.5-5 2z" />
      <path d="M10 12C7 12 5 10.5 5 9s1.5-2 3-2c2 0 3.5 2 2 5z" />
    </svg>
  );
}

function IconBoard({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <path d="m7 9 2 2 4-4" />
    </svg>
  );
}

function IconScreen({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="12" rx="1.5" />
      <line x1="12" y1="15" x2="12" y2="21" />
      <line x1="7" y1="21" x2="17" y2="21" />
      <line x1="2" y1="7" x2="22" y2="7" />
    </svg>
  );
}

function IconTool({ className = "w-6 h-6" }) {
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
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

function IconEmpty({ className = "w-11 h-11 text-gray-400" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ICON MAPPING & RESOLUTION
   ══════════════════════════════════════════════════════════════ */

const EQUIPMENT_ICON_MAP = {
  "interactive board": IconBoard,
  "smart tv": IconSmartTV,
  projector: IconProjector,
  chair: IconChair,
  table: IconTable,
  "hdmi cable": IconCable,
  "extension cord": IconCord,
  "electric fan": IconFan,
  screen: IconScreen,
};

const CATEGORY_ICON_FALLBACK = {
  "Audio / Visual": IconProjector,
  "Audio/Visual": IconProjector,
  Furniture: IconChair,
  "Cable & Power": IconCable,
  "Cables & Power": IconCable,
};

function resolveEquipmentIcon(equipmentName, category) {
  const key = (equipmentName || "").toLowerCase().trim();
  if (EQUIPMENT_ICON_MAP[key]) return EQUIPMENT_ICON_MAP[key];
  if (category && CATEGORY_ICON_FALLBACK[category]) return CATEGORY_ICON_FALLBACK[category];
  const catKey = (category || "").toLowerCase().replace(/\s+/g, "");
  for (const [k, icon] of Object.entries(CATEGORY_ICON_FALLBACK)) {
    if (k.toLowerCase().replace(/\s+/g, "") === catKey) return icon;
  }
  return IconBox;
}

/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ORDER & GROUPING
   ══════════════════════════════════════════════════════════════ */

const EQUIPMENT_ORDER = [
  "Interactive Board",
  "Smart TV",
  "Projector",
  "Chair",
  "Table",
  "HDMI Cable",
  "Extension Cord",
  "Electric Fan",
];

const processEquipmentData = (rows) => {
  const map = new Map();

  rows.forEach((row) => {
    const name = row.equipment_name?.trim();
    if (!name) return;

    if (!map.has(name)) {
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      map.set(name, {
        id,
        name,
        equipment_name: name,
        title: name,
        description: row.description || "",
        fullDescription: row.description || "",
        shortDescription: row.description || "",
        category: row.category || "General",
        icon: resolveEquipmentIcon(name, row.category),
        models: [],
      });
    }

    const availableQty = Number(row.available_quantity) ?? Number(row.max_quantity) ?? 0;
    const maxQty = Number(row.max_quantity) ?? availableQty;

    map.get(name).models.push({
      equipment_id: Number(row.equipment_id),
      code: (row.model_code || "").trim(),
      model_code: (row.model_code || "").trim(),
      name: (row.model_name || "").trim(),
      model_name: (row.model_name || "").trim(),
      specs: row.specification || "",
      specification: row.specification || "",
      availableUnits: availableQty,
      available_quantity: availableQty,
      totalUnits: maxQty,
      max_quantity: maxQty,
      is_available: row.is_available,
      status: row.is_available !== false ? "Available" : "Unavailable",
      reservations: Array.isArray(row.reservations) ? row.reservations : [],
    });
  });

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      is_available: item.models.some((m) => m.is_available !== false),
      totalQuantity: item.models.reduce(
        (sum, m) => sum + (Number(m.available_quantity) || 0),
        0
      ),
    }))
    .sort((a, b) => {
      const idxA = EQUIPMENT_ORDER.findIndex(
        (o) => o.toLowerCase() === (a.equipment_name || "").toLowerCase()
      );
      const idxB = EQUIPMENT_ORDER.findIndex(
        (o) => o.toLowerCase() === (b.equipment_name || "").toLowerCase()
      );
      if (idxA === -1 && idxB === -1) return a.equipment_name.localeCompare(b.equipment_name);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
};

/* ══════════════════════════════════════════════════════════════
   MODULE-LEVEL IN-MEMORY CACHE
   Persists across type-switching and re-renders without re-fetching.
   ══════════════════════════════════════════════════════════════ */

let cachedEquipments = null;
let cachedResources = null;
let lastEquipmentsFetchTime = 0;
let lastResourcesFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5-minute TTL

/* ══════════════════════════════════════════════════════════════
   SKELETON COMPONENTS
   Animated loading placeholders matching real layout dimensions.
   Rendered only when cache is empty and backend is reachable.
   ══════════════════════════════════════════════════════════════ */

/** Equipment pod grid skeleton — 8 cards, 4-column responsive grid */
const EquipmentGridSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
    {Array.from({ length: 8 }).map((_, idx) => (
      <div
        key={`equip-skel-${idx}`}
        className="bg-white border border-[#d3d3d3] rounded-2xl p-5 shadow-2xs flex flex-col justify-between h-[210px] animate-pulse"
      >
        <div>
          {/* Top row: icon placeholder + badge placeholder */}
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-[#e8e4e4]" />
            <div className="w-20 h-5 rounded-full bg-[#f0eded]" />
          </div>
          {/* Title bar */}
          <div className="h-5 w-3/4 bg-[#e8e4e4] rounded mb-2.5" />
          {/* Description lines */}
          <div className="h-3 w-full bg-[#f0eded] rounded mb-1.5" />
          <div className="h-3 w-2/3 bg-[#f0eded] rounded" />
        </div>
        {/* Bottom action button placeholder */}
        <div className="h-9 w-full bg-[#e8e4e4] rounded-xl mt-4" />
      </div>
    ))}
  </div>
);

/** Resources table skeleton — all-gray soft tones, no maroon header, 8 animated rows */
const ResourcesTableSkeleton = () => (
  <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-xs overflow-hidden mb-8 animate-pulse">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        {/* Soft gray header matching equipment skeleton tone */}
        <thead>
          <tr className="bg-[#f0eded] border-b border-[#e2dede]">
            <th className="py-4 px-6 text-center w-36">
              <div className="h-3.5 w-12 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="py-4 px-6">
              <div className="h-3.5 w-32 bg-[#d8d4d4] rounded" />
            </th>
            <th className="py-4 px-4 text-center w-20">
              <div className="h-3.5 w-10 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="py-4 px-4 text-center w-24">
              <div className="h-3.5 w-12 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="py-4 px-6 text-center w-36">
              <div className="h-3.5 w-20 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="py-4 px-6 text-center w-32">
              <div className="h-3.5 w-14 bg-[#d8d4d4] rounded mx-auto" />
            </th>
          </tr>
        </thead>
        {/* Gray skeleton rows */}
        <tbody className="divide-y divide-[#f0f0f0]">
          {Array.from({ length: 8 }).map((_, idx) => (
            <tr key={`res-skel-${idx}`} className="bg-white">
              {/* CODE */}
              <td className="py-4 px-6 text-center">
                <div className="h-4 w-28 bg-[#e8e4e4] rounded mx-auto" />
              </td>
              {/* TITLE & AUTHOR */}
              <td className="py-4 px-6">
                <div className="h-4 w-11/12 bg-[#e8e4e4] rounded mb-2" />
                <div className="h-3 w-1/2 bg-[#f0eded] rounded" />
              </td>
              {/* YEAR */}
              <td className="py-4 px-4 text-center">
                <div className="h-4 w-10 bg-[#e8e4e4] rounded mx-auto" />
              </td>
              {/* COURSE */}
              <td className="py-4 px-4 text-center">
                <div className="h-5 w-14 bg-[#f0eded] rounded-md mx-auto" />
              </td>
              {/* CATEGORY (Capsule) */}
              <td className="py-4 px-6 text-center">
                <div className="h-6 w-28 bg-[#f0eded] rounded-full mx-auto" />
              </td>
              {/* ACTION (Button) */}
              <td className="py-4 px-6 text-center">
                <div className="h-7 w-24 bg-[#e8e4e4] rounded-full mx-auto" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT: SelectItem (Step 1 Only)
   ══════════════════════════════════════════════════════════════ */

export default function SelectItem() {
  const navigate = useNavigate();
  const location = useLocation();

  // ─── Selection State Persistence (sessionStorage + Router State) ───
  // 1. Restore Tracked Selection on Mount / Return
  const savedStep1 = useMemo(() => {
    if (location.state?.itemType) return location.state;
    try {
      const raw = sessionStorage.getItem("erams_request_step1");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  // Track the logged in user
  const currentUser = useMemo(() => {
    return (
      location.state?.user ||
      location.state?.currentUser ||
      savedStep1?.user ||
      getStoredUser() ||
      null
    );
  }, [location.state, savedStep1]);

  // Local state for type selection: null | 'equipment' | 'resource'
  const [itemType, setItemType] = useState(() => savedStep1?.itemType ?? null);

  // Pre-populate from cache so data renders immediately on mount or type toggle
  const [equipments, setEquipments] = useState(() => cachedEquipments || []);
  const [resources, setResources] = useState(() => cachedResources || []);

  // Loading states: only show spinner if the cache is empty for that type
  const [isLoadingEquipments, setIsLoadingEquipments] = useState(() => !cachedEquipments);
  const [isLoadingResources, setIsLoadingResources] = useState(() => !cachedResources);

  const [isBackendOff, setIsBackendOff] = useState(false);

  // Equipment configuration state: { [id]: { selected: boolean, model: string, quantity: number } }
  const [selectedEquipments, setSelectedEquipments] = useState(() => {
    const raw = savedStep1?.selectedEquipments;
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      return raw;
    }
    return {};
  });

  // Single Resource selection state (strictly 1 resource)
  const [selectedResource, setSelectedResource] = useState(
    () => savedStep1?.selectedResource ?? null
  );

  // Modal states
  const [activeModalPod, setActiveModalPod] = useState(null);
  const [selectedModelCode, setSelectedModelCode] = useState("");
  const [tempQty, setTempQty] = useState(1);
  const [abstractResource, setAbstractResource] = useState(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [hasCheckedSchedule, setHasCheckedSchedule] = useState(false);
  const [activeBookings, setActiveBookings] = useState([]);
  const [scheduleLoaded, setScheduleLoaded] = useState(false);
  const [scheduleLoadError, setScheduleLoadError] = useState("");

  // Close modals with Escape key & disable body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (activeModalPod) setActiveModalPod(null);
        if (abstractResource) setAbstractResource(null);
        if (isScheduleModalOpen) setIsScheduleModalOpen(false);
      }
    };

    if (activeModalPod || abstractResource || isScheduleModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModalPod, abstractResource, isScheduleModalOpen]);

  // ─── Fetch helpers (defined outside effects so both effects can call them) ───

  // Load equipments: cache-first, only fetches from network when cache is stale/empty
  const loadEquipments = useCallback(async (force = false) => {
    const now = Date.now();
    // Instant cache hit — render immediately, skip network
    if (!force && cachedEquipments && now - lastEquipmentsFetchTime < CACHE_DURATION) {
      setEquipments(cachedEquipments);
      setIsLoadingEquipments(false);
      setIsBackendOff(false);
      return;
    }
    // Show skeleton only when there is no cached data to display yet
    if (!cachedEquipments) {
      setIsLoadingEquipments(true);
    }
    try {
      let res;
      try { res = await fetch("http://localhost:5000/api/equipments", { cache: "no-store" }); }
      catch { res = await fetch("/api/equipments", { cache: "no-store" }); }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const processed = processEquipmentData(json.data);
        cachedEquipments = processed;
        lastEquipmentsFetchTime = Date.now();
        setEquipments(processed);
        setIsBackendOff(false);
      } else {
        throw new Error(json.error || "Unexpected response from /api/equipments");
      }
    } catch (err) {
      console.error("Equipment fetch error:", err.message);
      if (!cachedEquipments) {
        setIsBackendOff(true);
        setEquipments([]);
      }
    } finally {
      setIsLoadingEquipments(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load resources: cache-first, only fetches from network when cache is stale/empty
  const loadResources = useCallback(async (force = false) => {
    const now = Date.now();
    // Instant cache hit — render immediately, skip network
    if (!force && cachedResources && now - lastResourcesFetchTime < CACHE_DURATION) {
      setResources(cachedResources);
      setIsLoadingResources(false);
      setIsBackendOff(false);
      return;
    }
    // Show skeleton only when there is no cached data to display yet
    if (!cachedResources) {
      setIsLoadingResources(true);
    }
    try {
      let res;
      try { res = await fetch("http://localhost:5000/api/resources", { cache: "no-store" }); }
      catch { res = await fetch("/api/resources", { cache: "no-store" }); }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const mapped = json.data.map((r) => ({
          ...r,
          resource_id: Number(r.resource_id),
          resource_code: r.resource_code || "",
          title: r.title || "",
          authors: r.authors || "",
          year: r.year,
          course: r.course || "",
          category: r.category || "",
          id: r.resource_code || String(r.resource_id),
          author: r.authors || "",
          reservations: Array.isArray(r.reservations) ? r.reservations : [],
        }));
        cachedResources = mapped;
        lastResourcesFetchTime = Date.now();
        setResources(mapped);
        setIsBackendOff(false);
      } else {
        throw new Error(json.error || "Unexpected response from /api/resources");
      }
    } catch (err) {
      console.error("Resource fetch error:", err.message);
      if (!cachedResources) {
        setIsBackendOff(true);
        setResources([]);
      }
    } finally {
      // Always clear loading — prevents stuck skeleton on any error path
      setIsLoadingResources(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Handler to open schedule modal and immediately refresh fresh bookings from backend
  const handleOpenScheduleModal = async () => {
    if (!hasItemsChosen || isBackendOff) return;
    setIsScheduleModalOpen(true);
    setActiveBookings([]);
    setScheduleLoadError("");
    setScheduleLoaded(false);
    try {
      let response;
      try {
        response = await fetch("/api/requests", { cache: "no-store" });
      } catch {
        response = await fetch("http://localhost:5000/api/requests", { cache: "no-store" });
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      if (!result.success || !Array.isArray(result.data)) throw new Error(result.error || "Invalid schedule response");
      setActiveBookings(result.data);
      setScheduleLoaded(true);
    } catch (err) {
      setScheduleLoadError("Reserved schedules could not be loaded. Please check the backend connection and try again.");
      setScheduleLoaded(true);
    }
  };

  const handleSelectItemType = (nextType) => {
    try {
      sessionStorage.removeItem("erams_request_step2");
      sessionStorage.removeItem("erams_request_verified");
      sessionStorage.setItem("erams_request_step1", JSON.stringify({ user: currentUser, itemType: nextType }));
    } catch (err) {
      console.warn("Could not reset the previous request draft:", err);
    }
    setSelectedEquipments({});
    setSelectedResource(null);
    setHasCheckedSchedule(false);
    setItemType(nextType);
    navigate("/request", { replace: true, state: { user: currentUser, itemType: nextType } });
  };

  // Effect 1 — Pre-warm both caches immediately on first mount (runs once)
  useEffect(() => {
    loadEquipments();
    loadResources();
  }, [loadEquipments, loadResources]);

  // Effect 2 — Re-trigger the relevant fetch whenever the user switches itemType.
  //            If the cache is already warm this returns instantly (0ms).
  //            This is the safety net for the "stuck on first open" bug:
  //            even if the mount fetch was cancelled (React Strict Mode double-invoke
  //            or unmount race), switching to a type always guarantees a fresh call.
  useEffect(() => {
    if (itemType === "resource") {
      loadResources();
    } else if (itemType === "equipment") {
      loadEquipments();
    }
  }, [itemType, loadEquipments, loadResources]);

  // Clear opposite selection when itemType switches so stale items from the other category are never mixed
  useEffect(() => {
    setHasCheckedSchedule(false);
    if (itemType === "equipment") {
      setSelectedResource(null);
    } else if (itemType === "resource") {
      setSelectedEquipments({});
    }
  }, [itemType]);

  // 2. Sync Changes to sessionStorage
  useEffect(() => {
    const payloadToStore = {
      user: currentUser,
      itemType,
      selectedEquipments: itemType === "equipment" ? selectedEquipments : {},
      selectedResource: itemType === "resource" ? selectedResource : null,
      formData: location.state?.formData || savedStep1?.formData,
      formDetails:
        location.state?.formDetails ||
        location.state?.formData ||
        savedStep1?.formDetails ||
        savedStep1?.formData,
    };
    try {
      sessionStorage.setItem("erams_request_step1", JSON.stringify(payloadToStore));
    } catch (err) {
      console.warn("Failed to sync step 1 state to sessionStorage:", err);
    }
  }, [itemType, selectedEquipments, selectedResource, currentUser, location.state, savedStep1]);

  // Notification / confirmation feedback
  const [stepNotification, setStepNotification] = useState(null);

  // Equipment Filter states: Category tag & Search
  const [equipmentSearch, setEquipmentSearch] = useState("");
  const [equipmentFilterTag, setEquipmentFilterTag] = useState("All");

  const equipmentCategories = [
    "All",
    "Audio / Visual",
    "Furniture",
    "Cable & Power",
  ];

  // Filtered equipment pods matching Equipment Catalog
  const filteredEquipments = useMemo(() => {
    return equipments.filter((pod) => {
      if (equipmentFilterTag !== "All") {
        const itemCat = (pod.category || "").trim().toLowerCase();
        const filterCat = equipmentFilterTag.trim().toLowerCase();
        const normalizeCat = (str) =>
          str.replace(/\s+/g, "").replace(/cables/g, "cable");
        if (
          itemCat !== filterCat &&
          normalizeCat(itemCat) !== normalizeCat(filterCat)
        ) {
          return false;
        }
      }

      if (equipmentSearch.trim() !== "") {
        const query = equipmentSearch.toLowerCase();
        const matchName = (pod.name || pod.equipment_name || "").toLowerCase().includes(query);
        const matchCategory = (pod.category || "").toLowerCase().includes(query);
        const matchDesc = (pod.description || pod.fullDescription || pod.shortDescription || "").toLowerCase().includes(query);
        const matchModels = pod.models.some(
          (m) =>
            (m.code || m.model_code || "").toLowerCase().includes(query) ||
            (m.name || m.model_name || "").toLowerCase().includes(query) ||
            (m.specs || m.specification || "").toLowerCase().includes(query)
        );

        if (!matchName && !matchCategory && !matchDesc && !matchModels) {
          return false;
        }
      }

      return true;
    });
  }, [equipments, equipmentSearch, equipmentFilterTag]);

  const handleResetEquipmentFilters = () => {
    setEquipmentSearch("");
    setEquipmentFilterTag("All");
  };

  // Resource Filter states: Course, Year, Category, Sort By, Search
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [yearFilter, setYearFilter] = useState("All Years");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [titleSort, setTitleSort] = useState("A to Z");
  const [yearSort, setYearSort] = useState("Newest");
  const [activeSortType, setActiveSortType] = useState("title");
  const [searchQuery, setSearchQuery] = useState("");

  // Available Filter Options for Resources
  const availableYears = useMemo(() => {
    const yearsSet = new Set(["2026", "2025", "2024", "2023", "2022", "2021"]);
    resources.forEach((r) => {
      if (r.year) yearsSet.add(String(r.year));
    });
    return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
  }, [resources]);

  const availableCourses = useMemo(() => {
    const courseSet = new Set(["BSCS", "BSIT", "BSIS"]);
    resources.forEach((r) => {
      if (r.course) courseSet.add(r.course);
    });
    return Array.from(courseSet);
  }, [resources]);

  // Pagination states for Resource view
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Options: 5, 10, 15, 20

  // Reset pagination to page 1 when search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    courseFilter,
    yearFilter,
    categoryFilter,
    activeSortType,
    titleSort,
    yearSort,
  ]);

  // Equipment count calculations
  const savedEquipmentEntries = Object.entries(selectedEquipments).filter(
    ([, item]) => item && item.selected && item.quantity > 0
  );
  const totalEquipTypes = savedEquipmentEntries.length;
  const totalEquipUnits = savedEquipmentEntries.reduce(
    (sum, [, item]) => sum + (item.quantity || 0),
    0
  );

  // Determine if at least 1 item is chosen
  const hasItemsChosen =
    itemType === "equipment"
      ? totalEquipTypes > 0
      : itemType === "resource"
      ? selectedResource !== null
      : false;

  // Filtered resources list with course, year, category, sort, and search
  const filteredResources = useMemo(() => {
    let list = resources.filter((res) => {
      const q = searchQuery.trim().toLowerCase();
      const code = (res.resource_code || res.id || "").toLowerCase();
      const title = (res.title || "").toLowerCase();
      const authors = (res.authors || res.author || "").toLowerCase();
      const course = (res.course || "").toLowerCase();
      const category = (res.category || "").toLowerCase();

      const matchesSearch =
        !q ||
        title.includes(q) ||
        authors.includes(q) ||
        code.includes(q) ||
        course.includes(q) ||
        category.includes(q);

      const matchesCourse =
        courseFilter === "All Courses" ||
        !courseFilter ||
        (res.course && res.course.trim().toLowerCase() === courseFilter.trim().toLowerCase());

      const matchesYear =
        yearFilter === "All Years" ||
        !yearFilter ||
        String(res.year).trim() === String(yearFilter).trim();

      const matchesCategoryFilter =
        categoryFilter === "All Categories" ||
        !categoryFilter ||
        (res.category && res.category.trim().toLowerCase() === categoryFilter.trim().toLowerCase()) ||
        matchesCategory(res.category, categoryFilter);

      return matchesSearch && matchesCourse && matchesYear && matchesCategoryFilter;
    });

    // Step 2: Sort the FULL filtered array (matching Catalog.jsx)
    return list.sort((a, b) => {
      // If Title sort is active
      if (activeSortType === "title" || (titleSort && !yearSort)) {
        const cleanTitle = (str) =>
          (str || "").replace(/^[^a-zA-Z0-9]+/, "").trim() || (str || "").trim();
        const titleA = cleanTitle(a.title);
        const titleB = cleanTitle(b.title);

        if (titleSort === "Z to A") {
          const diff = titleB.localeCompare(titleA, undefined, { sensitivity: "base" });
          if (diff !== 0) return diff;
        } else {
          const diff = titleA.localeCompare(titleB, undefined, { sensitivity: "base" });
          if (diff !== 0) return diff;
        }
        return (Number(b.year) || 0) - (Number(a.year) || 0);
      }

      // If Year sort is active
      if (activeSortType === "year" || (yearSort && !titleSort)) {
        const yearA = Number(a.year) || 0;
        const yearB = Number(b.year) || 0;

        if (yearSort === "Oldest") {
          const diff = yearA - yearB;
          if (diff !== 0) return diff;
        } else {
          const diff = yearB - yearA; // Newest first
          if (diff !== 0) return diff;
        }
        const cleanTitle = (str) =>
          (str || "").replace(/^[^a-zA-Z0-9]+/, "").trim() || (str || "").trim();
        return cleanTitle(a.title).localeCompare(cleanTitle(b.title), undefined, { sensitivity: "base" });
      }

      return 0;
    });
  }, [
    resources,
    searchQuery,
    courseFilter,
    yearFilter,
    categoryFilter,
    activeSortType,
    titleSort,
    yearSort,
  ]);

  // Total filtered records and total pages calculation
  const totalRecords = filteredResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Sliced paginated resources for table body
  const paginatedResources = useMemo(() => {
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const start = (validCurrentPage - 1) * itemsPerPage;
    return filteredResources.slice(start, start + itemsPerPage);
  }, [filteredResources, currentPage, itemsPerPage, totalPages]);

  // Open modal for pod configuration
  const handleOpenPodModal = (pod) => {
    if (
      pod.is_available === false ||
      (Array.isArray(pod.models) &&
        pod.models.length > 0 &&
        pod.models.every((m) => m.is_available === false))
    ) {
      return;
    }
    const current = selectedEquipments[pod.id];
    setActiveModalPod(pod);
    const foundModel =
      pod.models.find(
        (m) =>
          (current?.equipment_id && Number(m.equipment_id) === Number(current.equipment_id)) ||
          (m.code && m.code === (current?.model_code || current?.modelCode)) ||
          (m.name && m.name === (current?.model_name || current?.modelName)) ||
          (current?.model && current.model.includes(m.code))
      ) ||
      pod.models.find((m) => m.is_available !== false && (m.availableUnits > 0 || m.available_quantity > 0)) ||
      pod.models[0];

    setSelectedModelCode(foundModel?.code || foundModel?.model_code || "");
    const maxLimit = foundModel?.availableUnits || foundModel?.available_quantity || 1;
    const currentQty = current?.quantity_requested || current?.quantity;
    setTempQty(currentQty ? Math.min(currentQty, maxLimit) : 1);
  };

  // Switch selected model inside modal and cap quantity to new model's max units
  const handleSelectModel = (mod) => {
    if (mod.is_available === false || (Number(mod.availableUnits) <= 0 && Number(mod.available_quantity) <= 0)) return;
    setSelectedModelCode(mod.code || mod.model_code);
    const maxLimit = mod.availableUnits || mod.available_quantity || 1;
    setTempQty((prev) => Math.min(Math.max(1, Number(prev) || 1), maxLimit));
  };

  // Save configured pod
  const handleSavePod = () => {
    if (!activeModalPod) return;
    const chosenModel =
      activeModalPod.models.find(
        (m) => (m.code || m.model_code) === selectedModelCode
      ) || activeModalPod.models[0];
    if (!chosenModel) return;
    if (chosenModel.is_available === false || (Number(chosenModel.availableUnits) <= 0 && Number(chosenModel.available_quantity) <= 0)) return;
    const maxLimit = chosenModel.availableUnits || chosenModel.available_quantity || 1;
    const finalQty = Math.min(
      Math.max(1, parseInt(tempQty, 10) || 1),
      maxLimit
    );
    setHasCheckedSchedule(false);
    setSelectedEquipments((prev) => ({
      ...prev,
      [activeModalPod.id]: {
        selected: true,
        equipment_id: Number(chosenModel.equipment_id), // PK from public.equipment_list_tbl
        equipment_name: activeModalPod.equipment_name || activeModalPod.name,
        category: activeModalPod.category,
        model_code: (chosenModel.model_code || chosenModel.code || "").trim(),
        model_name: (chosenModel.model_name || chosenModel.name || "").trim(),
        specification: chosenModel.specification || chosenModel.specs || "",
        quantity_requested: Number(finalQty),             // For equipment_request_tbl.quantity_requested
        available_quantity: Number(chosenModel.available_quantity ?? chosenModel.availableUnits ?? maxLimit),
        title: activeModalPod.name,
        model: `${(chosenModel.model_code || chosenModel.code || "").trim()} : ${(chosenModel.model_name || chosenModel.name || "").trim()}`,
        modelCode: (chosenModel.model_code || chosenModel.code || "").trim(),
        modelName: (chosenModel.model_name || chosenModel.name || "").trim(),
        specs: chosenModel.specification || chosenModel.specs || "",
        quantity: Number(finalQty),
        maxQty: maxLimit,
        is_available: chosenModel.is_available,
        reservations: Array.isArray(chosenModel.reservations) ? chosenModel.reservations : [],
      },
    }));
    setActiveModalPod(null);
  };

  // Remove configured pod
  const handleRemovePod = () => {
    if (!activeModalPod) return;
    setHasCheckedSchedule(false);
    setSelectedEquipments((prev) => {
      const copy = { ...prev };
      delete copy[activeModalPod.id];
      return copy;
    });
    setActiveModalPod(null);
  };

  // Currently selected model object in active modal
  const selectedModelObj =
    activeModalPod?.models.find((m) => (m.code || m.model_code) === selectedModelCode) ||
    activeModalPod?.models[0];
  const currentModelMax = selectedModelObj?.availableUnits || selectedModelObj?.available_quantity || 1;

  // Toggle resource row selection (Strict 1 resource limit)
  const handleSelectResourceRow = (res) => {
    if (res.is_available === false) return;
    setHasCheckedSchedule(false);
    const isCurrent =
      selectedResource &&
      ((selectedResource.resource_id && res.resource_id && Number(selectedResource.resource_id) === Number(res.resource_id)) ||
       (selectedResource.resource_code && res.resource_code && selectedResource.resource_code === res.resource_code) ||
       (selectedResource.id && res.id && selectedResource.id === res.id) ||
       (selectedResource.resource_code && res.id && selectedResource.resource_code === res.id) ||
       (selectedResource.id && res.resource_code && selectedResource.id === res.resource_code));

    if (isCurrent) {
      setSelectedResource(null);
    } else {
      setSelectedResource({
        resource_id: Number(res.resource_id), // PK from public.resource_list_tbl
        resource_code: res.resource_code,
        title: res.title,
        authors: res.authors || res.author || "",
        year: res.year,
        course: res.course,
        category: res.category,
        abstract: res.abstract || "",
        is_available: res.is_available,
        id: res.resource_code || String(res.resource_id),
        author: res.authors || res.author || "",
        reservations: Array.isArray(res.reservations) ? res.reservations : [],
      });
    }
  };

  // Back button handler: scrolls to top and navigates to dashboard if on type selection
  const handleBack = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (itemType !== null) {
      setItemType(null);
    } else {
      navigate("/user/dashboard");
    }
  };

  // Next button click handler
  const handleNext = () => {
    if (!hasItemsChosen || isBackendOff || !hasCheckedSchedule) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const trackedPayload = {
      ...location.state,
      user: currentUser,
      itemType, // 'equipment' | 'resource'
      selectedEquipments: itemType === "equipment" ? selectedEquipments : [],
      selectedResource: itemType === "resource" ? selectedResource : null,
      formData: location.state?.formData || savedStep1?.formData,
      formDetails:
        location.state?.formDetails ||
        location.state?.formData ||
        savedStep1?.formDetails ||
        savedStep1?.formData,
    };
    try {
      sessionStorage.setItem("erams_request_step1", JSON.stringify(trackedPayload));
    } catch (err) {
      console.warn("Failed to save step 1 state to sessionStorage:", err);
    }
    navigate("/request/info", {
      state: trackedPayload,
    });
  };

  // Dynamic header text (only used when itemType !== null)
  const headerHeading =
    itemType === "equipment"
      ? "Select Equipment"
      : "Select Resource";

  return (
    <div className="bg-[#f7f3f3] min-h-screen pb-12 font-sans text-[#222222]">
      {/* ═══════════════════════════════════════
          1. DEDICATED TOP BAR (RequestNavbar)
          ═══════════════════════════════════════ */}
      <RequestNavbar />

      {/* Main Page Layout Container */}
      <div className="w-full px-4 sm:px-6 md:px-8 mt-5">
        {/* ═══════════════════════════════════════
            2A. TOP HEADER CARD (White Surface)
            Only rendered once itemType is chosen
            ═══════════════════════════════════════ */}
        {itemType !== null && (
          <section
            className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto"
            aria-labelledby="header-card-heading"
          >
            {/* Left Side: Dynamic Heading & Subtitle */}
            <div className="text-left w-full md:w-auto">
              <h2
                id="header-card-heading"
                className="text-2xl font-bold text-[#3a0000] tracking-tight leading-tight m-0"
              >
                {headerHeading}
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 leading-relaxed m-0">
                Choose the type of item you want to request and configure details.
              </p>
            </div>

            {/* Right Side: Compact Circled Stepper (1 – 4) */}
            <nav aria-label="Request flow stepper" className="shrink-0 select-none">
              <ol className="flex items-center gap-2 sm:gap-2.5 text-xs whitespace-nowrap">
                {/* Step 1: Active solid maroon circle with label */}
                <li className="flex items-center gap-1.5" aria-current="step">
                  <div className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs">
                    1
                  </div>
                  <span className="text-xs font-bold text-[#550000]">
                    Select Item
                  </span>
                </li>

                <span className="text-gray-400 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 2: Small border circle with label */}
                <li className="flex items-center gap-1.5 opacity-80">
                  <div className="w-7 h-7 text-xs text-[#666666] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    2
                  </div>
                  <span className="text-xs text-[#666666]">
                    Request Info
                  </span>
                </li>

                <span className="text-gray-300 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 3: Summary */}
                <li className="flex items-center gap-1.5 opacity-60" title="Step 3: Summary">
                  <div className="w-7 h-7 text-xs text-[#999999] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    3
                  </div>
                  <span className="text-xs text-[#999999]">
                    Summary
                  </span>
                </li>

                <span className="text-gray-300 font-bold text-xs" aria-hidden="true">→</span>

                {/* Step 4: Terms & Conditions */}
                <li className="flex items-center gap-1.5 opacity-60" title="Step 4: Terms & Conditions">
                  <div className="w-7 h-7 text-xs text-[#999999] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                    4
                  </div>
                  <span className="text-xs text-[#999999]">
                    Terms &amp; Conditions
                  </span>
                </li>
              </ol>
            </nav>
          </section>
        )}

        {/* Optional Notification Toast */}
        {stepNotification && (
          <div className="max-w-7xl mx-auto mb-6">
            <div
              role="alert"
              className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-3.5 text-sm font-medium flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                <span>{stepNotification}</span>
              </div>
              <button
                type="button"
                onClick={() => setStepNotification(null)}
                className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            2B. BOTTOM CONTENT CONTAINER (White Surface)
            ═══════════════════════════════════════ */}
        <section
          className={`bg-white rounded-2xl border border-[#d3d3d3] shadow-sm max-w-7xl mx-auto flex flex-col justify-between ${
            itemType === null ? "p-6 sm:p-8" : "p-6 sm:p-8 min-h-[480px]"
          }`}
          aria-label="Step 1 Content"
        >
          {/* ─────────────────────────────────────
              PHASE 1: TYPE SELECTION (itemType === null)
              ───────────────────────────────────── */}
          {itemType === null && (
            <div className="w-full max-w-2xl mx-auto flex flex-col items-center pt-2 pb-2">
              {/* Center-aligned prompt */}
              <div className="text-center mb-6">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#3a0000] tracking-tight m-0">
                  What type of item would you like to request?
                </h3>
                <p className="text-xs sm:text-sm text-[#666666] font-normal mt-2 leading-relaxed m-0 max-w-lg mx-auto">
                  Choose between borrowing physical laboratory equipment or requesting academic research resources.
                </p>
              </div>

              {/* Responsive 2-Box Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {/* 1. Resources Box */}
                <div
                  id="card-select-resource"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                    handleSelectItemType("resource");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      handleSelectItemType("resource");
                    }
                  }}
                  className="group bg-white rounded-2xl border border-[#d3d3d3] hover:border-[#a12f2f] p-7 flex flex-col items-start text-left cursor-pointer transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-[#550000]/10 text-[#550000] group-hover:bg-[#550000] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-200">
                    <IconBook className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0 mb-1.5">
                    Resources
                  </h4>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed m-0 flex-1 mb-5">
                    Academic thesis books, capstone research documents, journals, and learning materials.
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 text-[#550000] font-bold text-xs sm:text-sm">
                    <span>Browse Resources</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>

                {/* 2. Equipments Box */}
                <div
                  id="card-select-equipment"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                    handleSelectItemType("equipment");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      handleSelectItemType("equipment");
                    }
                  }}
                  className="group bg-white rounded-2xl border border-[#d3d3d3] hover:border-[#a12f2f] p-7 flex flex-col items-start text-left cursor-pointer transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg select-none"
                >
                  <div className="w-14 h-14 rounded-full bg-[#550000]/10 text-[#550000] group-hover:bg-[#550000] group-hover:text-white flex items-center justify-center mb-4 transition-colors duration-200">
                    <IconMonitorHardware className="w-7 h-7" />
                  </div>
                  <h4 className="text-xl font-bold text-[#222222] group-hover:text-[#550000] transition-colors m-0 mb-1.5">
                    Equipments
                  </h4>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed m-0 flex-1 mb-5">
                    Classroom projectors, smart TVs, screens, tables, chairs, and connection cables.
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 text-[#550000] font-bold text-xs sm:text-sm">
                    <span>Select Equipment</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </div>

              {/* Back Button for Phase 1 (navigates to dashboard top) */}
              <div className="mt-8 flex items-center justify-center">
                <button
                  id="btn-flow-back"
                  type="button"
                  onClick={handleBack}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-[#d3d3d3] font-semibold text-xs sm:text-sm px-7 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  ← Back
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────
              PHASE 2A: EQUIPMENT VIEW (itemType === 'equipment')
              ───────────────────────────────────── */}
          {itemType === "equipment" && (
            <div className="flex-1 flex flex-col gap-5">
              {/* Top Sub-header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType(null);
                    }}
                    className="text-xs font-semibold text-[#550000] hover:no-underline inline-flex items-center gap-1 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#d3d3d3] hover:border-[#550000] hover:bg-gray-50 transition-colors"
                  >
                    ← Switch Type
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-[#3a0000] m-0">
                      Select Equipment
                    </h3>
                    <p className="text-xs text-[#666666] m-0 mt-0.5">
                      Choose equipment items, select model specifications, and set quantities.
                    </p>
                  </div>
                </div>

                <span className="text-xs text-gray-500 font-medium">
                  {totalEquipTypes} of {equipments.length} equipments configured ({totalEquipUnits} total units)
                </span>
              </div>

              {/* Offline Fallback State / Loading / Equipment Content */}
              {isBackendOff ? (
                <div className="flex justify-center items-center py-20">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                    <span>⚠️ Cannot retrieve equipment. Server connection offline.</span>
                  </div>
                </div>
              ) : isLoadingEquipments ? (
                <EquipmentGridSkeleton />
              ) : (
                <>
                  {/* Search & Quick Category Filter Bar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-[#d3d3d3] p-4 shadow-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#666666] mr-1 hidden sm:inline">
                        Filter:
                      </span>
                      {equipmentCategories.map((cat) => {
                        const isActive = equipmentFilterTag === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setEquipmentFilterTag(cat)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isActive
                                ? "bg-[#550000] text-white shadow-xs"
                                : "bg-[#f7f3f3] text-[#666666] hover:text-[#222222] border border-[#d3d3d3] hover:border-[#a12f2f]"
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <div className="relative flex-1 md:w-80">
                        <input
                          id="equipment-search-input"
                          type="text"
                          value={equipmentSearch}
                          onChange={(e) => setEquipmentSearch(e.target.value)}
                          placeholder="Search equipments..."
                          className="w-full border border-[#d3d3d3] rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-2 focus:ring-[#a12f2f] focus:outline-none transition-all"
                          aria-label="Search equipments"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <IconSearch />
                        </div>
                        {equipmentSearch && (
                          <button
                            type="button"
                            onClick={() => setEquipmentSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                            aria-label="Clear search"
                          >
                            <IconClose />
                          </button>
                        )}
                      </div>

                      {(equipmentFilterTag !== "All" || equipmentSearch.trim() !== "") && (
                        <button
                          id="btn-clear-equipment-filters"
                          type="button"
                          onClick={handleResetEquipmentFilters}
                          className="shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-[#550000] bg-[#550000]/10 hover:bg-[#550000] hover:text-white border border-[#550000]/20 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sub-bar: Results Count & Active Filters Indicator */}
                  <div className="flex items-center justify-between text-xs text-[#666666] px-1">
                    <span>
                      Showing <strong className="text-[#222222]">{filteredEquipments.length}</strong> of {equipments.length} equipment items
                      {equipmentFilterTag !== "All" && (
                        <span className="ml-1 text-[#550000] font-semibold">({equipmentFilterTag})</span>
                      )}
                    </span>
                    {(equipmentSearch || equipmentFilterTag !== "All") && (
                      <button
                        type="button"
                        onClick={handleResetEquipmentFilters}
                        className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>

                  {/* 4x4 Equipment Pod Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-4">
                    {filteredEquipments.length > 0 ? (
                      filteredEquipments.map((pod) => {
                        const PodIcon = pod.icon || resolveEquipmentIcon(pod.name, pod.category);
                        const current = selectedEquipments[pod.id];
                        const isSaved = current && current.selected && current.quantity > 0;
                        const isPodUnavailable =
                          pod.is_available === false ||
                          (Array.isArray(pod.models) &&
                            pod.models.length > 0 &&
                            pod.models.every((m) => m.is_available === false));
                        const totalUnits = pod.totalQuantity ?? pod.models.reduce(
                          (sum, m) => sum + (m.totalUnits || m.availableUnits || 0),
                          0
                        );

                        return (
                          <div
                            key={pod.id}
                            id={`pod-${pod.id}`}
                            className={`rounded-2xl p-5 transition-all flex flex-col justify-between h-full group relative ${
                              isPodUnavailable
                                ? "bg-gray-100 border border-gray-300 text-gray-400 cursor-not-allowed select-none"
                                : isSaved
                                ? "border-2 border-[#550000] bg-[#550000]/[0.02] shadow-xs"
                                : "bg-white border border-[#d3d3d3] hover:border-[#a12f2f] shadow-sm hover:shadow-md"
                            }`}
                          >
                            <div>
                              {/* Top Row: Icon + Indicator (if configured / unavailable) */}
                              <div className="flex items-start justify-between gap-2 mb-3">
                                <div
                                  className={`p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 shrink-0 transition-colors ${
                                    isPodUnavailable
                                      ? "bg-gray-200 text-gray-400"
                                      : isSaved
                                      ? "bg-[#550000] text-white"
                                      : "bg-[#f7f3f3] text-[#550000] group-hover:bg-[#550000]/10"
                                  }`}
                                >
                                  <PodIcon className="w-6 h-6" />
                                </div>

                                {isPodUnavailable ? (
                                  <span className="bg-gray-200 text-gray-600 border border-gray-300 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                                    Unavailable
                                  </span>
                                ) : isSaved ? (
                                  <span className="bg-[#550000] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-2xs flex items-center gap-1">
                                    <IconCheck className="w-3.5 h-3.5" />
                                    <span>{current.quantity} {current.quantity === 1 ? "Unit" : "Units"}</span>
                                  </span>
                                ) : null}
                              </div>

                              {/* Title */}
                              <h3
                                className={`text-lg font-bold mb-3 leading-tight ${
                                  isPodUnavailable
                                    ? "text-gray-500"
                                    : "text-[#222222] group-hover:text-[#550000] transition-colors"
                                }`}
                                title={pod.name}
                              >
                                {pod.name}
                              </h3>

                              {/* Models count & Total units */}
                              <div className="flex items-center justify-between mt-1 mb-4">
                                <span
                                  className={`border px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                    isPodUnavailable
                                      ? "bg-gray-200 text-gray-500 border-gray-300"
                                      : "bg-gray-100 text-[#222222] border-[#d3d3d3]"
                                  }`}
                                >
                                  {pod.models.length} {pod.models.length === 1 ? "Model" : "Models"}
                                </span>
                                <span
                                  className={`text-xs font-medium whitespace-nowrap ${
                                    isPodUnavailable ? "text-gray-400" : "text-[#444444]"
                                  }`}
                                >
                                  Total: {totalUnits} {totalUnits === 1 ? "Unit" : "Units"}
                                </span>
                              </div>

                              {/* Selected Model Tag (if configured and not unavailable) */}
                              {!isPodUnavailable && isSaved && (
                                <div className="mb-4 text-xs bg-[#550000]/5 text-[#550000] border border-[#550000]/20 rounded-lg px-2.5 py-1.5 font-medium truncate">
                                  Selected: <strong className="font-semibold">{current.modelCode || current.model}</strong>
                                </div>
                              )}
                            </div>

                            {/* Card Footer / Action Button */}
                            <div className="mt-auto pt-2">
                              {isPodUnavailable ? (
                                <button
                                  type="button"
                                  disabled
                                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed select-none"
                                >
                                  Unavailable
                                </button>
                              ) : (
                                <button
                                  id={`btn-configure-${pod.id}`}
                                  type="button"
                                  onClick={() => handleOpenPodModal(pod)}
                                  className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs ${
                                    isSaved
                                      ? "bg-[#550000] hover:bg-[#3a0000] text-white"
                                      : "border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white"
                                  }`}
                                >
                                  <span>{isSaved ? "Modify Configuration" : "Configure"}</span>
                                  <span>{isSaved ? "✎" : "→"}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-span-full bg-white rounded-2xl border border-[#d3d3d3] p-12 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <IconEmpty />
                          <h3 className="text-base font-semibold text-[#222222] m-0">
                            No equipment found
                          </h3>
                          <p className="text-xs text-[#666666] m-0 max-w-md">
                            No equipment matches your search query &quot;{equipmentSearch}&quot; or the active filter.
                          </p>
                          <button
                            type="button"
                            onClick={handleResetEquipmentFilters}
                            className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                          >
                            Clear filters
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ─────────────────────────────────────
              PHASE 2B: RESOURCES VIEW (itemType === 'resource')
              ───────────────────────────────────── */}
          {itemType === "resource" && (
            <div className="flex-1 flex flex-col">
              {/* Sub-header Bar with short description */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                      setItemType(null);
                    }}
                    className="text-xs font-semibold text-[#550000] hover:no-underline inline-flex items-center gap-1 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#d3d3d3] hover:border-[#550000] hover:bg-gray-50 transition-colors"
                  >
                    ← Switch Type
                  </button>
                  <div>
                    <h3 className="text-lg font-bold text-[#3a0000] m-0">
                      Select Resource
                    </h3>
                    <p className="text-xs text-[#666666] m-0 mt-0.5">
                      Click any learning resource row to configure and select.
                    </p>
                  </div>
                </div>

                <span className="text-xs text-gray-500 font-medium">
                  {selectedResource
                    ? "1 of 1 learning resource selected"
                    : "0 of 1 learning resource selected"}
                </span>
              </div>

              {/* Offline Fallback State / Loading / Resources Content */}
              {isBackendOff ? (
                <div className="flex justify-center items-center py-20">
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                    <span>⚠️ Cannot retrieve learning resources. Server connection offline.</span>
                  </div>
                </div>
              ) : isLoadingResources ? (
                <ResourcesTableSkeleton />
              ) : (
                <>
                  {/* Catalog Filters Toolbar: Course, Year, Category, Sort By, then Search */}
                  <div className="bg-[#faf8f8] rounded-xl border border-[#d3d3d3] p-3 mb-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                      {/* 1. Course Dropdown */}
                      <div className="flex items-center gap-1.5">
                        <label htmlFor="filter-course" className="text-xs font-semibold text-gray-700">
                          Course:
                        </label>
                        <select
                          id="filter-course"
                          value={courseFilter}
                          onChange={(e) => setCourseFilter(e.target.value)}
                          className="border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#550000] cursor-pointer"
                        >
                          <option value="All Courses">All Courses</option>
                          {availableCourses.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      {/* 2. Year Dropdown */}
                      <div className="flex items-center gap-1.5">
                        <label htmlFor="filter-year" className="text-xs font-semibold text-gray-700">
                          Year:
                        </label>
                        <select
                          id="filter-year"
                          value={yearFilter}
                          onChange={(e) => setYearFilter(e.target.value)}
                          className="border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#550000] cursor-pointer"
                        >
                          <option value="All Years">All Years</option>
                          {availableYears.map((y) => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>

                      {/* 3. Category Dropdown */}
                      <div className="flex items-center gap-1.5">
                        <label htmlFor="filter-cat" className="text-xs font-semibold text-gray-700">
                          Category:
                        </label>
                        <CategoryDropdown
                          id="filter-cat"
                          value={categoryFilter}
                          onChange={(val) => setCategoryFilter(val)}
                          isFilter={true}
                          variant="filter-box"
                        />
                      </div>

                      {/* 4. Sort by Group with Divider */}
                      <div className="flex items-center gap-2 text-xs text-[#666666]">
                        <span className="font-semibold text-xs text-gray-700">Sort by:</span>

                        {/* Title Sort */}
                        <select
                          id="title-sort"
                          value={titleSort}
                          onChange={(e) => {
                            setTitleSort(e.target.value);
                            setActiveSortType('title');
                            setCurrentPage(1);
                          }}
                          className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none ${
                            activeSortType === 'title' ? 'border-[#550000] text-[#550000] font-semibold' : 'border-[#d3d3d3] text-[#222222]'
                          }`}
                        >
                          <option value="A to Z">A to Z</option>
                          <option value="Z to A">Z to A</option>
                        </select>

                        {/* Divider */}
                        <span className="text-[#d3d3d3] font-light">|</span>

                        {/* Year Sort */}
                        <select
                          id="year-sort"
                          value={yearSort}
                          onChange={(e) => {
                            setYearSort(e.target.value);
                            setActiveSortType('year');
                            setCurrentPage(1);
                          }}
                          className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none ${
                            activeSortType === 'year' ? 'border-[#550000] text-[#550000] font-semibold' : 'border-[#d3d3d3] text-[#222222]'
                          }`}
                        >
                          <option value="Newest">Newest</option>
                          <option value="Oldest">Oldest</option>
                        </select>
                      </div>
                    </div>

                    {/* 5. Search input */}
                    <div className="relative w-full sm:w-56 xl:w-60 shrink-0">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search title, author, or code..."
                        className="w-full border border-[#d3d3d3] rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-800 bg-white focus:outline-none focus:ring-1 focus:ring-[#550000]"
                      />
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                        <IconSearch className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>

                  {/* Resources Table */}
                  <div className="rounded-xl border border-[#d3d3d3] overflow-hidden mb-4">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[720px]">
                        <thead>
                          <tr className="bg-[#550000] text-white uppercase text-xs font-semibold tracking-wider">
                            <th scope="col" className="px-4 py-3 w-28">CODE</th>
                            <th scope="col" className="px-4 py-3">Title &amp; Author</th>
                            <th scope="col" className="px-4 py-3 text-center w-20">Year</th>
                            <th scope="col" className="px-4 py-3 text-center w-24">Course</th>
                            <th scope="col" className="px-4 py-3 w-32">Category</th>
                            <th scope="col" className="px-4 py-3 text-center w-28">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                          {paginatedResources.length > 0 ? (
                            paginatedResources.map((res) => {
                              const resCode = res.resource_code || res.id;
                              const resAuthors = res.authors || res.author || "";
                              const isUnavailable = res.is_available === false;
                              const isSelected = Boolean(
                                selectedResource &&
                                ((selectedResource.resource_id && res.resource_id && Number(selectedResource.resource_id) === Number(res.resource_id)) ||
                                 (selectedResource.resource_code && res.resource_code && selectedResource.resource_code === res.resource_code) ||
                                 (selectedResource.id && res.id && selectedResource.id === res.id) ||
                                 (selectedResource.resource_code && res.id && selectedResource.resource_code === res.id) ||
                                 (selectedResource.id && res.resource_code && selectedResource.id === res.resource_code))
                              );
                              return (
                                <tr
                                  key={res.resource_id || resCode}
                                  onClick={() => {
                                    if (isUnavailable) return;
                                    handleSelectResourceRow(res);
                                  }}
                                  className={`relative group border-b border-[#f0f0f0] transition-all ${
                                    isUnavailable
                                      ? "bg-gray-50 text-gray-500 cursor-not-allowed select-none"
                                      : isSelected
                                      ? "bg-[#550000]/[0.06] ring-2 ring-inset ring-[#550000] cursor-pointer"
                                      : "bg-white hover:bg-[#faf8f8] cursor-pointer"
                                  }`}
                                >
                                  {/* Standard Table Cells: CODE, TITLE & AUTHOR (no hover tooltip), YEAR, COURSE, CATEGORY, ACTION */}
                                  <td className={`px-4 py-3 font-bold whitespace-nowrap align-top ${
                                    isUnavailable ? "text-gray-400" : "text-[#550000]"
                                  }`}>
                                    {resCode}
                                  </td>
                                  <td className="px-4 py-3 align-top">
                                    <div
                                      className={`font-bold leading-snug ${
                                        isUnavailable ? "text-gray-700" : "text-gray-900"
                                      }`}
                                    >
                                      {res.title}
                                    </div>
                                    <div
                                      className={`text-[11px] mt-0.5 ${
                                        isUnavailable ? "text-gray-400" : "text-gray-500"
                                      }`}
                                    >
                                      {resAuthors}
                                    </div>
                                  </td>
                                  <td className={`px-4 py-3 text-center whitespace-nowrap align-top ${
                                    isUnavailable ? "text-gray-400" : "text-gray-700"
                                  }`}>
                                    {res.year}
                                  </td>
                                  <td className="px-4 py-3 text-center align-top">
                                    <span className="bg-gray-100 text-[#222222] border border-gray-200 text-xs px-2 py-0.5 rounded font-semibold whitespace-nowrap">
                                      {res.course}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 align-top">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20 whitespace-nowrap shadow-2xs">
                                      {getCategoryBadge(res.category)}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-center whitespace-nowrap align-top">
                                    {isUnavailable ? (
                                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-500 border border-gray-300 pointer-events-none select-none">
                                        Unavailable
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setAbstractResource(res);
                                        }}
                                        className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer"
                                      >
                                        View Abstract
                                      </button>
                                    )}
                                  </td>

                                  {/* Full-Row Gray/Ash Overlay for Unavailable Items (Disappears on Hover) */}
                                  {isUnavailable && (
                                    <td
                                      colSpan={6}
                                      className="absolute inset-0 bg-gray-200/95 backdrop-blur-xs flex items-center justify-center opacity-100 group-hover:opacity-0 pointer-events-none transition-opacity duration-200 z-10"
                                    >
                                      <span className="text-sm font-bold text-gray-600 tracking-wider uppercase">
                                        Unavailable
                                      </span>
                                    </td>
                                  )}
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={6} className="text-center py-8 text-xs text-gray-400">
                                No resources match your filter criteria.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Bottom Pagination Footer UI */}
                    <div className="border-t border-[#f0f0f0] bg-white px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
                      {/* Left Section: Page Indicator & Records Count */}
                      <div className="flex items-center gap-3 text-xs sm:text-sm text-[#444444]">
                        <span className="font-medium">
                          Page <strong className="text-[#550000] font-bold">{currentPage}</strong> of{" "}
                          <strong className="text-[#222222] font-bold">{totalPages}</strong>
                        </span>
                        <span className="text-[#d3d3d3]">•</span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#f7f3f3] text-[#666666] border border-[#d3d3d3]">
                          {String(totalRecords).padStart(3, "0")} records
                        </span>
                      </div>

                      {/* Right Section: Page-size, Jump & Previous/Next Controls */}
                      <div className="flex flex-wrap items-center gap-3">
                        {/* Page-size Selector */}
                        <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                          <label htmlFor="items-per-page-select" className="font-medium hidden sm:inline">
                            Show:
                          </label>
                          <select
                            id="items-per-page-select"
                            value={itemsPerPage}
                            onChange={(e) => {
                              const newSize = Number(e.target.value);
                              setItemsPerPage(newSize);
                              const newTotalPages = Math.ceil(totalRecords / newSize) || 1;
                              setCurrentPage((prev) => Math.min(prev, newTotalPages));
                            }}
                            className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-2.5 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
                            aria-label="Items per page"
                          >
                            <option value={5}>5 rows</option>
                            <option value={10}>10 rows</option>
                            <option value={15}>15 rows</option>
                            <option value={20}>20 rows</option>
                          </select>
                        </div>

                        {/* Page Jump / Page Selector Dropdown */}
                        <div className="flex items-center gap-2 text-xs text-[#666666]">
                          <label htmlFor="page-select-request" className="font-medium hidden sm:inline">
                            Go to:
                          </label>
                          <select
                            id="page-select-request"
                            value={currentPage}
                            onChange={(e) => setCurrentPage(Number(e.target.value))}
                            className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-3 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
                            aria-label="Jump to page"
                          >
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                              <option key={pageNum} value={pageNum}>
                                Page {pageNum}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Previous Button (Prev) */}
                        <button
                          id="btn-pagination-prev"
                          type="button"
                          disabled={currentPage <= 1}
                          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                          className={
                            currentPage > 1
                              ? "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border border-[#550000] text-[#550000] hover:bg-[#550000]/10 cursor-pointer shadow-2xs transition-all"
                              : "border border-[#d3d3d3] text-[#aaaaaa] cursor-not-allowed opacity-50 px-4 py-1.5 rounded-full text-xs font-semibold"
                          }
                          aria-label="Previous page"
                        >
                          <span>←</span>
                          <span>Prev</span>
                        </button>

                        {/* Next Button (Next) */}
                        <button
                          id="btn-pagination-next"
                          type="button"
                          disabled={currentPage >= totalPages}
                          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                          className={
                            currentPage < totalPages
                              ? "bg-[#550000] hover:bg-[#3a0000] text-white font-bold px-4 py-1.5 rounded-full text-xs shadow-xs cursor-pointer transition-all"
                              : "bg-[#e8e4e4] text-[#aaaaaa] cursor-not-allowed opacity-60 px-4 py-1.5 rounded-full text-xs font-semibold"
                          }
                          aria-label="Next page"
                        >
                          <span>Next</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ─────────────────────────────────────
              4. BOTTOM CONFIRM SELECTION & SCHEDULE BAR & CENTERED ACTIONS
              (Only rendered once itemType !== null)
              ───────────────────────────────────── */}
          {itemType !== null && (
            <div className="mt-auto pt-4" aria-label="Selection Summary & Actions">
              {/* Confirm Selection & Schedule Card */}
              <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                {/* Left Side (Icon + Title + Selected Item Subtitle) */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-10 h-10 rounded-full bg-white border border-[#d3d3d3] flex items-center justify-center text-[#550000] shrink-0">
                    <IconCalendarCheck className="w-5 h-5 text-[#550000]" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#111111] m-0">
                      Confirm Item &amp; Check Reserved Schedules
                    </h3>
                    <p className="text-xs text-[#666666] m-0 mt-0.5">
                      Check existing reserved schedules for your selected item(s) before proceeding to Step 2.
                    </p>
                  </div>
                </div>

                {/* Right Side Action Button */}
                <button
                  id="btn-check-schedule"
                  type="button"
                  onClick={handleOpenScheduleModal}
                  disabled={!hasItemsChosen || isBackendOff}
                  className={`font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full transition-all shrink-0 ${
                    !hasItemsChosen || isBackendOff
                      ? "bg-white border-2 border-[#d3d3d3] text-[#999999] opacity-50 cursor-not-allowed shadow-2xs"
                      : hasCheckedSchedule
                      ? "bg-emerald-600 hover:bg-emerald-700 border-2 border-emerald-600 text-white shadow-xs cursor-pointer"
                      : "bg-white border-2 border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white shadow-2xs cursor-pointer"
                  }`}
                >
                  {hasCheckedSchedule ? "✓ Schedule Checked" : "Check Schedule"}
                </button>
              </div>

              {/* Centered Action Buttons */}
              <div className="flex items-center justify-center gap-4 mt-6">
                {/* Back Button */}
                <button
                  id="btn-flow-back"
                  type="button"
                  onClick={handleBack}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-[#d3d3d3] font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  ← Back
                </button>

                {/* Next Button */}
                <button
                  id="btn-flow-next"
                  type="button"
                  onClick={handleNext}
                  disabled={!hasItemsChosen || isBackendOff || !hasCheckedSchedule}
                  className={`font-semibold text-xs sm:text-sm px-8 py-3 rounded-xl shadow-md transition-all cursor-pointer ${
                    !hasItemsChosen || isBackendOff || !hasCheckedSchedule
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                      : "bg-[#550000] hover:bg-[#3a0000] text-white hover:shadow-lg active:scale-95"
                  }`}
                >
                  Next: Request Info →
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ═══════════════════════════════════════
          POD CONFIGURATION MODAL (Equipment)
          ═══════════════════════════════════════ */}
      {activeModalPod && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipment-config-title"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
          onClick={() => setActiveModalPod(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl w-full max-w-2xl p-6 sm:p-7 relative flex flex-col text-left max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header: Icon, Name, Category & Close Button */}
            <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] mb-5">
              <div className="flex items-center gap-3">
                <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 shrink-0">
                  {(() => {
                    const ActiveIcon = activeModalPod.icon || resolveEquipmentIcon(activeModalPod.name, activeModalPod.category);
                    return <ActiveIcon className="w-6 h-6" />;
                  })()}
                </div>
                <div>
                  <h2
                    id="modal-equipment-config-title"
                    className="text-2xl font-bold text-[#550000] m-0 leading-tight"
                  >
                    {activeModalPod.name}
                  </h2>
                  <span className="text-xs text-[#666666] font-medium block mt-0.5">
                    Category: {activeModalPod.category}
                  </span>
                </div>
              </div>

              {/* Close Button (✕) */}
              <button
                id="btn-close-equipment-modal"
                type="button"
                onClick={() => setActiveModalPod(null)}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                aria-label="Close configuration modal"
              >
                <IconClose />
              </button>
            </div>

            {/* General Equipment Description at the Top */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 mb-5">
              <h3 className="text-xs font-bold text-[#222222] uppercase tracking-wider mb-2">
                EQUIPMENT DESCRIPTION
              </h3>
              <p className="text-xs sm:text-sm text-[#444444] leading-relaxed m-0 text-justify">
                {activeModalPod.fullDescription || activeModalPod.description}
              </p>
            </div>

            {/* Models & Specifications Section */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-[#222222] uppercase tracking-wider m-0">
                  AVAILABLE MODELS &amp; SPECIFICATIONS
                </h3>
                <span className="text-[11px] text-[#666666] font-medium">
                  Click a model to select
                </span>
              </div>

              <div className="space-y-3">
                {activeModalPod.models.map((mod) => {
                  const isModelSelected = selectedModelCode === (mod.code || mod.model_code);
                  const isAvailable = mod.is_available !== false && (Number(mod.availableUnits) > 0 || Number(mod.available_quantity) > 0);

                  return (
                    <div
                      key={mod.code || mod.model_code || mod.equipment_id}
                      onClick={() => {
                        if (!isAvailable) return;
                        handleSelectModel(mod);
                      }}
                      className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                        !isAvailable
                          ? "bg-gray-100 border border-gray-300 text-gray-400 cursor-not-allowed select-none"
                          : isModelSelected
                          ? "border-2 border-[#550000] bg-[#550000]/5 ring-1 ring-[#550000] cursor-pointer shadow-2xs"
                          : "border border-[#d3d3d3] bg-[#f7f3f3] hover:border-[#a12f2f]/60 hover:bg-[#faf7f7] cursor-pointer"
                      }`}
                    >
                      {/* Left: Radio indicator + Model Code : Name (colon) & Specs */}
                      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0 pr-0 sm:pr-4">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-colors ${
                            !isAvailable
                              ? "border-gray-300 bg-gray-200"
                              : isModelSelected
                              ? "border-[#550000] bg-[#550000]"
                              : "border-[#d3d3d3] bg-white"
                          }`}
                        >
                          {isModelSelected && isAvailable && (
                            <div className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div
                            className={`text-sm font-bold leading-snug ${
                              !isAvailable ? "text-gray-500" : "text-[#222222]"
                            }`}
                            title={`${mod.code} : ${mod.name}`}
                          >
                            {mod.code} : {mod.name}
                          </div>
                          <div
                            className={`text-xs mt-1 leading-relaxed ${
                              !isAvailable ? "text-gray-400" : "text-[#666666]"
                            }`}
                          >
                            {mod.specs}
                          </div>
                        </div>
                      </div>

                      {/* Right / Stock or Unavailable Badge */}
                      <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#d3d3d3]/50">
                        {!isAvailable ? (
                          <span className="bg-gray-200 text-gray-600 border border-gray-300 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                            Unavailable
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                            {mod.availableUnits} {mod.availableUnits === 1 ? "Unit" : "Units"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector Section (capped according to selected model max unit) */}
            <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
              <div>
                <span className="text-xs font-bold text-[#222222] uppercase tracking-wider block">
                  Select Quantity
                </span>
                <span className="text-xs text-[#666666] mt-0.5 block">
                  Available for <strong className="text-[#550000]">{selectedModelObj?.code || "selected model"}</strong>:{" "}
                  <strong className="text-[#222222]">
                    {selectedModelObj?.is_available === false || currentModelMax <= 0
                      ? "Unavailable (0 units)"
                      : `${currentModelMax} ${currentModelMax === 1 ? "unit" : "units"} max`}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#666666] sm:hidden">Quantity:</span>
                <div className="inline-flex items-center bg-white border border-[#d3d3d3] rounded-xl p-1 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setTempQty((q) => Math.max(1, (Number(q) || 1) - 1))}
                    disabled={selectedModelObj?.is_available === false || currentModelMax <= 0 || Number(tempQty) <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-[#550000] hover:text-white transition-colors disabled:opacity-40 text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={currentModelMax}
                    value={selectedModelObj?.is_available === false || currentModelMax <= 0 ? 0 : tempQty}
                    disabled={selectedModelObj?.is_available === false || currentModelMax <= 0}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "") {
                        setTempQty("");
                      } else {
                        const num = parseInt(val, 10);
                        if (!isNaN(num)) {
                          setTempQty(Math.min(Math.max(1, num), currentModelMax));
                        }
                      }
                    }}
                    onBlur={() => {
                      const num = parseInt(tempQty, 10);
                      if (isNaN(num) || num < 1) {
                        setTempQty(1);
                      } else if (num > currentModelMax) {
                        setTempQty(currentModelMax);
                      }
                    }}
                    className="w-14 text-center font-bold text-sm text-[#3a0000] bg-transparent border-0 focus:outline-none disabled:text-gray-400"
                    aria-label="Quantity input"
                  />
                  <button
                    type="button"
                    onClick={() => setTempQty((q) => Math.min(currentModelMax, (Number(q) || 0) + 1))}
                    disabled={selectedModelObj?.is_available === false || currentModelMax <= 0 || Number(tempQty) >= currentModelMax}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-700 hover:bg-[#550000] hover:text-white transition-colors disabled:opacity-40 text-sm font-bold cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-[#f0f0f0] mt-2">
              {selectedEquipments[activeModalPod.id]?.selected ? (
                <button
                  type="button"
                  onClick={handleRemovePod}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                >
                  Remove from Request
                </button>
              ) : (
                <div />
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModalPod(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-equipment-config"
                  type="button"
                  onClick={handleSavePod}
                  disabled={!selectedModelObj || selectedModelObj.is_available === false || currentModelMax <= 0}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-sm ${
                    !selectedModelObj || selectedModelObj.is_available === false || currentModelMax <= 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#550000] hover:bg-[#3a0000] text-white cursor-pointer"
                  }`}
                >
                  Confirm Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          ABSTRACT MODAL (Resource)
          ═══════════════════════════════════════ */}
      {abstractResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setAbstractResource(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[11px] font-bold text-[#550000] uppercase tracking-wider">
                  {abstractResource.resource_code || abstractResource.id}
                </span>
                <h4 className="text-base font-bold text-gray-900 m-0 mt-0.5 leading-snug">
                  {abstractResource.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setAbstractResource(null)}
                className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                aria-label="Close"
              >
                <IconClose className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
              <span><strong>Author:</strong> {abstractResource.authors || abstractResource.author}</span>
              <span>•</span>
              <span><strong>Year:</strong> {abstractResource.year}</span>
              <span>•</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20">
                {getCategory(abstractResource.category)?.full || abstractResource.category}
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-700 leading-relaxed max-h-56 overflow-y-auto">
              <strong className="block text-gray-900 mb-1">Abstract:</strong>
              {abstractResource.abstract}
            </div>

            <div className="flex items-center justify-between pt-2">
              {abstractResource.is_available === false ? (
                <span className="bg-gray-200 text-gray-600 border border-gray-300 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap">
                  Unavailable
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleSelectResourceRow(abstractResource);
                    setAbstractResource(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer ${
                    Boolean(
                      selectedResource &&
                      ((selectedResource.resource_id && abstractResource.resource_id && selectedResource.resource_id === abstractResource.resource_id) ||
                       (selectedResource.resource_code && abstractResource.resource_code && selectedResource.resource_code === abstractResource.resource_code) ||
                       (selectedResource.id && abstractResource.id && selectedResource.id === abstractResource.id) ||
                       (selectedResource.resource_code && abstractResource.id && selectedResource.resource_code === abstractResource.id) ||
                       (selectedResource.id && abstractResource.resource_code && selectedResource.id === abstractResource.resource_code))
                    )
                      ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      : "bg-[#550000] hover:bg-[#3a0000] text-white"
                  }`}
                >
                  {Boolean(
                    selectedResource &&
                    ((selectedResource.resource_id && abstractResource.resource_id && selectedResource.resource_id === abstractResource.resource_id) ||
                     (selectedResource.resource_code && abstractResource.resource_code && selectedResource.resource_code === abstractResource.resource_code) ||
                     (selectedResource.id && abstractResource.id && selectedResource.id === abstractResource.id) ||
                     (selectedResource.resource_code && abstractResource.id && selectedResource.resource_code === abstractResource.id) ||
                     (selectedResource.id && abstractResource.resource_code && selectedResource.id === abstractResource.resource_code))
                  )
                    ? "Deselect Resource"
                    : "Select this Resource"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAbstractResource(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          RESERVED SCHEDULES POP-UP MODAL
          ═══════════════════════════════════════ */}
      {isScheduleModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-schedule-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsScheduleModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-3xl w-full p-7 sm:p-8 max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
              <div>
                <h2
                  id="modal-schedule-title"
                  className="text-xl font-bold text-[#550000] m-0 leading-tight"
                >
                  Reserved Schedules
                </h2>
                <p className="text-xs text-[#666666] mt-0.5 m-0">
                  Avoid overlapping with these booked dates and times in Step 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#f4f4f4] text-[#666666] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close modal"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto space-y-4 my-5 pr-1 flex-1">
              {scheduleLoadError && (
                <div role="alert" className="rounded-xl border border-[#d3d3d3] bg-[#f7f3f3] px-4 py-3 text-sm font-medium text-[#222222]">
                  {scheduleLoadError}
                </div>
              )}
              {!scheduleLoaded && (
                <div className="rounded-xl border border-[#d3d3d3] bg-[#f7f3f3] px-4 py-3 text-sm text-[#222222]">
                  Loading reserved schedules…
                </div>
              )}
              {/* A. If Requesting a Resource */}
              {itemType === "resource" && selectedResource && (() => {
                const selectedResourceId = Number(selectedResource.resource_id || selectedResource.id);
                const resvs = activeBookings
                  .filter((booking) => (booking.resource_ids || []).includes(selectedResourceId))
                  .map((booking) => ({ ...booking }));
                const activeSlots = resvs.filter((r) => {
                  if (!r.end_of_use) return false;
                  return new Date(r.end_of_use).getTime() > Date.now();
                });

                return (
                  <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4">
                    <div className="text-sm font-bold text-[#111111] uppercase mb-3 pb-2 border-b border-[#e5e5e5]">
                      {selectedResource.title}
                    </div>
                    {activeSlots.length > 0 ? (
                      <div className="space-y-2">
                        {activeSlots.map((slot, sIdx) => {
                          const { startDate, startTime, endDate, endTime } =
                            formatReservationSlot(
                              slot.start_of_use,
                              slot.end_of_use
                            );
                          return (
                            <div
                              key={slot.reqform_id || sIdx}
                              className="bg-white border border-[#e5e5e5] rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-4"
                            >
                              <div>
                                <div className="text-xs font-medium text-[#666666]">
                                  Start of Use:
                                </div>
                                <div className="text-xs font-semibold text-[#111111] mt-0.5">
                                  {startDate} - {startTime}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs font-medium text-[#666666]">
                                  End of Use:
                                </div>
                                <div className="text-xs font-semibold text-[#111111] mt-0.5">
                                  {endDate} - {endTime}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3 text-xs font-semibold">
                        ✓ No active reservations. All open schedules are available.
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* B. If Requesting Equipment */}
              {itemType === "equipment" && (() => {
                const groups = {};
                for (const [, item] of savedEquipmentEntries) {
                  const eqName = item.equipment_name || item.title || "Equipment";
                  if (!groups[eqName]) {
                    groups[eqName] = [];
                  }
                  const resvs = activeBookings
                    .filter((booking) => (booking.equipment_ids || []).includes(Number(item.equipment_id)))
                    .map((booking) => {
                      const link = (booking.equipment_request_tbl || []).find((row) => Number(row.equipment_id) === Number(item.equipment_id));
                      return { ...booking, quantity_requested: link?.quantity_requested || 1 };
                    });
                  groups[eqName].push({
                    ...item,
                    reservations: resvs,
                  });
                }

                const groupKeys = Object.keys(groups);
                if (groupKeys.length === 0) {
                  return (
                    <div className="text-center py-6 text-xs text-gray-500">
                      No equipment selected yet.
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {groupKeys.map((eqName) => {
                      const modelsList = groups[eqName];
                      return (
                        <div
                          key={eqName}
                          className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 space-y-3"
                        >
                          <div className="text-sm font-extrabold text-[#550000] uppercase tracking-wide">
                            {eqName}
                          </div>
                          <div className="space-y-3">
                            {modelsList.map((model) => {
                              const slots = (model.reservations || []).filter((r) => {
                                if (!r.end_of_use) return false;
                                return new Date(r.end_of_use).getTime() > Date.now();
                              });

                              return (
                                <div
                                  key={model.equipment_id || model.modelCode || model.model_name}
                                  className="bg-white border border-[#e5e5e5] rounded-xl p-3"
                                >
                                  <div className="text-xs font-bold text-[#111111] mb-2">
                                    {model.model_name || model.modelName || model.modelCode || "Standard Model"}
                                  </div>
                                  {slots.length > 0 ? (
                                    <div className="space-y-2">
                                      {slots.map((slot, sIdx) => {
                                        const { startDate, startTime, endDate, endTime } =
                                          formatReservationSlot(
                                            slot.start_of_use,
                                            slot.end_of_use
                                          );
                                        return (
                                          <div
                                            key={slot.reqform_id || sIdx}
                                            className="bg-white border border-[#e5e5e5] rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-4"
                                          >
                                            <div>
                                              <div className="text-xs font-medium text-[#666666]">
                                                Start of Use:
                                              </div>
                                              <div className="text-xs font-semibold text-[#111111] mt-0.5">
                                                {startDate} - {startTime}
                                              </div>
                                            </div>
                                            <div className="text-right">
                                              <div className="text-xs font-medium text-[#666666]">
                                                End of Use:
                                              </div>
                                              <div className="text-xs font-semibold text-[#111111] mt-0.5">
                                                {endDate} - {endTime}
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <div className="text-xs text-emerald-700 font-medium">
                                      No reserved schedules for this model.
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#d3d3d3]">
              <button
                type="button"
                onClick={() => setIsScheduleModalOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#d3d3d3] text-xs font-semibold text-[#444444] hover:bg-[#f7f3f3] cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setHasCheckedSchedule(true);
                  setIsScheduleModalOpen(false);
                }}
                className="px-7 py-2.5 rounded-full bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
