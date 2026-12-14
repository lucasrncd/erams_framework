import { SESSION_EXPIRED_MESSAGE } from '../../services/api.js';
import {
  RESOURCE_CATEGORIES,
  getCategory,
  matchesCategory,
} from '../../constants/categories.js';

const STATUS_DISPLAY_ORDER = [
  'Pending',
  'Approved',
  'Ready-To-Claim',
  'Claimed',
  'Borrowed',
  'Return Pending',
  'Returned',
  'Rejected',
  'Cancelled',
];

const DEFAULT_STATUS_KEYS = [
  'Pending',
  'Ready-To-Claim',
  'Borrowed',
  'Return Pending',
  'Returned',
  'Cancelled',
];

export function isReturnPendingStatus(status) {
  return String(status || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ') === 'return pending';
}

export function isPendingRequestStatus(requestOrStatus) {
  const status = typeof requestOrStatus === 'string'
    ? requestOrStatus
    : requestOrStatus?.progress || requestOrStatus?.status;
  return String(status || '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ') === 'pending';
}

export function getReturnGracePeriodStatus({
  returnRequestedAt,
  scheduledReturnAt,
  isLate,
  lateMinutes,
} = {}) {
  const parsedLateMinutes = Number(lateMinutes);
  if (typeof isLate === 'boolean') {
    if (!isLate) return { status: 'within-grace', lateMinutes: 0 };
    if (lateMinutes !== null && lateMinutes !== undefined && Number.isFinite(parsedLateMinutes)) {
      return { status: 'late', lateMinutes: Math.max(0, parsedLateMinutes) };
    }
  } else if (lateMinutes !== null && lateMinutes !== undefined && Number.isFinite(parsedLateMinutes)) {
    return parsedLateMinutes > 0
      ? { status: 'late', lateMinutes: parsedLateMinutes }
      : { status: 'within-grace', lateMinutes: 0 };
  }

  const parseZonedTimestamp = (value) => {
    if (typeof value !== 'string' || !/(Z|[+-]\d{2}:?\d{2})$/i.test(value.trim())) {
      return null;
    }
    const timestamp = new Date(value.trim()).getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  };
  const requestedAt = parseZonedTimestamp(returnRequestedAt);
  const scheduledAt = parseZonedTimestamp(scheduledReturnAt);
  if (requestedAt === null || scheduledAt === null) {
    return { status: 'unknown', lateMinutes: null };
  }

  const lateMs = requestedAt - scheduledAt;
  const gracePeriodMs = 30 * 60 * 1000;
  if (lateMs <= gracePeriodMs) {
    return { status: 'within-grace', lateMinutes: 0 };
  }

  return {
    status: 'late',
    lateMinutes: Math.ceil((lateMs - gracePeriodMs) / 60000),
  };
}

/**
 * Formats a numeric or string request ID into REQ-0001 ticket format.
 */
export function formatTicketId(row) {
  const raw = row?.reqform_id ?? row?.id;
  if (raw === null || raw === undefined || raw === '') return '—';
  const str = String(raw).trim();
  if (str.toUpperCase().startsWith('REQ-')) return str.toUpperCase();
  const num = Number(str);
  if (Number.isFinite(num) && num > 0) {
    return `REQ-${String(num).padStart(4, '0')}`;
  }
  return `#${str}`;
}

/**
 * Extracts FirstName + LastName from profile data, falling back to fullName.
 */
export function getRequestorShortName(row) {
  const first = String(row?.profile?.first_name || '').trim();
  const last = String(row?.profile?.last_name || '').trim();
  const combined = [first, last].filter(Boolean).join(' ');
  if (combined) return combined;
  return String(row?.fullName || '').trim() || 'Unknown Requestor';
}

/**
 * Extracts complete name (First + Middle + Last + Ext) for modal inspection.
 */
export function getRequestorFullName(row) {
  const p = row?.profile;
  if (p) {
    const parts = [p.first_name, p.middle_name, p.last_name, p.ext_name]
      .map((v) => String(v || '').trim())
      .filter(Boolean);
    if (parts.length > 0) return parts.join(' ');
  }
  return String(row?.fullName || '').trim() || 'Unknown Requestor';
}

/**
 * Returns muted secondary line (ID number and section/department) for table display.
 */
export function getRequestorSubline(row) {
  const idNo = row?.idNo || row?.employeeNo || row?.profile?.id_number || '';
  const group = row?.section || row?.profile?.department || '';
  return [idNo, group].map((v) => String(v || '').trim()).filter(Boolean).join(' · ');
}

/**
 * Produces primary and secondary item summary lines for Resource or Equipment rows.
 */
export function getRequestItemSummary(row, fallbackType = 'resource') {
  const type = (row?.type || fallbackType || 'resource').toLowerCase();

  if (type === 'equipment') {
    const items = Array.isArray(row?.equipmentItems) ? row.equipmentItems : [];
    if (items.length > 0) {
      const primary = items
        .map((item) => {
          const name = item.equipment_name || 'Equipment';
          const qty = Number(item.quantity_requested || 1);
          return `${name} (x${qty})`;
        })
        .join(', ');
      const secondary = items
        .map((item) => [item.model_name, item.model_code].filter(Boolean).join(' · '))
        .filter(Boolean)
        .join(' | ');
      return { primary, secondary };
    }
    return {
      primary: row?.equipment || row?.item || '—',
      secondary: '',
    };
  }

  const resItems = Array.isArray(row?.resourceItems) ? row.resourceItems : [];
  if (resItems.length > 0) {
    const primary = resItems.map((r) => r.title).filter(Boolean).join(', ') || row?.item || '—';
    const secondary = resItems.map((r) => r.resource_code).filter(Boolean).join(', ');
    return { primary, secondary };
  }

  return {
    primary: row?.item || row?.title || '—',
    secondary: row?.resourceCode || '',
  };
}

/**
 * Builds ordered folder tabs with exact counts derived from the backend counts response.
 */
export function buildStatusFolderTabs(counts = {}, fallbackTotal = 0) {
  const statusKeys = Object.keys(counts || {}).filter((key) => key !== 'all');
  const keysToRender = statusKeys.length > 0 ? statusKeys : DEFAULT_STATUS_KEYS;

  const sortedKeys = [...keysToRender].sort((a, b) => {
    const idxA = STATUS_DISPLAY_ORDER.indexOf(a);
    const idxB = STATUS_DISPLAY_ORDER.indexOf(b);
    if (idxA === -1 && idxB === -1) return a.localeCompare(b);
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });

  const allCount =
    typeof counts?.all === 'number'
      ? counts.all
      : sortedKeys.reduce((sum, key) => sum + Number(counts?.[key] || 0), 0) || fallbackTotal;

  return [
    { value: 'All Request', label: 'All', count: allCount },
    ...sortedKeys.map((statusKey) => ({
      value: statusKey,
      label: statusKey,
      count: Number(counts?.[statusKey] || 0),
    })),
  ];
}

/**
 * Determines whether a fetch failure should display the Backend Offline Indicator.
 */
export function isBackendConnectionError(error) {
  if (!error) return true;
  if (error.message === SESSION_EXPIRED_MESSAGE) return false;
  if (error.status === 401 || error.status === 403) return false;
  return true;
}

/**
 * Standard 7-column skeleton configuration matching Resources, Equipments, and Archived tables.
 */
export const REQUEST_TABLE_SKELETON_COLUMNS = [
  { key: 'id', headerWidth: 'w-10', thClass: 'w-24', variant: 'code' },
  { key: 'requestor', headerWidth: 'w-28', thClass: 'w-[150px]', variant: 'twoLine' },
  { key: 'item', headerWidth: 'w-24', thClass: 'w-[200px]', variant: 'twoLine' },
  { key: 'start', headerWidth: 'w-24', thClass: 'w-32', variant: 'dateTime' },
  { key: 'end', headerWidth: 'w-20', thClass: 'w-32', variant: 'dateTime' },
  { key: 'status', headerWidth: 'w-16', align: 'center', thClass: 'w-28', variant: 'badge' },
  { key: 'action', headerWidth: 'w-16', align: 'center', thClass: 'w-40', variant: 'actions' },
];

export const DEFAULT_RESOURCE_REQUEST_FILTERS = {
  course: 'All Courses',
  year: 'All Years',
  category: 'All Categories',
  dateSort: 'Newest',
  alphaSort: 'A to Z',
  activeSortType: 'date',
  startDateSort: 'None',
};

export const DEFAULT_EQUIPMENT_REQUEST_FILTERS = {
  category: 'All Categories',
  dateSort: 'Newest',
  alphaSort: 'Requestor: A to Z',
  activeSortType: 'date',
  startDateSort: 'None',
};

export const RESOURCE_DATE_SORT_OPTIONS = ['Newest', 'Oldest'];
export const RESOURCE_ALPHA_SORT_OPTIONS = ['A to Z', 'Z to A'];

export const EQUIPMENT_DATE_SORT_OPTIONS = ['Newest', 'Oldest'];
export const EQUIPMENT_ALPHA_SORT_OPTIONS = ['Requestor: A to Z', 'Requestor: Z to A'];

export const START_DATE_SORT_OPTIONS = ['None', 'Soonest', 'Latest'];

export const REJECTION_REASON_OPTIONS = [
  'Item unavailable / out of stock for the requested schedule',
  'Schedule conflict with another approved reservation',
  'Incomplete or invalid request details',
  'Missing or unverified professor endorsement',
  'Item currently under maintenance / damaged',
  'Request exceeds borrowing policy or duration limit',
  'Others',
];

const COURSE_ALIASES = {
  bscs: ['bscs', 'computer science', 'bs computer science'],
  bsit: ['bsit', 'information technology', 'bs information technology'],
  bsis: ['bsis', 'information systems', 'bs information systems'],
};

export function unwrapApiArray(response) {
  const payload = response?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.requests)) return payload.requests;
  return [];
}

