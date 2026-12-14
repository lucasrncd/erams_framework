import { useState, useEffect, useMemo, useCallback } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import EditResourceModal from "../../components/admin/EditResourceModal";
import AddResourceModal from "../../components/admin/AddResourceModal";
import EditEquipmentModal from "../../components/admin/EditEquipmentModal";
import AddEquipmentModal from "../../components/admin/AddEquipmentModal";
import ResourceTableRow from "../../components/admin/ResourceTableRow";
import { notifySuccess, notifyError } from "../../services/adminNotifications";
import {
  RESOURCE_CATEGORIES,
  matchesCategory,
} from "../../constants/categories";
import {
  fetchWithAdminCache,
  getAdminCacheEntry,
  invalidateAdminCache,
} from "../../utils/adminCache";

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

/* ── Hardware Equipment SVGs ── */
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

function IconBox({ className = "w-6 h-6" }) {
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
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ICON MAPPING & RESOLVER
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
  if (category && CATEGORY_ICON_FALLBACK[category])
    return CATEGORY_ICON_FALLBACK[category];
  const catKey = (category || "").toLowerCase().replace(/\s+/g, "");
  for (const [k, icon] of Object.entries(CATEGORY_ICON_FALLBACK)) {
    if (k.toLowerCase().replace(/\s+/g, "") === catKey) return icon;
  }
  return IconBox;
}

/* ══════════════════════════════════════════════════════════════
   EQUIPMENT ORDER (Exact sequence used in Catalog.jsx)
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
        id: row.equipment_id || name,
        equipment_name: name,
        name: name,
        description: row.description || "",
        category: row.category || "General",
        models: [],
      });
    }

    map.get(name).models.push({
      equipment_id: row.equipment_id,
      id: row.equipment_id,
      model_code: row.model_code,
      modelCode: row.model_code,
      model_name: row.model_name,
      name: row.model_name,
      specification: row.specification,
      available_quantity: row.available_quantity ?? row.max_quantity ?? 0,
      quantity: row.available_quantity ?? row.max_quantity ?? 0,
      max_quantity: row.max_quantity ?? 0,
      is_available: row.is_available ?? true,
      available: row.is_available ?? true,
    });
  });

  return Array.from(map.values())
    .map((item) => ({
      ...item,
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
      if (idxA === -1 && idxB === -1)
        return a.equipment_name.localeCompare(b.equipment_name);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
};

/* ══════════════════════════════════════════════════════════════
   CENTRALIZED TTL CACHE INTEGRATION (persists across sidebar navigation)
   ══════════════════════════════════════════════════════════════ */

