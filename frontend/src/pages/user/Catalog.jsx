import { useState, useMemo, useEffect } from "react";
import Navbar from "../../components/Navbar";
import CategoryDropdown from "../../components/CategoryDropdown";
import {
  RESOURCE_CATEGORIES,
  getCategoryBadge,
  getCategory,
  matchesCategory,
} from "../../constants/categories";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (zero external dependencies)
   ══════════════════════════════════════════════════════════════ */

function IconSearch({ className = "w-4 h-4 text-gray-400" }) {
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

function IconClose({ className = "w-4 h-4" }) {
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

function IconTool({ className = "w-4 h-4" }) {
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

/* ── Hardware Equipment SVGs (aligned with SelectItem.jsx) ── */
function IconBoard({ className = "w-6 h-6" }) {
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
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
      <path d="m7 9 2 2 4-4" />
    </svg>
  );
}

function IconSmartTV({ className = "w-6 h-6" }) {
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
      <rect x="2" y="4" width="20" height="13" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function IconProjector({ className = "w-6 h-6" }) {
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
      <rect x="2" y="7" width="20" height="10" rx="2" />
      <circle cx="8" cy="12" r="3" />
      <line x1="16" y1="10" x2="18" y2="10" />
      <line x1="16" y1="14" x2="18" y2="14" />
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

function IconChair({ className = "w-6 h-6" }) {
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
      <path d="M7 3h10v8H7z" />
      <path d="M5 11h14v4H5z" />
      <line x1="6" y1="15" x2="4" y2="21" />
      <line x1="18" y1="15" x2="20" y2="21" />
    </svg>
  );
}

function IconTable({ className = "w-6 h-6" }) {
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
      <path d="M3 8h18v3H3z" />
      <line x1="5" y1="11" x2="5" y2="20" />
      <line x1="19" y1="11" x2="19" y2="20" />
    </svg>
  );
}

function IconCable({ className = "w-6 h-6" }) {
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
      <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      <rect x="2" y="8" width="6" height="6" rx="1" />
      <rect x="16" y="8" width="6" height="6" rx="1" />
      <line x1="5" y1="4" x2="5" y2="8" />
      <line x1="19" y1="4" x2="19" y2="8" />
    </svg>
  );
}

function IconCord({ className = "w-6 h-6" }) {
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
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5V2" />
      <path d="M19 12h3" />
    </svg>
  );
}

function IconFan({ className = "w-6 h-6" }) {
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
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10C12 7 13.5 5 15 5s2 1.5 2 3c0 2-2 3.5-5 2z" />
      <path d="M10 12C7 12 5 10.5 5 9s1.5-2 3-2c2 0 3.5 2 2 5z" />
    </svg>
  );
}



/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ICON MAPPING (resolves DB equipment_name → SVG)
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
  const key = (equipmentName || "").toLowerCase();
  if (EQUIPMENT_ICON_MAP[key]) return EQUIPMENT_ICON_MAP[key];
  if (category && CATEGORY_ICON_FALLBACK[category]) return CATEGORY_ICON_FALLBACK[category];
  const catKey = (category || "").toLowerCase().replace(/\s+/g, "");
  for (const [k, icon] of Object.entries(CATEGORY_ICON_FALLBACK)) {
    if (k.toLowerCase().replace(/\s+/g, "") === catKey) return icon;
  }
  return IconTool;
}

/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ORDER
   ══════════════════════════════════════════════════════════════ */

const EQUIPMENT_ORDER = [
  'Interactive Board',
  'Smart TV',
  'Projector',
  'Chair',
  'Table',
  'HDMI Cable',
  'Extension Cord',
  'Electric Fan'
];

/* ══════════════════════════════════════════════════════════════
   processEquipmentData — groups flat DB rows by equipment_name & sorts
   ══════════════════════════════════════════════════════════════ */