export function normalizeCourseCode(value) {
  const cleaned = String(value || '').trim().toLowerCase();
  if (!cleaned) return '';
  for (const [code, aliases] of Object.entries(COURSE_ALIASES)) {
    if (aliases.includes(cleaned)) return code.toUpperCase();
  }
  return String(value).trim();
}

export function matchesCourseFilter(candidateCourse, selectedCourse) {
  if (!selectedCourse || selectedCourse === 'All Courses') return true;
  if (!candidateCourse) return false;
  const normalizedCandidate = normalizeCourseCode(candidateCourse).toLowerCase();
  const normalizedFilter = normalizeCourseCode(selectedCourse).toLowerCase();
  return normalizedCandidate === normalizedFilter;
}

export function normalizeEquipmentCategory(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/cables/g, 'cable');
}

export function matchesEquipmentCategory(itemCategory, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All Categories') return true;
  if (!itemCategory) return false;
  return (
    String(itemCategory).trim().toLowerCase() === String(selectedCategory).trim().toLowerCase() ||
    normalizeEquipmentCategory(itemCategory) === normalizeEquipmentCategory(selectedCategory)
  );
}

export function buildResourceFilterOptions(rows = []) {
  const courseSet = new Set(['BSCS', 'BSIT', 'BSIS']);
  const yearSet = new Set(['2026', '2025', '2024', '2023', '2022', '2021']);
  const extraCategories = new Set();

  rows.forEach((row) => {
    const profileCourse = normalizeCourseCode(row?.profile?.course);
    if (profileCourse) courseSet.add(profileCourse);

    (row?.resourceItems || []).forEach((item) => {
      const itemCourse = normalizeCourseCode(item?.course);
      if (itemCourse) courseSet.add(itemCourse);
      if (item?.year) yearSet.add(String(item.year).trim());
      if (item?.category && !getCategory(item.category)) {
        extraCategories.add(String(item.category).trim());
      }
    });
  });

  const categories = [
    { value: 'All Categories', label: 'All Categories' },
    ...RESOURCE_CATEGORIES.map((cat) => ({ value: cat.short, label: cat.short })),
    ...Array.from(extraCategories)
      .sort((a, b) => a.localeCompare(b))
      .map((cat) => ({ value: cat, label: cat })),
  ];

  return {
    courses: ['All Courses', ...Array.from(courseSet)],
    years: ['All Years', ...Array.from(yearSet).sort((a, b) => Number(b) - Number(a))],
    categories,
  };
}