export default function EditCatalog() {
  // Active top tab: 'resources' | 'equipment'
  const [activeCatalogTab, setActiveCatalogTab] = useState("resources");

  const initialResEntry = getAdminCacheEntry("catalogResources");
  const initialEqEntry = getAdminCacheEntry("catalogEquipments");

  // Live state, loading, and connection status for Resources
  const [resources, setResources] = useState(() => initialResEntry?.value || []);
  const [isLoadingResources, setIsLoadingResources] = useState(
    () => !initialResEntry
  );
  const [isResourceBackendOff, setIsResourceBackendOff] = useState(false);

  // Live state, loading, and connection status for Equipments
  const [equipments, setEquipments] = useState(() => initialEqEntry?.value || []);
  const [isEquipmentLoading, setIsEquipmentLoading] = useState(
    () => !initialEqEntry
  );
  const [isEquipmentBackendOff, setIsEquipmentBackendOff] = useState(false);

  // Resources Filter, Sort & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All Courses");
  const [selectedYear, setSelectedYear] = useState("All Years");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [titleSort, setTitleSort] = useState("A to Z");
  const [yearSort, setYearSort] = useState("Newest");
  const [activeSortType, setActiveSortType] = useState("title");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Equipments Filter, Sort & Search states
  const [equipmentSearchQuery, setEquipmentSearchQuery] = useState("");
  const [selectedEquipmentCategory, setSelectedEquipmentCategory] =
    useState("All Categories");
  const [equipmentNameSort, setEquipmentNameSort] = useState("A to Z");
  const [equipmentStockSort, setEquipmentStockSort] = useState("Stock: Highest");
  const [equipmentSortType, setEquipmentSortType] = useState("name");

  // Modals state for Resources
  const [editingResource, setEditingResource] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Modals state for Equipments
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [isEditEquipmentModalOpen, setIsEditEquipmentModalOpen] =
    useState(false);
  const [isAddEquipmentModalOpen, setIsAddEquipmentModalOpen] = useState(false);

  // ── Fetch real resource data from backend (with centralized TTL cache) ──
  const fetchResources = useCallback(async (force = false) => {
    const entry = getAdminCacheEntry("catalogResources");
    if (!force && entry?.isFresh) {
      return entry.value;
    }

    try {
      const data = await fetchWithAdminCache(
        "catalogResources",
        async () => {
          let res;
          try {
            res = await fetch("http://localhost:5000/api/resources");
          } catch {
            res = await fetch("/api/resources");
          }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const result = await res.json();
          if (result.success && Array.isArray(result.data)) {
            return result.data;
          }
          throw new Error(result.error || "Failed to load learning resources");
        },
        { force: force || Boolean(entry && !entry.isFresh) }
      );
      setResources(data);
      setIsResourceBackendOff(false);
      return data;
    } catch {
      if (!entry) {
        setIsResourceBackendOff(true);
        setResources([]);
      }
    } finally {
      setIsLoadingResources(false);
    }
  }, []);

  // ── Fetch equipment data from backend (with centralized TTL cache) ──
  const fetchEquipments = useCallback(async (force = false) => {
    const entry = getAdminCacheEntry("catalogEquipments");
    if (!force && entry?.isFresh) {
      return entry.value;
    }

    try {
      const processed = await fetchWithAdminCache(
        "catalogEquipments",
        async () => {
          let res;
          try {
            res = await fetch("http://localhost:5000/api/equipments");
          } catch {
            res = await fetch("/api/equipments");
          }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            return processEquipmentData(json.data);
          }
          throw new Error(json.error || "Unexpected response");
        },
        { force: force || Boolean(entry && !entry.isFresh) }
      );
      setEquipments(processed);
      setIsEquipmentBackendOff(false);
      return processed;
    } catch {
      if (!entry) {
        setIsEquipmentBackendOff(true);
        setEquipments([]);
      }
    } finally {
      setIsEquipmentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAdminCacheEntry("catalogResources")?.isFresh) {
      fetchResources();
    }
  }, [fetchResources]);

  useEffect(() => {
    if (!getAdminCacheEntry("catalogEquipments")?.isFresh) {
      fetchEquipments();
    }
  }, [fetchEquipments]);

  // ── Dynamic Filter Options for Resources ──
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

  // ── 1. Filter -> 2. Sort Execution Order (Strictly before pagination) ──
  const processedResources = useMemo(() => {
    if (!Array.isArray(resources)) return [];

    // Step 1: Filter
    const filtered = resources.filter((item) => {
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.authors && item.authors.toLowerCase().includes(query)) ||
        (item.author && item.author.toLowerCase().includes(query)) ||
        (item.resource_code &&
          item.resource_code.toLowerCase().includes(query)) ||
        (item.id && String(item.id).toLowerCase().includes(query)) ||
        (item.course && item.course.toLowerCase().includes(query)) ||
        (item.category && item.category.toLowerCase().includes(query));

      const matchesCourse =
        selectedCourse === "All Courses" ||
        !selectedCourse ||
        (item.course &&
          item.course.trim().toLowerCase() ===
            selectedCourse.trim().toLowerCase());

      const matchesYear =
        selectedYear === "All Years" ||
        !selectedYear ||
        String(item.year).trim() === String(selectedYear).trim();

      const isCategoryMatch =
        selectedCategory === "All Categories" ||
        !selectedCategory ||
        (item.category &&
          item.category.trim().toLowerCase() ===
            selectedCategory.trim().toLowerCase()) ||
        matchesCategory(item.category, selectedCategory);

      return matchesSearch && matchesCourse && matchesYear && isCategoryMatch;
    });

    // Step 2: Sort the FULL filtered array
    return filtered.sort((a, b) => {
      if (activeSortType === "title" || (titleSort && !yearSort)) {
        const cleanTitle = (str) =>
          (str || "").replace(/^[^a-zA-Z0-9]+/, "").trim() || (str || "").trim();
        const titleA = cleanTitle(a.title);
        const titleB = cleanTitle(b.title);

        if (titleSort === "Z to A") {
          const diff = titleB.localeCompare(titleA, undefined, {
            sensitivity: "base",
          });
          if (diff !== 0) return diff;
        } else {
          const diff = titleA.localeCompare(titleB, undefined, {
            sensitivity: "base",
          });
          if (diff !== 0) return diff;
        }
        return (Number(b.year) || 0) - (Number(a.year) || 0);
      }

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
        return cleanTitle(a.title).localeCompare(
          cleanTitle(b.title),
          undefined,
          { sensitivity: "base" }
        );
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

  // ── 3. Paginate strictly AFTER sorting ──
  const totalRecords = processedResources.length;
  const totalPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  const paginatedResources = useMemo(() => {
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return processedResources.slice(startIndex, startIndex + itemsPerPage);
  }, [processedResources, currentPage, itemsPerPage, totalPages]);

  // Reset currentPage to 1 whenever any filter, sort, or search changes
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

  // ── Dynamic Equipment Categories ──
  const availableEquipmentCategories = useMemo(() => {
    const normalizeCat = (str) =>
      String(str || "").trim().toLowerCase().replace(/\s+/g, "").replace(/cables/g, "cable");
    const base = ["Audio/Visual", "Furniture", "Cables & Power"];
    const seen = new Set(base.map(normalizeCat));
    const extras = [];

    equipments.forEach((item) => {
      const cat = String(item?.category || "").trim();
      if (!cat) return;
      const norm = normalizeCat(cat);
      if (!seen.has(norm)) {
        seen.add(norm);
        extras.push(cat);
      }
    });

    return ["All Categories", ...base, ...extras.sort((a, b) => a.localeCompare(b))];
  }, [equipments]);

  // ── Equipments Filter & Sort Logic ──
  const filteredEquipments = useMemo(() => {
    const filtered = equipments.filter((item) => {
      // Category tag filter
      if (selectedEquipmentCategory !== "All Categories" && selectedEquipmentCategory !== "All") {
        const itemCat = (item.category || "").trim().toLowerCase();
        const filterCat = selectedEquipmentCategory.trim().toLowerCase();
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
      if (equipmentSearchQuery.trim() !== "") {
        const query = equipmentSearchQuery.toLowerCase();
        const name = (item.equipment_name || item.name || "").toLowerCase();
        const matchName = name.includes(query);
        const matchCategory = (item.category || "").toLowerCase().includes(query);
        const matchDesc = (item.description || "").toLowerCase().includes(query);
        const matchModels = (item.models || []).some(
          (m) =>
            (m.model_code || m.modelCode || "").toLowerCase().includes(query) ||
            (m.model_name || m.name || "").toLowerCase().includes(query) ||
            (m.specification || "").toLowerCase().includes(query)
        );

        if (!matchName && !matchCategory && !matchDesc && !matchModels) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const nameA = (a.equipment_name || a.name || "").trim();
      const nameB = (b.equipment_name || b.name || "").trim();

      if (equipmentSortType === "stock") {
        const stockA = Number(a.totalQuantity ?? 0);
        const stockB = Number(b.totalQuantity ?? 0);
        const diff = equipmentStockSort === "Stock: Lowest" ? stockA - stockB : stockB - stockA;
        if (diff !== 0) return diff;
      }

      const alphaDiff = nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
      return equipmentSortType === "name" && equipmentNameSort === "Z to A"
        ? -alphaDiff
        : alphaDiff;
    });
  }, [
    equipments,
    equipmentSearchQuery,
    selectedEquipmentCategory,
    equipmentSortType,
    equipmentNameSort,
    equipmentStockSort,
  ]);

  const isEquipmentFilterModified =
    equipmentSearchQuery.trim() !== "" ||
    selectedEquipmentCategory !== "All Categories" ||
    equipmentSortType !== "name" ||
    equipmentNameSort !== "A to Z" ||
    equipmentStockSort !== "Stock: Highest";

  const handleResetEquipmentFilters = () => {
    setEquipmentSearchQuery("");
    setSelectedEquipmentCategory("All Categories");
    setEquipmentNameSort("A to Z");
    setEquipmentStockSort("Stock: Highest");
    setEquipmentSortType("name");
  };

  // ── Modals & Action Handlers (Database Mutations with live refresh) ──
  const handleOpenEditModal = (item) => {
    setEditingResource(item);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditingResource(null);
    setIsEditModalOpen(false);
  };

  const handleOpenEditEquipmentModal = (item) => {
    setEditingEquipment(item);
    setIsEditEquipmentModalOpen(true);
  };

  const handleCloseEditEquipmentModal = () => {
    setEditingEquipment(null);
    setIsEditEquipmentModalOpen(false);
  };

  // ── Resource CRUD Handlers ──
  const handleAddResource = async (formData) => {
    const headers = { "Content-Type": "application/json" };
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch("http://localhost:5000/api/resources", {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });
    } catch {
      res = await fetch("/api/resources", {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to add learning resource.");
    }

    invalidateAdminCache("catalogResources");
    await fetchResources(true);
    notifySuccess(`Resource "${json.data?.title || formData.title}" added successfully.`);
  };

  const handleUpdateResource = async (formData) => {
    const id = formData.id || formData.resource_id;
    const headers = { "Content-Type": "application/json" };
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`http://localhost:5000/api/resources/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(formData),
      });
    } catch {
      res = await fetch(`/api/resources/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(formData),
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to update learning resource.");
    }

    invalidateAdminCache("catalogResources");
    await fetchResources(true);
    notifySuccess(`Resource "${json.data?.title || formData.title}" updated successfully.`);
  };

  const handleDeleteResource = async (id) => {
    const headers = {};
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`http://localhost:5000/api/resources/${id}`, {
        method: "DELETE",
        headers,
      });
    } catch {
      res = await fetch(`/api/resources/${id}`, {
        method: "DELETE",
        headers,
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to delete learning resource.");
    }

    invalidateAdminCache("catalogResources");
    await fetchResources(true);
    notifySuccess("Learning resource removed successfully.");
  };

  const handleToggleResourceAvailability = async (resource) => {
    try {
      const id = resource.resource_id || resource.id;
      const newStatus = !(resource.is_available ?? resource.isAvailable ?? true);
      const headers = { "Content-Type": "application/json" };
      const token = localStorage.getItem("erams_access_token");
      if (token) headers.Authorization = `Bearer ${token}`;

      let res;
      try {
        res = await fetch(`http://localhost:5000/api/resources/${id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ is_available: newStatus }),
        });
      } catch {
        res = await fetch(`/api/resources/${id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ is_available: newStatus }),
        });
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to update resource availability.");
      }

      invalidateAdminCache("catalogResources");
      await fetchResources(true);
      notifySuccess(`Resource marked as ${newStatus ? "Available" : "Unavailable"}.`);
    } catch (err) {
      notifyError(err.message || "Failed to toggle resource availability.");
    }
  };

  // ── Equipment CRUD Handlers ──
  const handleAddEquipment = async (formData) => {
    const headers = { "Content-Type": "application/json" };
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch("http://localhost:5000/api/equipments", {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });
    } catch {
      res = await fetch("/api/equipments", {
        method: "POST",
        headers,
        body: JSON.stringify(formData),
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to add equipment.");
    }

    invalidateAdminCache("catalogEquipments");
    await fetchEquipments(true);
    notifySuccess(`Equipment "${formData.name}" added successfully.`);
  };

  const handleUpdateEquipment = async (formData) => {
    const headers = { "Content-Type": "application/json" };
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch("http://localhost:5000/api/equipments/group", {
        method: "PUT",
        headers,
        body: JSON.stringify(formData),
      });
    } catch {
      res = await fetch("/api/equipments/group", {
        method: "PUT",
        headers,
        body: JSON.stringify(formData),
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to update equipment.");
    }

    invalidateAdminCache("catalogEquipments");
    await fetchEquipments(true);
    notifySuccess(`Equipment "${formData.name}" updated successfully.`);
  };

  const handleDeleteEquipment = async (equipmentName) => {
    const headers = {};
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    const encodedName = encodeURIComponent(equipmentName);
    let res;
    try {
      res = await fetch(
        `http://localhost:5000/api/equipments/group/${encodedName}`,
        {
          method: "DELETE",
          headers,
        }
      );
    } catch {
      res = await fetch(`/api/equipments/group/${encodedName}`, {
        method: "DELETE",
        headers,
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to delete equipment.");
    }

    invalidateAdminCache("catalogEquipments");
    await fetchEquipments(true);
    notifySuccess(`Equipment "${equipmentName}" removed successfully.`);
  };

  const handleDeleteModel = async (model) => {
    const modelId = model.equipment_id || model.id;
    const headers = {};
    const token = localStorage.getItem("erams_access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`http://localhost:5000/api/equipments/model/${modelId}`, {
        method: "DELETE",
        headers,
      });
    } catch {
      res = await fetch(`/api/equipments/model/${modelId}`, {
        method: "DELETE",
        headers,
      });
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to remove equipment model.");
    }

    invalidateAdminCache("catalogEquipments");
    await fetchEquipments(true);
    notifySuccess("Equipment model removed successfully.");
  };

  return (
    <div className="min-h-screen bg-[#f7f3f3] flex">
      {/* ── Left Sidebar ── */}
      <AdminSidebar />

      {/* ── Right Content Area ── */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {/* ══════════════════════════════════════════
            A. TOP HEADER CARD
        ══════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Left Section */}
          <div>
            <h1 className="text-2xl font-bold text-[#222222]">Edit Catalog</h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Manage learning resources, equipment categories, models, and
              inventory quantities.
            </p>
          </div>

          {/* Right Section — Top Switch Capsule */}
          <div className="bg-[#e8e4e4] p-1 rounded-full flex items-center gap-1 border border-[#d3d3d3]">
            {/* Resources Tab */}
            <button
              type="button"
              onClick={() => setActiveCatalogTab("resources")}
              className={
                activeCatalogTab === "resources"
                  ? "bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all"
                  : "text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
              }
              aria-label="View Resources Catalog"
            >
              <IconBook />
              <span>Resources</span>
              <span
                className={
                  activeCatalogTab === "resources"
                    ? "bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold"
                    : "bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold"
                }
              >
                {isResourceBackendOff ? 0 : resources.length}
              </span>
            </button>

            {/* Equipments Tab */}
            <button
              type="button"
              onClick={() => setActiveCatalogTab("equipment")}
              className={
                activeCatalogTab === "equipment"
                  ? "bg-[#550000] text-white font-semibold px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer transition-all"
                  : "text-[#666666] hover:text-[#222222] px-4 py-2 rounded-full text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
              }
              aria-label="View Equipment Catalog"
            >
              <IconTool />
              <span>Equipments</span>
              <span
                className={
                  activeCatalogTab === "equipment"
                    ? "bg-white/20 text-white rounded-full px-2 py-0.5 text-xs font-bold"
                    : "bg-[#d3d3d3] text-[#555555] rounded-full px-2 py-0.5 text-xs font-bold"
                }
              >
                {isEquipmentBackendOff ? 0 : equipments.length}
              </span>
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            B. TAB CONTENT
        ══════════════════════════════════════════ */}
        {activeCatalogTab === "equipment" ? (
          /* ══════════════════════════════════════════
              EQUIPMENTS TAB VIEW (4x4 Pod Grid)
          ══════════════════════════════════════════ */
          <>
            {/* 1. Equipments Filter, Divided Sort & Right-Aligned Reset + Search Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm mb-4">
              {/* Left Side: Category -> Divided Sort by */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Category Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666] min-w-0">
                  <label htmlFor="equipment-category-filter" className="font-medium whitespace-nowrap">
                    Category:
                  </label>
                  <select
                    id="equipment-category-filter"
                    value={selectedEquipmentCategory}
                    onChange={(e) => setSelectedEquipmentCategory(e.target.value)}
                    className={`min-w-0 w-40 sm:w-44 max-w-[52vw] truncate border rounded-full pl-3 pr-8 py-1.5 text-xs bg-white focus:outline-none focus:border-[#550000] cursor-pointer transition-colors appearance-none ${
                      selectedEquipmentCategory !== "All Categories"
                        ? "border-[#550000] text-[#550000] font-semibold"
                        : "border-[#d3d3d3] text-[#222222]"
                    }`}
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23555555' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 0.65rem center",
                    }}
                  >
                    {availableEquipmentCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Divided Sort by Group */}
                <div className="flex items-center gap-2 text-xs text-[#666666]">
                  <span className="font-medium whitespace-nowrap">Sort by:</span>

                  <select
                    id="equipment-name-sort"
                    aria-label="Sort equipment by name"
                    value={equipmentNameSort}
                    onChange={(e) => {
                      setEquipmentNameSort(e.target.value);
                      setEquipmentSortType("name");
                    }}
                    className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none transition-colors ${
                      equipmentSortType === "name"
                        ? "border-[#550000] text-[#550000] font-semibold"
                        : "border-[#d3d3d3] text-[#222222]"
                    }`}
                  >
                    <option value="A to Z">A to Z</option>
                    <option value="Z to A">Z to A</option>
                  </select>

                  <span className="text-[#d3d3d3] font-light select-none">|</span>

                  <select
                    id="equipment-stock-sort"
                    aria-label="Sort equipment by stock"
                    value={equipmentStockSort}
                    onChange={(e) => {
                      setEquipmentStockSort(e.target.value);
                      setEquipmentSortType("stock");
                    }}
                    className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none transition-colors ${
                      equipmentSortType === "stock"
                        ? "border-[#550000] text-[#550000] font-semibold"
                        : "border-[#d3d3d3] text-[#222222]"
                    }`}
                  >
                    <option value="Stock: Highest">Stock: Highest</option>
                    <option value="Stock: Lowest">Stock: Lowest</option>
                  </select>
                </div>
              </div>

              {/* Right Side: Reset Filter directly BEFORE Search Bar */}
              <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleResetEquipmentFilters}
                  disabled={!isEquipmentFilterModified}
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all whitespace-nowrap ${
                    isEquipmentFilterModified
                      ? "bg-white border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white cursor-pointer shadow-2xs"
                      : "bg-[#f7f3f3] border-[#d3d3d3] text-[#999999] cursor-not-allowed opacity-70"
                  }`}
                  title="Reset all filters and search"
                >
                  Reset Filter
                </button>

                <div className="relative flex-1 sm:w-72 lg:w-64 xl:w-80">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <IconSearch />
                  </div>
                  <input
                    id="equipment-search-input"
                    type="text"
                    value={equipmentSearchQuery}
                    onChange={(e) => setEquipmentSearchQuery(e.target.value)}
                    placeholder="Search equipment by name, model, or description..."
                    aria-label="Search equipment catalog"
                    className="w-full border border-[#d3d3d3] rounded-full pl-9 pr-8 py-1.5 text-xs bg-white text-[#222222] placeholder-gray-400 focus:ring-1 focus:ring-[#550000] focus:border-[#550000] focus:outline-none transition-all shadow-2xs"
                  />
                  {equipmentSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setEquipmentSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-0.5"
                      aria-label="Clear search"
                    >
                      <IconClose />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Sub-bar: Results Count Indicator */}
            {!isEquipmentBackendOff && !isEquipmentLoading && (
              <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
                <span>
                  Showing{" "}
                  <strong className="text-[#222222]">
                    {filteredEquipments.length}
                  </strong>{" "}
                  of {equipments.length} equipment items
                  {selectedEquipmentCategory !== "All Categories" && (
                    <span className="ml-1 text-[#550000] font-semibold">
                      ({selectedEquipmentCategory})
                    </span>
                  )}
                </span>
                {isEquipmentFilterModified && (
                  <button
                    type="button"
                    onClick={handleResetEquipmentFilters}
                    className="font-semibold text-[#550000] hover:text-[#a12f2f] underline cursor-pointer"
                  >
                    Reset all filters
                  </button>
                )}
              </div>
            )}

            {/* 2. Offline Fallback State / Loading / 4x4 Pod Grid */}
            {isEquipmentBackendOff ? (
              <div className="flex justify-center items-center py-20">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                  <span>
                    ⚠️ Cannot retrieve equipment. Server connection offline.
                  </span>
                </div>
              </div>
            ) : isEquipmentLoading ? (
              <div className="col-span-full flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-[#550000] border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-[#666666] font-medium">
                    Loading equipment…
                  </span>
                </div>
              </div>
            ) : filteredEquipments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {filteredEquipments.map((item) => {
                  const PodIcon = resolveEquipmentIcon(
                    item.equipment_name || item.name,
                    item.category
                  );
                  const totalModels = item.models ? item.models.length : 0;
                  const totalUnits = item.totalQuantity ?? 0;
                  const modelLabel =
                    totalModels === 1 ? "Model" : "Models";
                  const unitLabel =
                    totalUnits === 1 ? "Unit" : "Units";

                  return (
                    <div
                      key={item.equipment_name || item.name}
                      id={`pod-${(item.equipment_name || item.name)
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                      className="bg-white border border-[#d3d3d3] rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-[#a12f2f] transition-all flex flex-col justify-between h-full group"
                    >
                      {/* Top Part: Icon, Title, and Model / Unit Counts */}
                      <div>
                        {/* Soft maroon icon container */}
                        <div className="bg-[#f7f3f3] text-[#550000] p-3 rounded-2xl inline-flex items-center justify-center w-12 h-12 mb-4 transition-colors group-hover:bg-[#550000]/10">
                          <PodIcon className="w-6 h-6" />
                        </div>

                        {/* Equipment Name */}
                        <h2 className="text-xl font-bold text-[#111111] mb-3 group-hover:text-[#550000] transition-colors">
                          {item.equipment_name || item.name}
                        </h2>

                        {/* Model capsule badge and Total Unit count row */}
                        <div className="flex items-center justify-between gap-2 mb-6">
                          <span className="px-3.5 py-1 bg-white border border-[#d3d3d3] rounded-full text-xs font-semibold text-[#222222] shadow-2xs">
                            {totalModels} {modelLabel}
                          </span>

                          <span className="text-xs font-medium text-[#444444]">
                            Total: {totalUnits} {unitLabel}
                          </span>
                        </div>
                      </div>

                      {/* Action Button: Capsule outline "Edit Details" */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditEquipmentModal(item)}
                        className="w-full py-2.5 px-4 rounded-full border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                        <span>Edit Details</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#d3d3d3] p-12 text-center shadow-sm mb-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-[#f7f3f3] text-[#550000] rounded-full flex items-center justify-center">
                  <IconBox className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#222222]">
                  No equipment items match the current search criteria.
                </h3>
                <p className="text-xs text-[#666666] mt-1 max-w-sm mx-auto">
                  Try adjusting your search terms or clearing active filters to
                  display items.
                </p>
                <button
                  type="button"
                  onClick={handleResetEquipmentFilters}
                  className="mt-4 border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </>
        ) : (
          /* ══════════════════════════════════════════
              RESOURCES TAB VIEW (Table, Divided Sort, & Pagination)
          ══════════════════════════════════════════ */
          <>
            {/* Filter & Sort Bar (Compact Horizontal Alignment with Divided Sort By) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white rounded-2xl border border-[#d3d3d3] p-3.5 sm:p-4 shadow-sm mb-4">
              {/* Filter Dropdowns Sequence: Course -> Year -> Category -> Sort by */}
              <div className="flex flex-wrap items-center gap-3">
                {/* 1. Course Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                  <label htmlFor="course-filter" className="font-medium">
                    Course:
                  </label>
                  <select
                    id="course-filter"
                    value={selectedCourse}
                    onChange={(e) => {
                      setSelectedCourse(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Courses">All Courses</option>
                    {availableCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Publication Year Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                  <label htmlFor="year-filter" className="font-medium">
                    Year:
                  </label>
                  <select
                    id="year-filter"
                    value={selectedYear}
                    onChange={(e) => {
                      setSelectedYear(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer"
                  >
                    <option value="All Years">All Years</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Category Filter */}
                <div className="flex items-center gap-1.5 text-xs text-[#666666] min-w-0">
                  <label htmlFor="category-filter" className="font-medium">
                    Category:
                  </label>
                  <select
                    id="category-filter"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-44 lg:w-52 xl:w-60 max-w-[52vw] min-w-0 truncate border border-[#d3d3d3] rounded-full pl-3 pr-8 py-1.5 text-xs bg-white text-[#222222] focus:outline-none focus:border-[#550000] cursor-pointer appearance-none"
                    style={{
                      backgroundImage:
                        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23555555' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 0.65rem center",
                    }}
                  >
                    <option value="All Categories">All Categories</option>
                    {RESOURCE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.full}>
                        {cat.full}
                      </option>
                    ))}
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
                      setActiveSortType("title");
                      setCurrentPage(1);
                    }}
                    className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none ${
                      activeSortType === "title"
                        ? "border-[#550000] text-[#550000] font-semibold"
                        : "border-[#d3d3d3] text-[#222222]"
                    }`}
                  >
                    <option value="A to Z">A to Z</option>
                    <option value="Z to A">Z to A</option>
                  </select>

                  {/* Divider */}
                  <span className="text-[#d3d3d3] font-light select-none">|</span>

                  {/* Year Sort */}
                  <select
                    id="year-sort"
                    value={yearSort}
                    onChange={(e) => {
                      setYearSort(e.target.value);
                      setActiveSortType("year");
                      setCurrentPage(1);
                    }}
                    className={`border rounded-full px-3 py-1.5 text-xs bg-white cursor-pointer focus:outline-none ${
                      activeSortType === "year"
                        ? "border-[#550000] text-[#550000] font-semibold"
                        : "border-[#d3d3d3] text-[#222222]"
                    }`}
                  >
                    <option value="Newest">Newest</option>
                    <option value="Oldest">Oldest</option>
                  </select>
                </div>
              </div>

              {/* 5. Search Bar */}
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
              <div className="flex items-center justify-between text-xs text-[#666666] px-1 mb-4">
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

            {/* Offline Fallback State (Strict Condition: Completely hides table headers, empty state, and pagination) */}
            {isResourceBackendOff ? (
              <div className="flex justify-center items-center py-20">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm font-semibold shadow-xs">
                  <span>
                    ⚠️ Cannot retrieve learning resources. Server connection
                    offline.
                  </span>
                </div>
              </div>
            ) : isLoadingResources ? (
              <div className="flex justify-center items-center py-20">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-[#550000] border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-[#666666] font-medium">
                    Loading learning resources…
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden mb-12">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-[#550000] text-white uppercase text-xs font-bold tracking-wider">
                        <th className="py-3.5 px-4 text-left font-bold w-28">
                          CODE
                        </th>
                        <th className="py-3.5 px-4 text-left font-bold">
                          TITLE &amp; AUTHOR
                        </th>
                        <th className="py-3.5 px-4 text-center font-bold w-24">
                          YEAR
                        </th>
                        <th className="py-3.5 px-4 text-center font-bold w-24">
                          COURSE
                        </th>
                        <th className="py-3.5 px-3 text-center font-bold w-36">
                          CATEGORY
                        </th>
                        <th className="py-3.5 px-4 text-center font-bold w-36">
                          ACTION
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedResources.length > 0 ? (
                        paginatedResources.map((item) => (
                          <ResourceTableRow
                            key={
                              item.resource_id || item.id || item.resource_code
                            }
                            item={item}
                            onEdit={handleOpenEditModal}
                            onToggleAvailability={
                              handleToggleResourceAvailability
                            }
                          />
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-12 px-4 text-center">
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
                          setCurrentPage((prev) =>
                            Math.min(prev, newTotalPages)
                          );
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
                          )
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
          </>
        )}

        {/* ══════════════════════════════════════════
            C. FLOATING "+ ADD ITEMS" BUTTON
        ══════════════════════════════════════════ */}
        <button
          type="button"
          onClick={() => {
            if (activeCatalogTab === "equipment") {
              setIsAddEquipmentModalOpen(true);
            } else {
              setIsAddModalOpen(true);
            }
          }}
          className="fixed bottom-8 right-8 z-40 bg-[#550000] hover:bg-[#3a0000] text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
          aria-label={
            activeCatalogTab === "equipment"
              ? "Add new equipment category"
              : "Add new learning resource"
          }
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>
            {activeCatalogTab === "equipment" ? "Add Equipment" : "Add Resource"}
          </span>
        </button>

        {/* ══════════════════════════════════════════
            D. RESOURCE MODALS
        ══════════════════════════════════════════ */}
        <EditResourceModal
          isOpen={isEditModalOpen}
          resource={editingResource}
          onClose={handleCloseEditModal}
          onSave={handleUpdateResource}
          onDelete={handleDeleteResource}
        />

        <AddResourceModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddResource}
        />

        {/* ══════════════════════════════════════════
            E. EQUIPMENT MODALS
        ══════════════════════════════════════════ */}
        <EditEquipmentModal
          isOpen={isEditEquipmentModalOpen}
          equipment={editingEquipment}
          onClose={handleCloseEditEquipmentModal}
          onSave={handleUpdateEquipment}
          onDelete={handleDeleteEquipment}
          onDeleteModel={handleDeleteModel}
        />

        <AddEquipmentModal
          isOpen={isAddEquipmentModalOpen}
          onClose={() => setIsAddEquipmentModalOpen(false)}
          onAdd={handleAddEquipment}
        />
      </main>
    </div>
  );
}