const processEquipmentData = (rows) => {
  const map = new Map();

  rows.forEach((row) => {
    const name = row.equipment_name?.trim();
    if (!name) return;

    if (!map.has(name)) {
      map.set(name, {
        equipment_name: name,
        description: row.description || '',
        category: row.category || 'General',
        models: []
      });
    }

    map.get(name).models.push({
      equipment_id: row.equipment_id,
      model_code: row.model_code,
      model_name: row.model_name,
      specification: row.specification,
      available_quantity: row.available_quantity ?? row.max_quantity ?? 0
    });
  });

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      totalQuantity: item.models.reduce((sum, m) => sum + (Number(m.available_quantity) || 0), 0)
    }))
    .sort((a, b) => {
      const idxA = EQUIPMENT_ORDER.findIndex(
        (o) => o.toLowerCase() === (a.equipment_name || '').toLowerCase()
      );
      const idxB = EQUIPMENT_ORDER.findIndex(
        (o) => o.toLowerCase() === (b.equipment_name || '').toLowerCase()
      );
      if (idxA === -1 && idxB === -1) return a.equipment_name.localeCompare(b.equipment_name);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
};

/* ══════════════════════════════════════════════════════════════
   BADGE COMPONENTS
   ══════════════════════════════════════════════════════════════ */

function CategoryBadge({ category, full = false }) {
  const label = full
    ? getCategory(category)?.full || category
    : getCategoryBadge(category);
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20 shadow-2xs ${
        full ? "" : "whitespace-nowrap"
      }`}
    >
      {label}
    </span>
  );
}

function CourseBadge({ course }) {
  return (
    <span className="bg-gray-100 text-[#222222] border border-gray-200 text-xs px-2 py-0.5 rounded font-semibold whitespace-nowrap">
      {course}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN CATALOG COMPONENT
   ══════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════
   MODULE-LEVEL IN-MEMORY CACHE (persists across tab navigation)
   ══════════════════════════════════════════════════════════════ */

let cachedResources = null;
let cachedEquipments = null;
let lastResourcesFetchTime = 0;
let lastEquipmentsFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache lifetime

const ResourcesTableSkeleton = () => (
  <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden animate-pulse">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[850px]">
        <thead>
          <tr className="bg-[#f0eded] border-b border-[#d3d3d3]">
            <th className="px-5 py-3.5 w-28">
              <div className="h-3.5 w-12 bg-[#d8d4d4] rounded" />
            </th>
            <th className="px-5 py-3.5">
              <div className="h-3.5 w-32 bg-[#d8d4d4] rounded" />
            </th>
            <th className="px-5 py-3.5 text-center w-24">
              <div className="h-3.5 w-10 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="px-5 py-3.5 text-center w-24">
              <div className="h-3.5 w-12 bg-[#d8d4d4] rounded mx-auto" />
            </th>
            <th className="px-5 py-3.5 w-36">
              <div className="h-3.5 w-20 bg-[#d8d4d4] rounded" />
            </th>
            <th className="px-5 py-3.5 text-center w-32">
              <div className="h-3.5 w-14 bg-[#d8d4d4] rounded mx-auto" />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0eded]">
          {Array.from({ length: 8 }).map((_, index) => (
            <tr key={`resource-skeleton-${index}`}>
              <td className="px-5 py-4">
                <div className="h-4 w-20 bg-[#e8e4e4] rounded" />
              </td>
              <td className="px-5 py-4">
                <div className="h-4 w-11/12 bg-[#e8e4e4] rounded mb-2" />
                <div className="h-3 w-1/2 bg-[#f0eded] rounded" />
              </td>
              <td className="px-5 py-4">
                <div className="h-4 w-10 bg-[#e8e4e4] rounded mx-auto" />
              </td>
              <td className="px-5 py-4">
                <div className="h-5 w-14 bg-[#f0eded] rounded-md mx-auto" />
              </td>
              <td className="px-5 py-4">
                <div className="h-6 w-28 bg-[#f0eded] rounded-full" />
              </td>
              <td className="px-5 py-4">
                <div className="h-7 w-24 bg-[#e8e4e4] rounded-full mx-auto" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function Catalog() {
  // Active view: 'resources' | 'equipments'
  const [activeTab, setActiveTab] = useState("resources");

  // Live state, loading, and connection status
  const [resources, setResources] = useState(() => cachedResources ?? []);
  const [isLoadingResources, setIsLoadingResources] = useState(() => cachedResources === null);
  const [isResourceBackendOff, setIsResourceBackendOff] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All Courses");
  const [selectedYear, setSelectedYear] = useState("All Years");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [titleSort, setTitleSort] = useState("A to Z");
  const [yearSort, setYearSort] = useState("Newest");
  const [activeSortType, setActiveSortType] = useState("title");

  // Modal & Pagination
  const [selectedResource, setSelectedResource] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Equipment Modal state
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const closeModal = () => setSelectedResource(null);

  // Close modals with Escape key & disable body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedResource) setSelectedResource(null);
        if (selectedEquipment) setSelectedEquipment(null);
      }
    };

    if (selectedResource || selectedEquipment) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedResource, selectedEquipment]);

  // Fetch real resource data from backend on mount (with module-level TTL cache)
  useEffect(() => {
    let cancelled = false;
    const now = Date.now();

    // Use cache if still fresh
    if (cachedResources && now - lastResourcesFetchTime < CACHE_DURATION) {
      return;
    }

    const fetchResources = async () => {
      try {
        let res;
        try {
          res = await fetch("http://localhost:5000/api/resources");
        } catch {
          res = await fetch("/api/resources");
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();
        if (!cancelled) {
          if (result.success && Array.isArray(result.data)) {
            cachedResources = result.data;
            lastResourcesFetchTime = Date.now();
            setResources(result.data);
            setIsResourceBackendOff(false);
          } else {
            throw new Error(result.error || "Failed to load learning resources");
          }
        }
      } catch {
        if (!cancelled) {
          if (cachedResources === null) {
            setIsResourceBackendOff(true);
            setResources([]);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoadingResources(false);
        }
      }
    };

    fetchResources();
    return () => {
      cancelled = true;
    };
  }, []);

  // Available Filter Options
  const availableYears = useMemo(() => {
    const yearsSet = new Set(["2026", "2025", "2024", "2023", "2022"]);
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

  const availableCategories = RESOURCE_CATEGORIES;

  // 1. Filtered and Sorted Resources (Executes strictly BEFORE pagination)
  const processedResources = useMemo(() => {
    if (!Array.isArray(resources)) return [];

    // Step 1: Filter
    const filtered = resources.filter((item) => {
      // Search query: check title, authors, resource_code, course, category
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.authors && item.authors.toLowerCase().includes(query)) ||
        (item.author && item.author.toLowerCase().includes(query)) ||
        (item.resource_code && item.resource_code.toLowerCase().includes(query)) ||
        (item.course && item.course.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query));

      // Course filter
      const matchesCourse =
        selectedCourse === "All Courses" ||
        !selectedCourse ||
        (item.course && item.course.trim().toLowerCase() === selectedCourse.trim().toLowerCase());

      // Year filter (from the Year dropdown)
      const matchesYear =
        selectedYear === "All Years" ||
        !selectedYear ||
        String(item.year).trim() === String(selectedYear).trim();

      // Category filter (match full name or shortened text)
      const isCategoryMatch =
        selectedCategory === "All Categories" ||
        !selectedCategory ||
        (item.category && item.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase()) ||
        matchesCategory(item.category, selectedCategory);

      return matchesSearch && matchesCourse && matchesYear && isCategoryMatch;
    });

    // Step 2: Sort the FULL filtered array
    return filtered.sort((a, b) => {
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
    selectedCourse,
    selectedYear,
    selectedCategory,
    activeSortType,
    titleSort,
    yearSort,
  ]);

  // Backward compatibility alias
  const filteredResources = processedResources;

  // Step 3: Paginate strictly AFTER sorting
  const totalRecords = processedResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Derive slice for the table body
  const paginatedResources = useMemo(() => {
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return processedResources.slice(startIndex, startIndex + itemsPerPage);
  }, [processedResources, currentPage, itemsPerPage, totalPages]);

  // Reset currentPage back to 1 whenever any filter or sort change occurs
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCourse,
    selectedYear,
    selectedCategory,
    activeSortType,
    titleSort,
    yearSort,
  ]);

  const handleResetResourceFilters = () => {
    setSearchQuery("");
    setSelectedCourse("All Courses");
    setSelectedYear("All Years");
    setSelectedCategory("All Categories");
    setTitleSort("A to Z");
    setYearSort("Newest");
    setActiveSortType("title");
    setCurrentPage(1);
  };

  const isResourceFiltered =
    selectedCourse !== "All Courses" ||
    selectedYear !== "All Years" ||
    selectedCategory !== "All Categories" ||
    activeSortType !== "title" ||
    titleSort !== "A to Z" ||
    yearSort !== "Newest" ||
    searchQuery.trim() !== "";

  // ── Equipment API state ──
  const [equipments, setEquipments] = useState(() => cachedEquipments ?? []);
  const [isEquipmentBackendOff, setIsEquipmentBackendOff] = useState(false);
  const [isEquipmentLoading, setIsEquipmentLoading] = useState(() => cachedEquipments === null);

  // Fetch equipment data from the Express backend on mount (with module-level TTL cache)
  useEffect(() => {
    let cancelled = false;
    const now = Date.now();

    // Use cache if still fresh
    if (cachedEquipments && now - lastEquipmentsFetchTime < CACHE_DURATION) {
      return;
    }

    const fetchEquipments = async () => {
      try {
        let res;
        try {
          res = await fetch("http://localhost:5000/api/equipments");
        } catch {
          res = await fetch("/api/equipments");
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) {
          if (json.success && Array.isArray(json.data)) {
            const processed = processEquipmentData(json.data);
            cachedEquipments = processed;
            lastEquipmentsFetchTime = Date.now();
            setEquipments(processed);
            setIsEquipmentBackendOff(false);
          } else {
            throw new Error(json.error || "Unexpected response");
          }
        }
      } catch {
        if (!cancelled) {
          if (cachedEquipments === null) {
            setIsEquipmentBackendOff(true);
            setEquipments([]);
          }
        }
      } finally {
        if (!cancelled) setIsEquipmentLoading(false);
      }
    };
    fetchEquipments();
    return () => { cancelled = true; };
  }, []);

  // ── Equipment filters ──
  const [equipmentSearch, setEquipmentSearch] = useState("");
  const [equipmentFilterTag, setEquipmentFilterTag] = useState("All");

  const equipmentCategories = [
    "All",
    "Audio / Visual",
    "Furniture",
    "Cable & Power",
  ];

  // Filtered equipment groups
  const filteredEquipments = useMemo(() => {
    return equipments.filter((item) => {
      // Category tag filter
      if (equipmentFilterTag !== "All") {
        const itemCat = (item.category || "").trim().toLowerCase();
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

      // Search query filter (matches name, description, category, model codes & specs)
      if (equipmentSearch.trim() !== "") {
        const query = equipmentSearch.toLowerCase();
        const matchName = item.equipment_name.toLowerCase().includes(query);
        const matchCategory = (item.category || "").toLowerCase().includes(query);
        const matchDesc = (item.description || "").toLowerCase().includes(query);
        const matchModels = item.models.some(
          (m) =>
            (m.model_code || "").toLowerCase().includes(query) ||
            (m.model_name || "").toLowerCase().includes(query) ||
            (m.specification || "").toLowerCase().includes(query),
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

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-sans">
      {/* ═══════════════════════════════════════
          A. NAVBAR
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT CONTAINER
          ═══════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* ─────────────────────────────────────
            B. HEADER BANNER + VIEW SWITCHER
            Contains title on the left and Switch (res/equip) on the right
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          aria-labelledby="catalog-title"
        >
          {/* Left: Heading & Subtitle */}
          <div className="max-w-2xl">
            <h1
              id="catalog-title"
              className="text-2xl sm:text-3xl font-bold text-[#550000] tracking-tight m-0"
            >
              Catalog
            </h1>
            <p className="text-sm text-[#666666] mt-1 font-normal m-0 leading-relaxed">
              Explore available academic thesis books, research resources, and
              instructional equipment.
            </p>
          </div>

          {/* Right: Switch (Resources / Equipments) inside catalog intro container */}
          <div
            className="inline-flex p-1 bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl shadow-xs shrink-0 self-stretch md:self-auto justify-center"
            role="group"
            aria-label="Catalog View Switcher"
          >
            <button
              id="tab-resources"
              type="button"
              onClick={() => setActiveTab("resources")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === "resources"
                  ? "bg-[#550000] text-white shadow-sm"
                  : "bg-transparent text-[#666666] hover:text-[#222222]"
              }`}
              aria-pressed={activeTab === "resources"}
            >
              <IconBook />
              <span>Resources</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "resources"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#666666] border border-[#d3d3d3]"
                }`}
              >
                {isResourceBackendOff ? "0" : resources.length}
              </span>
            </button>

            <button
              id="tab-equipments"
              type="button"
              onClick={() => setActiveTab("equipments")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                activeTab === "equipments"
                  ? "bg-[#550000] text-white shadow-sm"
                  : "bg-transparent text-[#666666] hover:text-[#222222]"
              }`}
              aria-pressed={activeTab === "equipments"}
            >
              <IconTool />
              <span>Equipments</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  activeTab === "equipments"
                    ? "bg-white/20 text-white"
                    : "bg-white text-[#666666] border border-[#d3d3d3]"
                }`}
              >
                {isEquipmentBackendOff ? "0" : equipments.length}
              </span>
            </button>
          </div>
        </section>

        {/* ─────────────────────────────────────
            VIEW 1: RESOURCES (Thesis Books & Papers)
            ───────────────────────────────────── */}
        {activeTab === "resources" && (
          <section
            className="flex flex-col gap-5"
            aria-label="Resources Catalog Section"
          >
            {/* Filter & Sort Bar (Compact Horizontal Alignment) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm">
              {/* Filter Dropdowns */}
              <div className="flex flex-wrap items-center gap-3">
                {/* 1. Course Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                  <label htmlFor="course-filter" className="font-medium">Course:</label>
                  <select
                    id="course-filter"
                    value={selectedCourse}
                    onChange={(e) => { setSelectedCourse(e.target.value); setCurrentPage(1); }}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Courses">All Courses</option>
                    {availableCourses.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* 2. Publication Year Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                  <label htmlFor="year-filter" className="font-medium">Year:</label>
                  <select
                    id="year-filter"
                    value={selectedYear}
                    onChange={(e) => { setSelectedYear(e.target.value); setCurrentPage(1); }}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Years">All Years</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>

                {/* 3. Category Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                  <label htmlFor="category-filter" className="font-medium">Category:</label>
                  <select
                    id="category-filter"
                    value={selectedCategory}
                    onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Categories">All Categories</option>
                    <option value="AI / ML & Vision">AI / ML & Vision</option>
                    <option value="MIS & Automation">MIS & Automation</option>
                    <option value="E-Commerce & POS">E-Commerce & POS</option>
                    <option value="IoT & Robotics">IoT & Robotics</option>
                    <option value="Media & AR/VR">Media & AR/VR</option>
                  </select>
                </div>

                {/* 4. Sort by Group with Divider */}
                <div className="flex items-center gap-2 text-xs text-[#666666]">
                  <span className="font-medium">Sort by:</span>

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

              {/* Search Box */}
              <div className="relative w-full lg:w-64 xl:w-72 shrink-0">
                <input
                  id="resource-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, author, or Code..."
                  className="w-full border border-[#d3d3d3] rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-2 focus:ring-[#a12f2f] focus:outline-none transition-all"
                  aria-label="Search resources"
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <IconSearch />
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                    aria-label="Clear search text"
                  >
                    <IconClose />
                  </button>
                )}
              </div>
            </div>

            {/* Sub-bar: Results Count Indicator */}
            {!isResourceBackendOff && !isLoadingResources && (
              <div className="flex items-center justify-between text-xs text-[#666666] px-1">
                <span>
                  Showing{" "}
                  <strong className="text-[#222222]">
                    {filteredResources.length}
                  </strong>{" "}
                  of {resources.length} resources
                  {isResourceFiltered && (
                    <span className="ml-1 text-[#550000] font-semibold">
                      (Filtered)
                    </span>
                  )}
                </span>
                {isResourceFiltered && (
                  <button
                    type="button"
                    onClick={handleResetResourceFilters}
                    className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                )}
              </div>
            )}

            {/* Offline Fallback State (Strict Condition) */}
            {isResourceBackendOff ? (
              <div className="flex justify-center items-center py-20">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                  <span>⚠️ Cannot retrieve learning resources. Server connection offline.</span>
                </div>
              </div>
            ) : isLoadingResources ? (
              <ResourcesTableSkeleton />
            ) : (
              <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[850px]">
                    <thead>
                      <tr className="bg-[#3a0000] text-white uppercase text-xs font-semibold tracking-wider border-b border-[#3a0000]">
                        <th scope="col" className="px-5 py-3.5 w-28">
                          CODE
                        </th>
                        <th scope="col" className="px-5 py-3.5">
                          Title &amp; Author
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-center w-24">
                          Year
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-center w-24">
                          Course
                        </th>
                        <th scope="col" className="px-5 py-3.5 w-36">
                          Category
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-center w-36">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      {paginatedResources.length > 0 ? (
                        paginatedResources.map((res) => (
                          <tr
                            key={res.resource_id || res.id || res.resource_code}
                            className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors"
                          >
                            <td className="px-5 py-4 text-sm font-semibold text-[#550000] whitespace-nowrap align-top">
                              {res.resource_code || res.id}
                            </td>
                            <td className="px-5 py-4 align-top">
                              <div className="font-semibold text-[#222222] text-sm leading-snug">
                                {res.title}
                              </div>
                              <div className="text-xs text-[#666666] mt-1 font-normal">
                                {res.authors || res.author}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-sm text-center text-[#222222] whitespace-nowrap align-top">
                              {res.year}
                            </td>
                            <td className="px-5 py-4 text-center align-top">
                              <CourseBadge course={res.course} />
                            </td>
                            <td className="px-5 py-4 align-top">
                              <CategoryBadge category={res.category} />
                            </td>
                            <td className="px-5 py-4 text-center whitespace-nowrap align-top">
                              <button
                                type="button"
                                onClick={() => setSelectedResource(res)}
                                className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                                aria-label={`View abstract for ${res.title}`}
                              >
                                View Abstract
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <IconEmpty />
                              <p className="text-base font-semibold text-[#222222] m-0">
                                No resources found
                              </p>
                              <p className="text-xs text-[#666666] m-0">
                                Try adjusting your keyword search or changing the
                                course, year, or category filter.
                              </p>
                              <button
                                type="button"
                                onClick={handleResetResourceFilters}
                                className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                              >
                                Clear all filters
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Table Pagination Footer */}
                <div className="border-t border-[#f0f0f0] bg-white px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 select-none">
                  {/* Left: Records and Position Indicator */}
                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#444444]">
                    <span className="font-medium">
                      Page{" "}
                      <strong className="text-[#550000] font-bold">
                        {currentPage}
                      </strong>{" "}
                      of{" "}
                      <strong className="text-[#222222] font-bold">
                        {totalPages}
                      </strong>
                    </span>
                    <span className="text-[#d3d3d3]">•</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#f7f3f3] text-[#666666] border border-[#d3d3d3]">
                      {String(totalRecords).padStart(3, "0")} records
                    </span>
                  </div>

                  {/* Center / Right: Page Selector & Navigation Buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Page-size Selector */}
                    <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                      <label
                        htmlFor="items-per-page"
                        className="font-medium hidden sm:inline"
                      >
                        Show:
                      </label>
                      <select
                        id="items-per-page"
                        value={itemsPerPage}
                        onChange={(e) => {
                          const newSize = Number(e.target.value);
                          setItemsPerPage(newSize);
                          const newTotalPages =
                            Math.ceil(totalRecords / newSize) || 1;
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
                      <label
                        htmlFor="page-select"
                        className="font-medium hidden sm:inline"
                      >
                        Go to:
                      </label>
                      <select
                        id="page-select"
                        value={currentPage}
                        onChange={(e) => setCurrentPage(Number(e.target.value))}
                        className="border border-[#d3d3d3] hover:border-[#550000] rounded-full px-3 py-1 bg-white text-xs font-semibold text-[#222222] focus:outline-none cursor-pointer"
                        aria-label="Jump to page"
                      >
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                          (pageNum) => (
                            <option key={pageNum} value={pageNum}>
                              Page {pageNum}
                            </option>
                          ),
                        )}
                      </select>
                    </div>

                    {/* Prev Button */}
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        currentPage <= 1
                          ? "border-[#d3d3d3] text-[#aaaaaa] cursor-not-allowed opacity-50"
                          : "border-[#550000] text-[#550000] hover:bg-[#550000]/10 cursor-pointer shadow-2xs"
                      }`}
                      aria-label="Previous page"
                    >
                      ← Prev
                    </button>

                    {/* Next Button */}
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                        currentPage >= totalPages
                          ? "bg-[#e8e4e4] text-[#aaaaaa] cursor-not-allowed opacity-60"
                          : "bg-[#550000] hover:bg-[#3a0000] text-white shadow-xs cursor-pointer"
                      }`}
                      aria-label="Next page"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ─────────────────────────────────────
            VIEW 2: EQUIPMENTS (4x4 Card Pod Grid Layout)
            Directly modeled after SelectItem.jsx
            ───────────────────────────────────── */}
        {activeTab === "equipments" && (
          <section
            className="flex flex-col gap-5"
            aria-label="Equipments Catalog Section"
          >
            {/* 3A. Search & Quick Category Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-[#d3d3d3] p-4 shadow-sm">
              {/* Quick Category / Availability filter tags */}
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

              {/* Search & Clear Filter Button Group */}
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

                {(equipmentFilterTag !== "All" ||
                  equipmentSearch.trim() !== "") && (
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
            {!isEquipmentBackendOff && !isEquipmentLoading && (
              <div className="flex items-center justify-between text-xs text-[#666666] px-1">
                <span>
                  Showing{" "}
                  <strong className="text-[#222222]">
                    {filteredEquipments.length}
                  </strong>{" "}
                  of {equipments.length} equipment items
                  {equipmentFilterTag !== "All" && (
                    <span className="ml-1 text-[#550000] font-semibold">
                      ({equipmentFilterTag})
                    </span>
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
            )}

            {/* Offline Fallback State / Loading / Equipment Pod Grid */}
            {isEquipmentBackendOff ? (
              <div className="flex justify-center items-center py-20">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                  <span>⚠️ Cannot retrieve equipment. Server connection offline.</span>
                </div>
              </div>
            ) : isEquipmentLoading ? (
              <div className="col-span-full flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-[#550000] border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-[#666666] font-medium">Loading equipment…</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {filteredEquipments.length > 0 ? (
                  filteredEquipments.map((item) => {
                    const PodIcon = resolveEquipmentIcon(item.equipment_name, item.category);
                    const modelCount = item.models.length;
                    const modelLabel = item.models.length === 1 ? "Model" : "Models";
                    const totalQty = item.totalQuantity;
                    const unitLabel = item.totalQuantity === 1 ? "Unit" : "Units";

                    return (
                      <div
                        key={item.equipment_name}
                        id={`pod-${item.equipment_name.toLowerCase().replace(/\s+/g, "-")}`}
                        className="bg-white border border-[#d3d3d3] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#a12f2f] transition-all flex flex-col justify-between h-full group"
                      >
                        <div>
                          {/* Icon */}
                          <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 mb-3 group-hover:bg-[#550000]/10 transition-colors shrink-0">
                            <PodIcon className="w-6 h-6" />
                          </div>

                          {/* Title */}
                          <h3 className="text-lg font-bold text-[#222222] mb-3 group-hover:text-[#550000] transition-colors leading-tight">
                            {item.equipment_name}
                          </h3>

                          {/* Model count & Total units badges */}
                          <div className="flex items-center justify-between mt-1 mb-5">
                            <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                              {modelCount} {modelLabel}
                            </span>
                            <span className="text-xs font-medium text-[#444444] whitespace-nowrap">
                              Total: {totalQty} {unitLabel}
                            </span>
                          </div>
                        </div>

                        {/* Card Footer / Action */}
                        <div className="mt-auto pt-2">
                          <button
                            id={`btn-show-details-${item.equipment_name.toLowerCase().replace(/\s+/g, "-")}`}
                            type="button"
                            onClick={() => setSelectedEquipment(item)}
                            className="w-full py-2.5 px-4 rounded-xl border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                          >
                            <span>Show Details</span>
                            <span>→</span>
                          </button>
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
                        No equipment matches your search query &quot;
                        {equipmentSearch}&quot; or the active category filter.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetEquipmentFilters}
                        className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* ═══════════════════════════════════════
          C. "SHOW DETAILS" POP-UP MODAL (EquipmentDetailsModal)
          - Dimmed backdrop with blur
          - General description at the top (no bottom capsules)
          - AVAILABLE MODELS & SPECIFICATIONS
          - Format: Code : Model Name
          - Light gray (X unit) capsule
          ═══════════════════════════════════════ */}
      {selectedEquipment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-equipment-title"
          className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedEquipment(null)}
        >
          {/* Modal Container */}
          <div
            className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Row: Icon + Title + Close Button */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="text-2xl font-bold text-[#550000] flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#f7f3f3] text-[#550000] border border-[#d3d3d3] flex items-center justify-center shrink-0">
                  {(() => {
                    const SelectedIcon = resolveEquipmentIcon(selectedEquipment.equipment_name, selectedEquipment.category);
                    return <SelectedIcon className="w-6 h-6" />;
                  })()}
                </div>
                <div>
                  <h2
                    id="modal-equipment-title"
                    className="text-2xl font-bold text-[#550000] m-0 leading-tight"
                  >
                    {selectedEquipment.equipment_name}
                  </h2>
                  <span className="text-xs text-[#666666] font-medium block mt-0.5">
                    Category: {selectedEquipment.category}
                  </span>
                </div>
              </div>

              {/* Accessible Close Button (✕) */}
              <button
                id="btn-close-equipment-modal"
                type="button"
                onClick={() => setSelectedEquipment(null)}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors cursor-pointer shrink-0"
                aria-label="Close equipment details"
              >
                <IconClose />
              </button>
            </div>

            {/* Section 1: Equipment Description */}
            <div className="bg-[#f4f4f4] rounded-2xl p-4 sm:p-5 border border-[#e5e5e5] mb-4">
              <h3 className="text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">
                EQUIPMENT DESCRIPTION
              </h3>
              <p className="text-xs sm:text-sm text-[#444444] leading-relaxed m-0 text-justify">
                {selectedEquipment.description || "No description provided."}
              </p>
            </div>

            {/* Section 2: Available Models & Specifications (STRICT: NOT A DROPDOWN) */}
            <div className="mb-6">
              <h3 className="text-xs sm:text-sm font-bold text-[#666666] uppercase tracking-wider mb-3">
                AVAILABLE MODELS &amp; SPECIFICATIONS
              </h3>

              {selectedEquipment.models && selectedEquipment.models.length > 0 ? (
                <div className="space-y-2">
                  {selectedEquipment.models.map((mod, idx) => (
                    <div
                      key={mod.model_code || idx}
                      className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2 hover:border-[#a12f2f]/60 transition-colors"
                    >
                      {/* Left Info: Code : Name & Specs */}
                      <div className="flex-1 pr-0 sm:pr-4">
                        <div className="text-sm font-bold text-[#222222] leading-snug">
                          {mod.model_code
                            ? `${mod.model_code} : ${mod.model_name || ""}`
                            : mod.model_name || "Equipment Model"}
                        </div>
                        {mod.specification && (
                          <div className="text-xs text-[#666666] mt-1 leading-relaxed">
                            {mod.specification}
                          </div>
                        )}
                      </div>

                      {/* Right Stock Pill */}
                      <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#d3d3d3]/50">
                        <span className="bg-gray-100 text-[#222222] border border-[#d3d3d3] px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
                          {`${mod.available_quantity ?? 0} Unit${Number(mod.available_quantity) > 1 ? "s" : ""}`}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-2xl p-6 text-center">
                  <p className="text-sm text-[#666666] m-0">
                    No models available for this equipment.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end pt-4 border-t border-[#f0f0f0]">
              <button
                id="btn-footer-close-equipment-modal"
                type="button"
                onClick={() => setSelectedEquipment(null)}
                className="bg-[#550000] text-white px-8 py-2.5 rounded-full font-bold text-sm hover:bg-[#3a0000] transition-all shadow-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════
          D. ABSTRACT MODAL (Preserved for Resources)
          ═══════════════════════════════════════ */}
      {selectedResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-abstract-title"
          className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
          onClick={closeModal}
        >
          {/* Modal Card Surface */}
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Top Badges & Publication Year Row */}
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Resource Code Badge */}
                <span className="bg-[#550000] text-white text-xs font-bold px-3 py-1 rounded-md">
                  {selectedResource.resource_code || selectedResource.id}
                </span>

                {/* Course Badge */}
                <span className="bg-[#f0f0f0] text-[#333333] text-xs font-semibold px-2.5 py-1 rounded-md">
                  {selectedResource.course}
                </span>

                {/* Publication Year (Moved to Top) */}
                <span className="text-xs font-bold text-[#444444] px-2 py-1">
                  {selectedResource.year}
                </span>
              </div>

              {/* Close (✕) Button */}
              <button
                id="btn-close-modal"
                type="button"
                onClick={closeModal}
                className="text-[#888888] hover:text-[#222222] transition-colors p-1 cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* 2. Resource Title */}
            <h2
              id="modal-abstract-title"
              className="text-xl sm:text-2xl font-bold text-[#550000] leading-snug mb-5"
            >
              {selectedResource.title}
            </h2>

            {/* 3. Gray Info Box (Author & Category) */}
            <div className="bg-[#f7f3f3] rounded-2xl p-4 sm:p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Author(s) */}
              <div>
                <span className="text-xs font-semibold text-[#666666] block mb-1">
                  Author(s):
                </span>
                <p className="text-sm font-semibold text-[#222222] leading-snug">
                  {selectedResource.authors || selectedResource.author}
                </p>
              </div>

              {/* Category / Catalog (Moved into Info Box for Space) */}
              <div>
                <span className="text-xs font-semibold text-[#666666] block mb-1">
                  Category:
                </span>
                <p className="text-sm font-semibold text-[#550000] leading-snug">
                  {selectedResource.category}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[#e5e5e5] mb-5" />

            {/* 4. Abstract Body */}
            <div className="mb-6">
              <h3 className="text-xs font-bold text-[#666666] uppercase tracking-wider mb-2">
                ABSTRACT
              </h3>
              <div className="max-h-60 overflow-y-auto pr-3 text-xs sm:text-sm text-[#444444] leading-relaxed border-t border-b border-[#e5e5e5] py-3 my-4">
                {selectedResource.abstract || 'No abstract available for this resource.'}
              </div>
            </div>

            {/* 5. Modal Footer Action */}
            <div className="flex justify-end pt-2">
              <button
                id="btn-footer-close-modal"
                type="button"
                onClick={closeModal}
                className="bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