export function buildEquipmentCategoryOptions(rows = []) {
  const baseCategories = ['Audio/Visual', 'Furniture', 'Cables & Power'];
  const seenNormalized = new Set(baseCategories.map(normalizeEquipmentCategory));
  const extras = [];

  rows.forEach((row) => {
    (row?.equipmentItems || []).forEach((item) => {
      const raw = String(item?.category || '').trim();
      if (!raw) return;
      const norm = normalizeEquipmentCategory(raw);
      if (!seenNormalized.has(norm)) {
        seenNormalized.add(norm);
        extras.push(raw);
      }
    });
  });

  return ['All Categories', ...baseCategories, ...extras.sort((a, b) => a.localeCompare(b))];
}

function getTimestamp(value, fallback = 0) {
  if (!value) return fallback;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function filterAndSortRequests(rows = [], requestType = 'resource', filters = {}, searchQuery = '') {
  const query = String(searchQuery || '').trim().toLowerCase();
  const isEquipment = requestType === 'equipment';

  const filtered = rows.filter((row) => {
    if (query) {
      const ticketId = formatTicketId(row);
      const shortName = getRequestorShortName(row);
      const fullName = getRequestorFullName(row);
      const itemSummary = getRequestItemSummary(row, requestType);
      const linkedValues = isEquipment
        ? (row?.equipmentItems || []).flatMap((item) => [
            item.equipment_name,
            item.model_name,
            item.model_code,
            item.category,
          ])
        : (row?.resourceItems || []).flatMap((item) => [
            item.title,
            item.resource_code,
            item.authors,
            item.course,
            item.category,
          ]);

      const haystack = [
        row?.reqform_id,
        row?.id,
        ticketId,
        shortName,
        fullName,
        row?.email,
        row?.idNo,
        row?.employeeNo,
        row?.profile?.course,
        row?.purpose,
        row?.subject,
        row?.location,
        row?.endorsingProfessor,
        itemSummary.primary,
        itemSummary.secondary,
        ...linkedValues,
      ];

      const matchesSearch = haystack.some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(query)
      );
      if (!matchesSearch) return false;
    }

    if (isEquipment) {
      const selectedCategory = filters.category || 'All Categories';
      if (selectedCategory !== 'All Categories') {
        const items = row?.equipmentItems || [];
        if (!items.some((item) => matchesEquipmentCategory(item?.category, selectedCategory))) {
          return false;
        }
      }
      return true;
    }

    const selectedCourse = filters.course || 'All Courses';
    if (selectedCourse !== 'All Courses') {
      const resItems = row?.resourceItems || [];
      const matchResourceCourse = resItems.some((item) => matchesCourseFilter(item?.course, selectedCourse));
      const matchProfileCourse = matchesCourseFilter(row?.profile?.course, selectedCourse);
      if (!matchResourceCourse && !matchProfileCourse) return false;
    }

    const selectedYear = filters.year || 'All Years';
    if (selectedYear !== 'All Years') {
      const resItems = row?.resourceItems || [];
      if (!resItems.some((item) => String(item?.year || '').trim() === String(selectedYear).trim())) {
        return false;
      }
    }

    const selectedCategory = filters.category || 'All Categories';
    if (selectedCategory !== 'All Categories') {
      const resItems = row?.resourceItems || [];
      if (!resItems.some((item) => matchesCategory(item?.category, selectedCategory))) {
        return false;
      }
    }

    return true;
  });

  const startDateSort = filters.startDateSort || 'None';
  const activeSortType = filters.activeSortType || 'date';
  const dateSort = filters.dateSort || 'Newest';
  const alphaSort = filters.alphaSort || (isEquipment ? 'Requestor: A to Z' : 'A to Z');

  return [...filtered].sort((a, b) => {
    if (startDateSort === 'Soonest' || startDateSort === 'Latest') {
      const fallback = startDateSort === 'Soonest' ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER;
      const startA = getTimestamp(a.startOfUse || a.timeOfUse, fallback);
      const startB = getTimestamp(b.startOfUse || b.timeOfUse, fallback);
      if (startA !== startB) {
        return startDateSort === 'Soonest' ? startA - startB : startB - startA;
      }
    }

    if (activeSortType === 'alpha') {
      if (!isEquipment) {
        const titleA = getRequestItemSummary(a, 'resource').primary;
        const titleB = getRequestItemSummary(b, 'resource').primary;
        const diff = titleA.localeCompare(titleB, undefined, { sensitivity: 'base' });
        if (diff !== 0) return alphaSort === 'Z to A' ? -diff : diff;
      } else {
        const nameA = getRequestorFullName(a);
        const nameB = getRequestorFullName(b);
        const diff = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
        if (diff !== 0) return alphaSort === 'Requestor: Z to A' ? -diff : diff;
      }
    }

    if (activeSortType === 'date' && dateSort === 'Oldest') {
      const diff = getTimestamp(a.createdAt) - getTimestamp(b.createdAt);
      return diff !== 0 ? diff : Number(a.reqform_id || a.id || 0) - Number(b.reqform_id || b.id || 0);
    }

    const newestDiff = getTimestamp(b.createdAt) - getTimestamp(a.createdAt);
    return newestDiff !== 0 ? newestDiff : Number(b.reqform_id || b.id || 0) - Number(a.reqform_id || a.id || 0);
  });
}

export function getDefaultRequestFilters(requestType = 'resource') {
  return requestType === 'equipment'
    ? { ...DEFAULT_EQUIPMENT_REQUEST_FILTERS }
    : { ...DEFAULT_RESOURCE_REQUEST_FILTERS };
}

export function hasModifiedRequestFilters(requestType = 'resource', filters = {}, searchQuery = '') {
  const defaults = getDefaultRequestFilters(requestType);
  if (String(searchQuery || '').trim() !== '') return true;
  const sortModified =
    (filters.dateSort || defaults.dateSort) !== defaults.dateSort ||
    (filters.alphaSort || defaults.alphaSort) !== defaults.alphaSort ||
    (filters.activeSortType || defaults.activeSortType) !== defaults.activeSortType ||
    (filters.startDateSort || defaults.startDateSort) !== defaults.startDateSort;

  if (requestType === 'equipment') {
    return (filters.category || defaults.category) !== defaults.category || sortModified;
  }
  return (
    (filters.course || defaults.course) !== defaults.course ||
    (filters.year || defaults.year) !== defaults.year ||
    (filters.category || defaults.category) !== defaults.category ||
    sortModified
  );
}

export function buildRequestFilterControls({
  requestType = 'resource',
  rows = [],
  filters = {},
  onFilterChange,
  onPatchFilters,
  idPrefix = 'requests',
  includeStartDate = true,
}) {
  const patchFilters = (patch) => {
    if (onPatchFilters) {
      onPatchFilters(patch);
    } else if (onFilterChange) {
      Object.entries(patch).forEach(([key, val]) => onFilterChange(key, val));
    }
  };

  const startDateSort = filters.startDateSort || 'None';
  const activeSortType = filters.activeSortType || 'date';
  const isStartDateActive = startDateSort !== 'None';

  const startDateControl = includeStartDate
    ? [
        {
          id: `${idPrefix}-start-date-sort`,
          label: 'Start Date',
          value: startDateSort,
          options: START_DATE_SORT_OPTIONS,
          isActive: isStartDateActive,
          onChange: (value) =>
            patchFilters({
              startDateSort: value,
              activeSortType: value === 'None' ? 'date' : 'startDate',
            }),
        },
      ]
    : [];

  if (requestType === 'equipment') {
    const categories = buildEquipmentCategoryOptions(rows);
    const activeCategory = filters.category || 'All Categories';
    const dateSort = filters.dateSort || 'Newest';
    const alphaSort = filters.alphaSort || 'Requestor: A to Z';

    return {
      filters: [
        {
          id: `${idPrefix}-equipment-category-filter`,
          label: 'Category',
          value: activeCategory,
          options: categories,
          isActive: activeCategory !== 'All Categories',
          onChange: (value) => patchFilters({ category: value }),
        },
      ],
      dividedSort: {
        primary: {
          id: `${idPrefix}-date-sort`,
          ariaLabel: 'Sort equipment requests by date',
          value: dateSort,
          options: EQUIPMENT_DATE_SORT_OPTIONS,
          isActive: !isStartDateActive && activeSortType === 'date',
          onChange: (value) =>
            patchFilters({
              dateSort: value,
              activeSortType: 'date',
              startDateSort: 'None',
            }),
        },
        secondary: {
          id: `${idPrefix}-alpha-sort`,
          ariaLabel: 'Sort equipment requests by requestor name',
          value: alphaSort,
          options: EQUIPMENT_ALPHA_SORT_OPTIONS,
          isActive: !isStartDateActive && activeSortType === 'alpha',
          onChange: (value) =>
            patchFilters({
              alphaSort: value,
              activeSortType: 'alpha',
              startDateSort: 'None',
            }),
        },
      },
      afterSortFilters: startDateControl,
    };
  }

  const { courses, years, categories } = buildResourceFilterOptions(rows);
  const activeCourse = filters.course || 'All Courses';
  const activeYear = filters.year || 'All Years';
  const activeCategory = filters.category || 'All Categories';
  const dateSort = filters.dateSort || 'Newest';
  const alphaSort = filters.alphaSort || 'A to Z';

  return {
    filters: [
      {
        id: `${idPrefix}-course-filter`,
        label: 'Course',
        value: activeCourse,
        options: courses,
        isActive: activeCourse !== 'All Courses',
        onChange: (value) => patchFilters({ course: value }),
      },
      {
        id: `${idPrefix}-year-filter`,
        label: 'Year',
        value: activeYear,
        options: years,
        isActive: activeYear !== 'All Years',
        onChange: (value) => patchFilters({ year: value }),
      },
      {
        id: `${idPrefix}-category-filter`,
        label: 'Category',
        value: activeCategory,
        options: categories,
        maxWidthClass: 'w-44 max-w-[45vw] truncate',
        isActive: activeCategory !== 'All Categories',
        onChange: (value) => patchFilters({ category: value }),
      },
    ],
    dividedSort: {
      primary: {
        id: `${idPrefix}-date-sort`,
        ariaLabel: 'Sort resource requests by date',
        value: dateSort,
        options: RESOURCE_DATE_SORT_OPTIONS,
        isActive: !isStartDateActive && activeSortType === 'date',
        onChange: (value) =>
          patchFilters({
            dateSort: value,
            activeSortType: 'date',
            startDateSort: 'None',
          }),
      },
      secondary: {
        id: `${idPrefix}-alpha-sort`,
        ariaLabel: 'Sort resource requests by title',
        value: alphaSort,
        options: RESOURCE_ALPHA_SORT_OPTIONS,
        isActive: !isStartDateActive && activeSortType === 'alpha',
        onChange: (value) =>
          patchFilters({
            alphaSort: value,
            activeSortType: 'alpha',
            startDateSort: 'None',
          }),
      },
    },
    afterSortFilters: startDateControl,
  };
}
