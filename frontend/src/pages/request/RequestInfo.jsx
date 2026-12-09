import React, { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";
import DateTimePickerModal from "../../components/DateTimePickerModal";
import { getStoredUser, fetchLatestUserProfile } from "../../utils/authSession";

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

function IconAlert({ className = "w-4 h-4" }) {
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
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconChevronDown({ className = "w-4 h-4" }) {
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
      <polyline points="6 9 12 15 18 9" />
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

function IconX({ className = "w-4 h-4" }) {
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
   FACULTY DIRECTORY & SEARCHABLE COMBOBOX
   ══════════════════════════════════════════════════════════════ */

const FACULTY_DIRECTORY = [
  {
    course: "Computer Science",
    professors: [
      "Edward Cruz",
      "Ariel Tomagan",
      "Dolores Montesines",
      "Francis Dela Cruz",
      "Fernando Renegado",
      "Jonathan Caballero",
      "Jasmin Niguidula",
      "Jan Eilbert Lee",
    ],
  },
  {
    course: "Information System",
    professors: [
      "Peragrino Amador, Jr.",
      "Jerico Pastoril",
      "Priscilla Bator",
      "Maria Carmela Francisco",
    ],
  },
  {
    course: "Information Technology",
    professors: [
      "May Garcia",
      "Sareno Julius",
      "Darwin Vargas",
      "Mary Joy Vinas",
      "Ellani Visconde",
      "Wellanie Percil",
      "Mhona Liza Paragas",
    ],
  },
  {
    course: "Part-Timer",
    professors: [
      "Michael Nerisma",
      "Vic Estember",
      "Austria Ronn Kevin",
      "Ongco Giralyn",
    ],
  },
];

const ALL_PROFESSORS = FACULTY_DIRECTORY.flatMap((group) => group.professors);

/**
 * Searchable Combobox for Endorsing Professor selection.
 * Enforces strict selection from FACULTY_DIRECTORY with real-time filtering,
 * visual category dividers, and accessible outside-click / keyboard handling.
 */
function ProfessorCombobox({ id = "equip-professor", value = "", onChange, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Sync internal input text when value prop changes
  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  // Filter directory based on typed search query (case-insensitive substring match)
  const filteredDirectory = useMemo(() => {
    const query = inputValue.trim().toLowerCase();

    // When the input exactly matches the selected professor, show the full directory so the user can browse
    const isBrowsingWithSelected = Boolean(value && inputValue === value);

    if (!query || isBrowsingWithSelected) {
      return FACULTY_DIRECTORY;
    }

    return FACULTY_DIRECTORY.map((group) => {
      const matchingProfs = group.professors.filter((prof) =>
        prof.toLowerCase().includes(query)
      );
      return {
        ...group,
        professors: matchingProfs,
      };
    }).filter((group) => group.professors.length > 0);
  }, [inputValue, value]);

  // Flat list of currently visible professors for arrow-key navigation
  const visibleProfessors = useMemo(() => {
    return filteredDirectory.flatMap((group) => group.professors);
  }, [filteredDirectory]);

  // Outside click & strict selection enforcement
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        if (isOpen) {
          // Check if typed text strictly matches a recognized professor name (case-insensitive)
          const recognized = ALL_PROFESSORS.find(
            (p) => p.toLowerCase() === inputValue.trim().toLowerCase()
          );
          if (recognized) {
            onChange(recognized);
            setInputValue(recognized);
          } else {
            // Revert back to the previously selected valid professor (or reset to empty "")
            setInputValue(value || "");
          }
          setIsOpen(false);
          setHighlightedIndex(-1);
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, inputValue, value, onChange]);

  const handleSelect = (profName) => {
    onChange(profName);
    setInputValue(profName);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setInputValue("");
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleInputChange = (e) => {
    // Keep typed query internal; do NOT set raw input into form state
    setInputValue(e.target.value);
    setHighlightedIndex(-1);
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const handleFocus = () => {
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (visibleProfessors.length > 0) {
        setHighlightedIndex((prev) =>
          prev < visibleProfessors.length - 1 ? prev + 1 : 0
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (isOpen && visibleProfessors.length > 0) {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : visibleProfessors.length - 1
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen) {
        if (highlightedIndex >= 0 && highlightedIndex < visibleProfessors.length) {
          handleSelect(visibleProfessors[highlightedIndex]);
        } else {
          // Strictly check recognized professor
          const recognized = ALL_PROFESSORS.find(
            (p) => p.toLowerCase() === inputValue.trim().toLowerCase()
          );
          if (recognized) {
            handleSelect(recognized);
          } else {
            // Revert back
            setInputValue(value || "");
            setIsOpen(false);
          }
        }
      }
    } else if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        setInputValue(value || "");
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    } else if (e.key === "Tab") {
      if (isOpen) {
        const recognized = ALL_PROFESSORS.find(
          (p) => p.toLowerCase() === inputValue.trim().toLowerCase()
        );
        if (recognized) {
          onChange(recognized);
          setInputValue(recognized);
        } else {
          setInputValue(value || "");
        }
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Input container matching project inputs (location, subject, purpose) */}
      <div
        onClick={() => {
          if (!isOpen) {
            setIsOpen(true);
            inputRef.current?.focus();
          }
        }}
        className={`w-full px-3.5 py-2.5 bg-white border rounded-sm text-sm text-gray-800 focus-within:ring-2 focus-within:ring-[#550000] transition-colors flex items-center justify-between gap-2 cursor-text ${
          error ? "border-red-500 bg-red-50/20" : "border-[#d3d3d3]"
        }`}
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          autoComplete="off"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder="Select Professor"
          className="w-full bg-transparent border-0 outline-none p-0 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
        />

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0 text-gray-400">
          {Boolean(value || inputValue) && (
            <button
              type="button"
              onClick={handleClear}
              tabIndex={-1}
              aria-label="Clear professor selection"
              className="p-1 rounded-full text-gray-400 hover:text-[#550000] hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <IconX className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen((prev) => {
                const next = !prev;
                if (next) inputRef.current?.focus();
                return next;
              });
            }}
            tabIndex={-1}
            aria-label={isOpen ? "Close professor dropdown" : "Open professor dropdown"}
            className="p-0.5 text-gray-400 hover:text-[#550000] transition-colors cursor-pointer"
          >
            <IconChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#550000]" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown / Popover Panel */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Faculty Directory"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto bg-white border border-[#d3d3d3] rounded-xl shadow-xl p-2 space-y-2 animate-fade-in"
        >
          {filteredDirectory.length === 0 ? (
            <div className="py-6 px-4 text-center text-xs text-[#666666] flex flex-col items-center justify-center gap-1.5 select-none">
              <IconAlert className="w-4 h-4 text-gray-400" />
              <span>No matching professor found</span>
            </div>
          ) : (
            filteredDirectory.map((group) => (
              <div key={group.course} className="space-y-1">
                {/* Visual Sticky Divider / Header */}
                <div className="sticky top-0 z-10 text-xs font-bold text-[#550000] bg-[#f7f3f3] px-3 py-1.5 rounded-md mb-1 uppercase tracking-wider select-none shadow-2xs">
                  {group.course}
                </div>

                {/* Professor List */}
                <div role="group" aria-label={group.course} className="space-y-0.5">
                  {group.professors.map((prof) => {
                    const isSelected = value === prof;
                    const isHighlighted =
                      highlightedIndex >= 0 &&
                      visibleProfessors[highlightedIndex] === prof;

                    return (
                      <div
                        key={prof}
                        role="option"
                        aria-selected={isSelected}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelect(prof);
                        }}
                        className={`px-3.5 py-2 text-sm rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                          isSelected
                            ? "bg-[#550000] text-white font-semibold"
                            : isHighlighted
                            ? "bg-[#550000]/10 text-[#550000]"
                            : "text-[#222222] hover:bg-[#550000]/10 hover:text-[#550000]"
                        }`}
                      >
                        <span>{prof}</span>
                        {isSelected && (
                          <IconCheck className="w-3.5 h-3.5 text-white shrink-0 ml-2" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   DROPDOWN CONSTANTS
   ══════════════════════════════════════════════════════════════ */

const EQUIPMENT_PURPOSES = [
  "Lecture",
  "Workshop",
  "Event",
  "Seminar",
  "Training",
  "Laboratory",
  "Examination",
  "Meeting",
  "Others",
];

const RESOURCE_PURPOSES = [
  "Lecture",
  "Research",
  "Thesis / Capstone",
  "Study / Review",
  "Reference",
  "Assignment",
  "Project",
  "Presentation",
  "Others",
];

const COURSES = [
  "BS Computer Science",
  "BS Information Technology",
  "BS Information Systems",
];

const YEAR_LEVELS = ["1", "2", "3", "4"];

const BLOCKS = ["A", "B", "C", "D"];

/**
 * Normalizes course strings from profiles into canonical standard course names.
 * BSCS / Computer Science -> "BS Computer Science"
 * BSIT / Information Technology -> "BS Information Technology"
 * BSIS / Information Systems -> "BS Information Systems"
 */
function normalizeCourse(rawCourse) {
  if (!rawCourse) return "";
  const trimmed = String(rawCourse).trim();
  const lower = trimmed.toLowerCase();

  if (
    lower === "computer science" ||
    lower === "bscs" ||
    lower === "bs cs" ||
    lower === "bs computer science"
  ) {
    return "BS Computer Science";
  }
  if (
    lower === "information technology" ||
    lower === "bsit" ||
    lower === "bs it" ||
    lower === "bs information technology"
  ) {
    return "BS Information Technology";
  }
  if (
    lower === "information systems" ||
    lower === "information system" ||
    lower === "bsis" ||
    lower === "bs is" ||
    lower === "bs information systems" ||
    lower === "bs information system"
  ) {
    return "BS Information Systems";
  }
  return trimmed;
}

/**
 * Normalizes year values from profiles (e.g., 1, 2, 3, 4, "1st", etc.) to string "1"-"4".
 */
function normalizeYear(rawYear) {
  if (rawYear === null || rawYear === undefined || rawYear === "") return "";
  const cleaned = String(rawYear).replace(/[^0-9]/g, "");
  const num = parseInt(cleaned, 10);
  if (!isNaN(num) && num >= 1 && num <= 4) {
    return String(num);
  }
  return String(rawYear).trim();
}

/**
 * Normalizes block values from profiles (e.g., "a", "A", etc.) to uppercase string.
 */
function normalizeBlock(rawBlock) {
  if (!rawBlock) return "";
  return String(rawBlock).trim().toUpperCase();
}

/**
 * Converts "hh:mm AM/PM" into total minutes from midnight.
 */
function parseTimeToMinutes(timeStr) {
  if (!timeStr) return -1;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

/**
 * Parses a schedule object ({ dateString, timeString }) into a Date instance.
 */
function parseScheduleToDate(sched) {
  if (!sched) return null;
  const dateStr = sched.dateString || sched.date;
  const timeStr = sched.timeString || sched.time;
  if (!dateStr || !timeStr) return null;
  const dateMatch = String(dateStr).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const d = dateMatch
    ? new Date(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]))
    : new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  const minutes = parseTimeToMinutes(timeStr);
  if (minutes < 0) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours, mins, 0, 0);
}

/**
 * RequestInfo (Step 2 of the Request Flow)
 * Strictly conforms to the scope rules (Step 2 only).
 */
export default function RequestInfo() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read sessionStorage step data for persistence across reloads / returns
  const savedStep1 = useMemo(() => {
    try {
      const raw = sessionStorage.getItem("erams_request_step1");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const savedStep2 = useMemo(() => {
    try {
      const raw = sessionStorage.getItem("erams_request_step2");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  // Read itemType strictly from previous step (SelectItem), fallback to 'equipment'
  const itemType =
    location.state?.itemType ||
    savedStep2?.itemType ||
    savedStep1?.itemType ||
    "equipment";

  // Read previous step selection data
  const selectedEquipments =
    location.state?.selectedEquipments ||
    location.state?.items?.selectedItems ||
    savedStep1?.selectedEquipments ||
    savedStep1?.items?.selectedItems ||
    {};
  const selectedResource =
    location.state?.selectedResource ||
    location.state?.items?.resource ||
    savedStep1?.selectedResource ||
    savedStep1?.items?.resource ||
    null;

  // Active reservation schedules fetched from backend as fallback / freshness sync
  const [fetchedResources, setFetchedResources] = useState([]);
  const [fetchedEquipments, setFetchedEquipments] = useState([]);
  const [fetchedActiveBookings, setFetchedActiveBookings] = useState(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        let response;
        try {
          response = await fetch("/api/requests", { cache: "no-store" });
        } catch {
          response = await fetch("http://localhost:5000/api/requests", { cache: "no-store" });
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        if (isMounted && result.success && Array.isArray(result.data)) setFetchedActiveBookings(result.data);
      } catch (err) {
        console.warn("Could not fetch active request schedules in RequestInfo:", err);
      }
    })();
    if (itemType === "resource") {
      (async () => {
        try {
          let res;
          try {
            res = await fetch("http://localhost:5000/api/resources", { cache: "no-store" });
          } catch {
            res = await fetch("/api/resources", { cache: "no-store" });
          }
          if (res && res.ok) {
            const json = await res.json();
            if (isMounted && json.success && Array.isArray(json.data)) {
              setFetchedResources(json.data);
            }
          }
        } catch (err) {
          console.warn("Could not fetch resources in RequestInfo:", err);
        }
      })();
    } else if (itemType === "equipment") {
      (async () => {
        try {
          let res;
          try {
            res = await fetch("http://localhost:5000/api/equipments", { cache: "no-store" });
          } catch {
            res = await fetch("/api/equipments", { cache: "no-store" });
          }
          if (res && res.ok) {
            const json = await res.json();
            if (isMounted && json.success && Array.isArray(json.data)) {
              setFetchedEquipments(json.data);
            }
          }
        } catch (err) {
          console.warn("Could not fetch equipments in RequestInfo:", err);
        }
      })();
    }
    return () => {
      isMounted = false;
    };
  }, [itemType]);

  // Extract and normalize reservedWindows for the selected item(s)
  const reservedWindows = useMemo(() => {
    const windows = [];

    const normalizeBooking = (b) => {
      if (!b) return null;
      const rawStart = b.start_of_use || b.start || b.startOfUse;
      const rawEnd = b.end_of_use || b.end || b.endOfUse;
      if (!rawStart || !rawEnd) return null;
      const start = new Date(rawStart);
      const end = new Date(rawEnd);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
      if (end.getTime() <= start.getTime()) return null;

      // Filter inactive statuses if status is provided
      if (b.status) {
        const activeStatuses = ["pending", "approved", "ready_to_claim", "borrowed"];
        if (!activeStatuses.includes(String(b.status).toLowerCase())) {
          return null;
        }
      }

      return {
        start,
        end,
        quantity_requested: Number(b.quantity_requested || b.quantity || 1),
        status: b.status,
        raw: b,
      };
    };

    if (itemType === "resource" && selectedResource) {
      const selectedResId = Number(selectedResource.resource_id ?? selectedResource.id);
      let resvs = [];

      if (fetchedActiveBookings) {
        resvs = fetchedActiveBookings
          .filter((booking) => (booking.resource_ids || []).includes(selectedResId))
          .map((booking) => ({ ...booking, start_of_use: booking.start_of_use, end_of_use: booking.end_of_use }));
      }

      const attached =
        selectedResource.upcoming_reservations ||
        selectedResource.active_bookings ||
        selectedResource.reservations ||
        selectedResource.activeBookings;
      if (!fetchedActiveBookings && Array.isArray(attached) && attached.length > 0) {
        resvs = attached;
      }

      if (!fetchedActiveBookings && fetchedResources.length > 0) {
        const found = fetchedResources.find(
          (r) =>
            Number(r.resource_id) === selectedResId ||
            (r.resource_code && r.resource_code === selectedResource.resource_code)
        );
        if (found && Array.isArray(found.reservations) && found.reservations.length > 0) {
          resvs = found.reservations;
        }
      }

      for (const b of resvs) {
        const norm = normalizeBooking(b);
        if (norm) {
          windows.push({ start: norm.start, end: norm.end });
        }
      }
    } else if (itemType === "equipment") {
      const rawEquips = selectedEquipments;
      const entries = Array.isArray(rawEquips)
        ? rawEquips.filter(Boolean)
        : Object.values(rawEquips || {}).filter((item) => item && item.selected !== false);

      for (const item of entries) {
        const eqId = Number(item.equipment_id || item.id);
        const userRequestedQty = Number(item.quantity_requested || item.quantity || 1);
        const maxQty = Number(
          item.max_quantity ?? item.maxQty ?? item.available_quantity ?? item.availableUnits ?? 1
        );

        let resvs = fetchedActiveBookings
          ? fetchedActiveBookings
              .filter((booking) => (booking.equipment_ids || []).includes(eqId))
              .map((booking) => {
                const line = (booking.equipment_request_tbl || []).find((row) => Number(row.equipment_id) === eqId);
                return { ...booking, quantity_requested: line?.quantity_requested || 1 };
              })
          : [];
        const attached =
          item.upcoming_reservations ||
          item.active_bookings ||
          item.reservations ||
          item.activeBookings;
        if (!fetchedActiveBookings && Array.isArray(attached) && attached.length > 0) {
          resvs = attached;
        }

        if (!fetchedActiveBookings && fetchedEquipments.length > 0) {
          for (const eq of fetchedEquipments) {
            if (Array.isArray(eq.models)) {
              for (const m of eq.models) {
                if (Number(m.equipment_id) === eqId && Array.isArray(m.reservations)) {
                  resvs = m.reservations;
                  break;
                }
              }
            } else if (Number(eq.equipment_id) === eqId && Array.isArray(eq.reservations)) {
              resvs = eq.reservations;
            }
          }
        }

        const validBookings = resvs.map(normalizeBooking).filter(Boolean);

        if (maxQty <= 1) {
          // Single-unit items: any single active booking blocks that time window
          for (const b of validBookings) {
            windows.push({ start: b.start, end: b.end });
          }
        } else {
          // Multi-unit models:
          // A time slot is blocked when the sum of quantity_requested in overlapping
          // active bookings + the user's requested quantity exceeds max_quantity.
          // 1. Any individual booking that alone + userRequestedQty > maxQty
          for (const b of validBookings) {
            if (b.quantity_requested + userRequestedQty > maxQty) {
              windows.push({ start: b.start, end: b.end });
            }
          }
          // 2. Continuous time segment analysis across all booking boundary events
          const timePoints = new Set();
          for (const b of validBookings) {
            timePoints.add(b.start.getTime());
            timePoints.add(b.end.getTime());
          }
          const sortedTimes = Array.from(timePoints).sort((a, b) => a - b);
          for (let i = 0; i < sortedTimes.length - 1; i++) {
            const tStart = sortedTimes[i];
            const tEnd = sortedTimes[i + 1];
            let overlappingQty = 0;
            for (const b of validBookings) {
              if (b.start.getTime() <= tStart && b.end.getTime() >= tEnd) {
                overlappingQty += b.quantity_requested;
              }
            }
            if (overlappingQty + userRequestedQty > maxQty) {
              windows.push({ start: new Date(tStart), end: new Date(tEnd) });
            }
          }
        }
      }
    }

    // Merge overlapping or contiguous windows
    if (!windows.length) return [];
    const sorted = [...windows].sort((a, b) => a.start.getTime() - b.start.getTime());
    const merged = [sorted[0]];
    for (let i = 1; i < sorted.length; i++) {
      const current = sorted[i];
      const prev = merged[merged.length - 1];
      if (current.start.getTime() <= prev.end.getTime()) {
        if (current.end.getTime() > prev.end.getTime()) {
          prev.end = current.end;
        }
      } else {
        merged.push(current);
      }
    }

    return merged;
  }, [itemType, selectedResource, selectedEquipments, fetchedResources, fetchedEquipments, fetchedActiveBookings]);

  // Restore form details if navigating back from Step 3 or returning from Step 1
  const incomingForm =
    location.state?.formData ||
    location.state?.formDetails ||
    savedStep2?.formData ||
    savedStep2?.formDetails ||
    {};

  // Active user session profile
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const userHasEditedAddressRef = useRef(
    Boolean(
      location.state?.formData?.address ||
        incomingForm.address ||
        savedStep2?.formData?.address ||
        savedStep2?.address
    )
  );

  // Normalize schedule helper for saved or passed datetime objects
  const normalizeSchedule = (sched) => {
    if (!sched) return null;
    const dateStr = sched.dateString || sched.date || "";
    const timeStr = sched.timeString || sched.time || "";
    const display =
      sched.displayString ||
      sched.display ||
      (dateStr && timeStr ? `${dateStr} • ${timeStr}` : "");
    return {
      ...sched,
      dateString: dateStr,
      timeString: timeStr,
      displayString: display,
    };
  };

  // Extract initial purpose and otherPurpose with fallback handling
  let initialPurpose =
    location.state?.formData?.purpose ??
    location.state?.formData?.rawPurpose ??
    incomingForm.rawPurpose ??
    incomingForm.purpose ??
    savedStep2?.formData?.purpose ??
    savedStep2?.purpose ??
    "";
  let initialOtherPurpose =
    location.state?.formData?.otherPurpose ??
    location.state?.formData?.customPurpose ??
    incomingForm.otherPurpose ??
    incomingForm.customPurpose ??
    savedStep2?.formData?.otherPurpose ??
    savedStep2?.formData?.customPurpose ??
    savedStep2?.otherPurpose ??
    savedStep2?.customPurpose ??
    "";

  if (initialPurpose && initialPurpose.startsWith("Others")) {
    if (!initialOtherPurpose && initialPurpose.includes(":")) {
      initialOtherPurpose = initialPurpose.replace(/^Others:\s*/, "");
    }
    initialPurpose = "Others";
  }

  // Form Fields State
  const [purpose, setPurpose] = useState(initialPurpose);
  const [otherPurpose, setOtherPurpose] = useState(initialOtherPurpose);

  // Equipment specific fields
  const [subject, setSubject] = useState(
    location.state?.formData?.subject ||
      incomingForm.subject ||
      savedStep2?.formData?.subject ||
      savedStep2?.subject ||
      ""
  );
  const [roomLocation, setRoomLocation] = useState(
    location.state?.formData?.location ||
      location.state?.formData?.roomLocation ||
      incomingForm.location ||
      incomingForm.roomLocation ||
      savedStep2?.formData?.location ||
      savedStep2?.formData?.roomLocation ||
      savedStep2?.roomLocation ||
      ""
  );
  const [endorsingProf, setEndorsingProf] = useState(
    location.state?.formData?.endorsing_professor ||
      location.state?.formData?.endorsingProfessor ||
      location.state?.formData?.endorsingProf ||
      incomingForm.endorsing_professor ||
      incomingForm.endorsingProfessor ||
      incomingForm.endorsingProf ||
      savedStep2?.formData?.endorsingProfessor ||
      savedStep2?.endorsingProfessor ||
      ""
  );

  // Resource specific fields: Current Address auto-filled from profiles.address, still editable
  const [address, setAddress] = useState(() => {
    const passed =
      location.state?.formData?.address ||
      incomingForm.address ||
      savedStep2?.formData?.address ||
      savedStep2?.address;
    if (passed !== undefined && passed !== null && passed !== "") {
      return passed;
    }
    const user = getStoredUser();
    return user?.address || "";
  });

  // Section Breakdown: Auto-filled from profiles and locked/uneditable for both Resource and Equipment requests
  const [course, setCourse] = useState(() => {
    const user = getStoredUser();
    if (user?.course) {
      return normalizeCourse(user.course) || COURSES[0];
    }
    const incoming =
      location.state?.formData?.course ||
      location.state?.formData?.section?.course ||
      incomingForm.section?.course ||
      incomingForm.course ||
      savedStep2?.formData?.course ||
      savedStep2?.course;
    if (incoming) return normalizeCourse(incoming) || COURSES[0];
    return COURSES[0];
  });

  const [yearLevel, setYearLevel] = useState(() => {
    const user = getStoredUser();
    if (user?.year !== null && user?.year !== undefined && user?.year !== "") {
      return normalizeYear(user.year) || YEAR_LEVELS[0];
    }
    const incoming =
      location.state?.formData?.yearLevel ||
      location.state?.formData?.year ||
      location.state?.formData?.section?.yearLevel ||
      location.state?.formData?.section?.year ||
      incomingForm.section?.yearLevel ||
      incomingForm.section?.year ||
      incomingForm.yearLevel ||
      incomingForm.year ||
      savedStep2?.formData?.yearLevel ||
      savedStep2?.formData?.year ||
      savedStep2?.yearLevel ||
      savedStep2?.year;
    if (incoming !== null && incoming !== undefined && incoming !== "") {
      return normalizeYear(incoming) || YEAR_LEVELS[0];
    }
    return YEAR_LEVELS[0];
  });

  const [block, setBlock] = useState(() => {
    const user = getStoredUser();
    if (user?.block) {
      return normalizeBlock(user.block) || BLOCKS[0];
    }
    const incoming =
      location.state?.formData?.block ||
      location.state?.formData?.section?.block ||
      incomingForm.section?.block ||
      incomingForm.block ||
      savedStep2?.formData?.block ||
      savedStep2?.block;
    if (incoming) return normalizeBlock(incoming) || BLOCKS[0];
    return BLOCKS[0];
  });

  // Fetch latest user profile on mount to ensure fresh address, course, year, and block
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const latest = await fetchLatestUserProfile();
        if (isMounted && latest) {
          setCurrentUser(latest);
          if (latest.course) {
            setCourse(normalizeCourse(latest.course) || COURSES[0]);
          }
          if (latest.year !== null && latest.year !== undefined && latest.year !== "") {
            setYearLevel(normalizeYear(latest.year) || YEAR_LEVELS[0]);
          }
          if (latest.block) {
            setBlock(normalizeBlock(latest.block) || BLOCKS[0]);
          }
          if (itemType === "resource") {
            if (latest.address && !userHasEditedAddressRef.current) {
              setAddress((prev) => (!prev ? latest.address : prev));
            }
          }
        }
      } catch (err) {
        console.warn("Could not fetch latest user profile in RequestInfo:", err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [itemType]);

  // Date & Time states
  const [startSchedule, setStartSchedule] = useState(() =>
    normalizeSchedule(
      location.state?.formData?.startSchedule ||
        location.state?.formData?.startOfUse ||
        location.state?.formData?.schedule?.start ||
        incomingForm.schedule?.start ||
        savedStep2?.formData?.startSchedule ||
        savedStep2?.startSchedule ||
        null
    )
  );
  const [endSchedule, setEndSchedule] = useState(() =>
    normalizeSchedule(
      location.state?.formData?.endSchedule ||
        location.state?.formData?.endOfUse ||
        location.state?.formData?.schedule?.end ||
        incomingForm.schedule?.end ||
        savedStep2?.formData?.endSchedule ||
        savedStep2?.endSchedule ||
        null
    )
  );

  // Synchronize form draft changes to sessionStorage
  useEffect(() => {
    try {
      const parsedYear = parseInt(yearLevel, 10);
      const numericYear = !isNaN(parsedYear) ? parsedYear : yearLevel;
      const startOfUseStr = startSchedule
        ? `${startSchedule.dateString || ""} ${startSchedule.timeString || ""}`.trim()
        : null;
      const endOfUseStr = endSchedule
        ? `${endSchedule.dateString || ""} ${endSchedule.timeString || ""}`.trim()
        : null;

      const draftPayload = {
        itemType,
        user_id: currentUser?.id || null,
        formData: {
          user_id: currentUser?.id || null,
          purpose,
          rawPurpose: purpose,
          customPurpose: otherPurpose.trim(),
          otherPurpose: otherPurpose.trim(),
          subject: subject.trim(),
          location: roomLocation.trim(),
          roomLocation: roomLocation.trim(),
          endorsingProfessor: endorsingProf.trim(),
          endorsingProf: endorsingProf.trim(),
          endorsing_professor: endorsingProf.trim(),
          course,
          yearLevel,
          year: numericYear,
          block,
          address: address.trim(),
          start_of_use: startOfUseStr,
          end_of_use: endOfUseStr,
          startSchedule,
          endSchedule,
          startOfUse: startSchedule,
          endOfUse: endSchedule,
          schedule: {
            start: startSchedule,
            end: endSchedule,
          },
          section: {
            course,
            yearLevel,
            year: numericYear,
            block,
          },
        },
      };
      sessionStorage.setItem("erams_request_step2", JSON.stringify(draftPayload));
    } catch (err) {
      console.warn("Failed to persist Step 2 data to sessionStorage:", err);
    }
  }, [
    itemType,
    currentUser,
    purpose,
    otherPurpose,
    subject,
    roomLocation,
    endorsingProf,
    course,
    yearLevel,
    block,
    address,
    startSchedule,
    endSchedule,
  ]);

  // Modal control
  const [activeModal, setActiveModal] = useState(null); // 'start' | 'end' | null

  // Form errors
  const [errors, setErrors] = useState({});

  // Equipment count summary if passed
  const equipmentEntries = Object.entries(selectedEquipments).filter(
    ([, item]) => item && item.selected && item.quantity > 0
  );
  const totalEquipUnits = equipmentEntries.reduce(
    (sum, [, item]) => sum + (item.quantity || 0),
    0
  );

  // Handle Start Schedule confirmed
  const handleConfirmStart = (schedule) => {
    setStartSchedule(schedule);
    setErrors((prev) => ({ ...prev, startSchedule: null }));

    // Reset or revalidate End Schedule if it's now invalid or collides
    if (endSchedule) {
      if (itemType === "equipment") {
        // Equipment requires same day and time after start
        setEndSchedule(null);
      } else if (itemType === "resource") {
        const startDateTime = parseScheduleToDate(schedule);
        const endDateTime = parseScheduleToDate(endSchedule);
        if (!startDateTime || !endDateTime || endDateTime.getTime() <= startDateTime.getTime()) {
          setEndSchedule(null);
        } else if (reservedWindows.length > 0) {
          const collides = reservedWindows.some(
            (w) =>
              w.start.getTime() < endDateTime.getTime() &&
              w.end.getTime() > startDateTime.getTime()
          );
          if (collides) {
            setEndSchedule(null);
          }
        }
      }
    }
  };

  // Handle End Schedule confirmed
  const handleConfirmEnd = (schedule) => {
    setEndSchedule(schedule);
    setErrors((prev) => ({ ...prev, endSchedule: null }));
  };

  // Navigate back to Step 1 preserving state
  const handleBack = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const activeUserId =
      currentUser?.id ||
      getStoredUser()?.id ||
      location.state?.user_id ||
      location.state?.user?.id ||
      savedStep1?.user?.id ||
      null;
    const parsedYear = parseInt(yearLevel, 10);
    const numericYear = !isNaN(parsedYear) ? parsedYear : yearLevel;
    const startOfUseStr = startSchedule
      ? `${startSchedule.dateString || ""} ${startSchedule.timeString || ""}`.trim()
      : null;
    const endOfUseStr = endSchedule
      ? `${endSchedule.dateString || ""} ${endSchedule.timeString || ""}`.trim()
      : null;

    const currentFormData = {
      user_id: activeUserId,
      purpose,
      rawPurpose: purpose,
      customPurpose: otherPurpose.trim(),
      otherPurpose,
      subject,
      location: roomLocation,
      roomLocation,
      endorsingProfessor: endorsingProf,
      endorsingProf,
      endorsing_professor: endorsingProf,
      course,
      yearLevel,
      year: numericYear,
      block,
      address,
      startSchedule,
      endSchedule,
      startOfUse: startSchedule,
      endOfUse: endSchedule,
      start_of_use: startOfUseStr,
      end_of_use: endOfUseStr,
      schedule: {
        start: startSchedule,
        end: endSchedule,
      },
      section: {
        course,
        yearLevel,
        year: numericYear,
        block,
      },
    };

    try {
      sessionStorage.setItem(
        "erams_request_step2",
        JSON.stringify({
          itemType,
          user_id: currentUser?.id || null,
          formData: currentFormData,
          formDetails: currentFormData,
        })
      );
    } catch (e) {
      console.warn("Failed to write step 2 to sessionStorage on back:", e);
    }

    navigate("/request", {
      state: {
        ...location.state,
        itemType,
        selectedEquipments,
        selectedResource,
        formData: currentFormData,
        formDetails: currentFormData,
      },
    });
  };

  // Form completeness determination
  const isPurposeValid = Boolean(
    purpose && (purpose !== "Others" || otherPurpose.trim() !== "")
  );
  const isSectionValid = Boolean(course && yearLevel && block);
  const startDateTime = parseScheduleToDate(startSchedule);
  const endDateTime = parseScheduleToDate(endSchedule);
  const scheduleDurationMinutes = startDateTime && endDateTime
    ? Math.floor((endDateTime.getTime() - startDateTime.getTime()) / 60000)
    : 0;
  const scheduleValidationError = (() => {
    if (!startSchedule || !endSchedule) return "";
    if (!startDateTime || !endDateTime) return "Enter valid start and end dates and times.";
    if (endDateTime <= startDateTime) return "End of Use must be strictly after Start of Use.";
    const operationalHours = [startDateTime, endDateTime].every((date) => {
      const minutes = date.getHours() * 60 + date.getMinutes();
      return date.getDay() !== 0 && minutes >= 8 * 60 && minutes <= 20 * 60;
    });
    if (!operationalHours) return "Schedules must be Monday–Saturday between 08:00 AM and 08:00 PM.";
    if (itemType === "equipment" && startDateTime.toDateString() !== endDateTime.toDateString()) {
      return "Equipment must be returned on the same day.";
    }
    if (itemType === "resource") {
      const calendarDays = Math.round((new Date(endDateTime.getFullYear(), endDateTime.getMonth(), endDateTime.getDate()) - new Date(startDateTime.getFullYear(), startDateTime.getMonth(), startDateTime.getDate())) / 86400000);
      if (calendarDays > 7) return "Resources may be borrowed for up to 7 days.";
    }
    if (reservedWindows.some((window) => window.start < endDateTime && window.end > startDateTime)) {
      return "Selected schedule overlaps with an existing reservation.";
    }
    return "";
  })();
  const isScheduleValid = Boolean(startSchedule && endSchedule && !scheduleValidationError);
  const isModeValid =
    itemType === "equipment"
      ? Boolean(
          subject.trim() &&
            roomLocation.trim() &&
            endorsingProf.trim() &&
            ALL_PROFESSORS.includes(endorsingProf.trim())
        )
      : Boolean(address.trim());

  const isFormComplete = Boolean(
    isPurposeValid && isSectionValid && isScheduleValid && isModeValid
  );

  // Validate and submit form
  const handleNext = () => {
    if (!isFormComplete) return;
    const newErrors = {};

    // Validate Purpose
    if (!purpose) {
      newErrors.purpose = "Purpose is required.";
    } else if (purpose === "Others" && !otherPurpose.trim()) {
      newErrors.otherPurpose = "Please specify the purpose.";
    }

    // Validate Section breakdown
    if (!course) newErrors.course = "Course is required.";
    if (!yearLevel) newErrors.yearLevel = "Year Level is required.";
    if (!block) newErrors.block = "Block is required.";

    // Mode-specific validations
    if (itemType === "equipment") {
      if (!subject.trim()) newErrors.subject = "Subject / Event Title is required.";
      if (!roomLocation.trim()) newErrors.roomLocation = "Location / Room is required.";
      if (!endorsingProf.trim()) {
        newErrors.endorsingProf = "Endorsing Professor is required.";
      } else if (!ALL_PROFESSORS.includes(endorsingProf.trim())) {
        newErrors.endorsingProf = "Please select a valid professor from the list.";
      }
    } else {
      if (!address.trim()) newErrors.address = "Current Address is required.";
    }

    // Validate Dates
    if (!startSchedule) {
      newErrors.startSchedule = "Start of Use schedule is required.";
    }
    if (!endSchedule) {
      newErrors.endSchedule = "End of Use schedule is required.";
    }

    // Reservation collision check on submission
    if (startSchedule && !startDateTime) newErrors.startSchedule = "Enter a valid Start of Use date and time.";
    if (endSchedule && !endDateTime) newErrors.endSchedule = "Enter a valid End of Use date and time.";
    if (scheduleValidationError) {
      newErrors.startSchedule = scheduleValidationError;
      newErrors.endSchedule = scheduleValidationError;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to top of card smoothly
      window.scrollTo({ top: 180, behavior: "smooth" });
      return;
    }

    // Payload assembly
    const activeUserId =
      currentUser?.id ||
      getStoredUser()?.id ||
      location.state?.user_id ||
      location.state?.user?.id ||
      savedStep1?.user?.id ||
      null;

    const parsedYear = parseInt(yearLevel, 10);
    const numericYear = !isNaN(parsedYear) ? parsedYear : yearLevel;

    const startOfUseStr = startSchedule
      ? `${startSchedule.dateString || ""} ${startSchedule.timeString || ""}`.trim()
      : null;
    const endOfUseStr = endSchedule
      ? `${endSchedule.dateString || ""} ${endSchedule.timeString || ""}`.trim()
      : null;

    const payload = {
      step: 2,
      itemType,
      user_id: activeUserId,
      items:
        itemType === "equipment"
          ? {
              totalTypes: equipmentEntries.length,
              totalUnits: totalEquipUnits,
              selectedItems: selectedEquipments,
            }
          : {
              resource: selectedResource,
            },
      formDetails: {
        user_id: activeUserId,
        purpose: purpose === "Others" ? `Others: ${otherPurpose.trim()}` : purpose,
        rawPurpose: purpose,
        customPurpose: otherPurpose.trim(),
        otherPurpose: otherPurpose.trim(),
        course,
        year: numericYear,
        yearLevel,
        block,
        section: {
          course,
          yearLevel,
          year: numericYear,
          block,
        },
        start_of_use: startOfUseStr,
        end_of_use: endOfUseStr,
        schedule: {
          start: {
            date: startSchedule.dateString,
            time: startSchedule.timeString,
            display: startSchedule.displayString,
          },
          end: {
            date: endSchedule.dateString,
            time: endSchedule.timeString,
            display: endSchedule.displayString,
          },
        },
        ...(itemType === "equipment"
          ? {
              subject: subject.trim(),
              location: roomLocation.trim(),
              roomLocation: roomLocation.trim(),
              endorsingProfessor: endorsingProf.trim(),
              endorsing_professor: endorsingProf.trim(),
            }
          : {
              address: address.trim(),
            }),
      },
      submittedAt: new Date().toISOString(),
    };

    const currentFormData = {
      user_id: activeUserId,
      purpose: purpose === "Others" ? `Others: ${otherPurpose.trim()}` : purpose,
      rawPurpose: purpose,
      customPurpose: otherPurpose.trim(),
      otherPurpose: otherPurpose.trim(),
      subject: subject.trim(),
      location: roomLocation.trim(),
      roomLocation: roomLocation.trim(),
      endorsingProfessor: endorsingProf.trim(),
      endorsingProf: endorsingProf.trim(),
      endorsing_professor: endorsingProf.trim(),
      course,
      yearLevel,
      year: numericYear,
      block,
      address: address.trim(),
      start_of_use: startOfUseStr,
      end_of_use: endOfUseStr,
      startSchedule,
      endSchedule,
      startOfUse: startSchedule,
      endOfUse: endSchedule,
      schedule: {
        start: startSchedule,
        end: endSchedule,
      },
      section: {
        course,
        yearLevel,
        year: numericYear,
        block,
      },
    };

    try {
      sessionStorage.setItem(
        "erams_request_step2",
        JSON.stringify({
          ...payload,
          formData: currentFormData,
        })
      );
    } catch (e) {
      console.warn("Could not save step 2 data to sessionStorage:", e);
    }

    console.log("=== REQUEST FLOW STEP 2 PAYLOAD ===", payload);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/request/summary", {
      state: {
        ...payload,
        selectedEquipments,
        selectedResource,
        formData: currentFormData,
        formDetails: {
          ...payload.formDetails,
          rawPurpose: purpose,
          otherPurpose,
          schedule: {
            start: startSchedule,
            end: endSchedule,
          },
          roomLocation: roomLocation.trim(),
          location: roomLocation.trim(),
          endorsingProf: endorsingProf.trim(),
          endorsingProfessor: endorsingProf.trim(),
          endorsing_professor: endorsingProf.trim(),
        },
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
          aria-labelledby="header-card-heading"
        >
          {/* Left Side */}
          <div className="text-left w-full md:w-auto">
            <h2
              id="header-card-heading"
              className="text-2xl font-bold text-[#3a0000] tracking-tight leading-tight m-0"
            >
              Request Information
            </h2>
            <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 leading-relaxed m-0">
              Provide details, schedules, and purpose to complete your request
            </p>
          </div>

          {/* Right Side (Compact Stepper) */}
          <nav aria-label="Request flow stepper" className="shrink-0 select-none">
            <ol className="flex items-center gap-2 sm:gap-2.5 text-xs whitespace-nowrap">
              {/* Step 1: Completed */}
              <li className="flex items-center gap-1.5" title="Step 1: Select Item (Completed)">
                <button
                  type="button"
                  onClick={handleBack}
                  className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs hover:bg-[#3a0000] transition-colors cursor-pointer"
                  aria-label="Go back to Step 1: Select Item"
                >
                  <IconCheck className="w-3.5 h-3.5 text-white" />
                </button>
                <span
                  onClick={handleBack}
                  className="text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                >
                  Select Item
                </span>
              </li>

              <span className="text-gray-400 font-bold text-xs" aria-hidden="true">→</span>

              {/* Step 2: Active */}
              <li className="flex items-center gap-1.5" aria-current="step">
                <div className="w-7 h-7 text-xs font-bold bg-[#550000] text-white flex items-center justify-center rounded-full shadow-2xs">
                  2
                </div>
                <span className="text-xs font-bold text-[#550000]">
                  Request Info
                </span>
              </li>

              <span className="text-gray-300 font-bold text-xs" aria-hidden="true">→</span>

              {/* Step 3: Summary */}
              <li className="flex items-center gap-1.5 opacity-80" title="Step 3: Summary">
                <div className="w-7 h-7 text-xs text-[#666666] border border-[#d3d3d3] flex items-center justify-center rounded-full bg-white">
                  3
                </div>
                <span className="text-xs text-[#666666]">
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

        {/* ═══════════════════════════════════════
            3. FORM CONTENT CONTAINER (White Card)
            ═══════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-[#d3d3d3] p-6 sm:p-8 shadow-sm max-w-5xl mx-auto">
          {/* Form Heading */}
          <div className="mb-6 pb-4 border-b border-[#d3d3d3]">
            <h3 className="text-xl font-bold text-[#222222] m-0">
              Request Details
            </h3>
            <p className="text-xs sm:text-sm text-[#666666] font-normal mt-1 m-0">
              Fill in all required fields accurately to ensure fast approval.
            </p>
          </div>

          {/* Form Body */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNext();
            }}
            className="flex flex-col gap-6"
            noValidate
          >
            {/* ── 1. Purpose Dropdown & Conditional Others Input ── */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="request-purpose"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700"
              >
                Purpose of Request <span className="text-[#a12f2f]">*</span>
              </label>
              <select
                id="request-purpose"
                value={purpose}
                onChange={(e) => {
                  setPurpose(e.target.value);
                  setErrors((prev) => ({ ...prev, purpose: null }));
                }}
                className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] transition-colors cursor-pointer ${
                  errors.purpose ? "border-red-500 bg-red-50/20" : "border-[#d3d3d3]"
                }`}
              >
                <option value="">-- Select Purpose --</option>
                {(itemType === "equipment" ? EQUIPMENT_PURPOSES : RESOURCE_PURPOSES).map(
                  (p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  )
                )}
              </select>
              {errors.purpose && (
                <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                  <IconAlert className="w-3.5 h-3.5" />
                  {errors.purpose}
                </span>
              )}

              {/* Conditional Others Input */}
              {purpose === "Others" && (
                <div className="mt-2 flex flex-col gap-1.5 animate-fade-in">
                  <label
                    htmlFor="other-purpose"
                    className="text-xs font-semibold text-gray-600"
                  >
                    Please specify purpose: <span className="text-[#a12f2f]">*</span>
                  </label>
                  <input
                    id="other-purpose"
                    type="text"
                    value={otherPurpose}
                    onChange={(e) => {
                      setOtherPurpose(e.target.value);
                      setErrors((prev) => ({ ...prev, otherPurpose: null }));
                    }}
                    placeholder="Please specify purpose..."
                    className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] transition-colors ${
                      errors.otherPurpose
                        ? "border-red-500 bg-red-50/20"
                        : "border-[#d3d3d3]"
                    }`}
                  />
                  {errors.otherPurpose && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.otherPurpose}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* ── 2. Mode-Specific Fields ── */}
            {itemType === "equipment" ? (
              /* Equipment Fields: Subject, Location, Endorsing Professor */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Subject */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="equip-subject"
                    className="text-xs font-bold uppercase tracking-wider text-gray-700"
                  >
                    Subject <span className="text-[#a12f2f]">*</span>
                  </label>
                  <input
                    id="equip-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setErrors((prev) => ({ ...prev, subject: null }));
                    }}
                    placeholder="ex. Computer Programming / Event Title"
                    className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] transition-colors ${
                      errors.subject ? "border-red-500 bg-red-50/20" : "border-[#d3d3d3]"
                    }`}
                  />
                  {errors.subject && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.subject}
                    </span>
                  )}
                </div>

                {/* Location */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="equip-location"
                    className="text-xs font-bold uppercase tracking-wider text-gray-700"
                  >
                    Location <span className="text-[#a12f2f]">*</span>
                  </label>
                  <input
                    id="equip-location"
                    type="text"
                    value={roomLocation}
                    onChange={(e) => {
                      setRoomLocation(e.target.value);
                      setErrors((prev) => ({ ...prev, roomLocation: null }));
                    }}
                    placeholder="ex. Room 302 / IRTC"
                    className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] transition-colors ${
                      errors.roomLocation ? "border-red-500 bg-red-50/20" : "border-[#d3d3d3]"
                    }`}
                  />
                  {errors.roomLocation && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.roomLocation}
                    </span>
                  )}
                </div>

                {/* Endorsing Professor Searchable Combobox */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="equip-professor"
                    className="text-xs font-bold uppercase tracking-wider text-gray-700"
                  >
                    Endorsing Professor <span className="text-[#a12f2f]">*</span>
                  </label>
                  <ProfessorCombobox
                    id="equip-professor"
                    value={endorsingProf}
                    onChange={(prof) => {
                      setEndorsingProf(prof);
                      setErrors((prev) => ({ ...prev, endorsingProf: null }));
                    }}
                    error={errors.endorsingProf}
                  />
                  {errors.endorsingProf && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.endorsingProf}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              /* Resource Fields: Current Address */
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="resource-address"
                  className="text-xs font-bold uppercase tracking-wider text-gray-700"
                >
                  Current Address <span className="text-[#a12f2f]">*</span>
                </label>
                <input
                  id="resource-address"
                  type="text"
                  value={address}
                  disabled={false}
                  readOnly={false}
                  onChange={(e) => {
                    userHasEditedAddressRef.current = true;
                    setAddress(e.target.value);
                    setErrors((prev) => ({ ...prev, address: null }));
                  }}
                  placeholder="ex. House No. / Street Name / Barangay / City"
                  className={`w-full rounded-sm border px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] transition-colors ${
                    errors.address ? "border-red-500 bg-red-50/20" : "border-[#d3d3d3]"
                  }`}
                />
                {errors.address && (
                  <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                    <IconAlert className="w-3.5 h-3.5" />
                    {errors.address}
                  </span>
                )}
              </div>
            )}

            {/* ── 3. Section Breakdown (3 Columns in a Row) ── */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Section <span className="text-[#a12f2f]">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Course */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-gray-500">Course</span>
                  <select
                    id="resource-course"
                    value={course}
                    disabled={true}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm pointer-events-none bg-[#f7f3f3] text-[#666666] cursor-not-allowed"
                  >
                    {COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    {course && !COURSES.includes(course) && (
                      <option key={course} value={course}>
                        {course}
                      </option>
                    )}
                  </select>
                </div>

                {/* Year Level */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-gray-500">Year Level</span>
                  <select
                    id="resource-year"
                    value={yearLevel}
                    disabled={true}
                    onChange={(e) => setYearLevel(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm pointer-events-none bg-[#f7f3f3] text-[#666666] cursor-not-allowed"
                  >
                    {YEAR_LEVELS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                    {yearLevel && !YEAR_LEVELS.includes(yearLevel) && (
                      <option key={yearLevel} value={yearLevel}>
                        {yearLevel}
                      </option>
                    )}
                  </select>
                </div>

                {/* Block */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-gray-500">Block</span>
                  <select
                    id="resource-block"
                    value={block}
                    disabled={true}
                    onChange={(e) => setBlock(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm pointer-events-none bg-[#f7f3f3] text-[#666666] cursor-not-allowed"
                  >
                    {BLOCKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                    {block && !BLOCKS.includes(block) && (
                      <option key={block} value={block}>
                        {block}
                      </option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* ── 4. Date & Time of Use (2-Column Grid) ── */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Schedule & Duration <span className="text-[#a12f2f]">*</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Start of Use */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-gray-600">
                    Start of Use:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModal("start")}
                    className={`w-full rounded-sm border px-3.5 py-3 text-sm flex items-center justify-between text-left transition-all cursor-pointer bg-white hover:border-[#550000] shadow-2xs ${
                      errors.startSchedule
                        ? "border-red-500 bg-red-50/20"
                        : startSchedule
                        ? "border-[#550000] text-[#3a0000] font-semibold"
                        : "border-[#d3d3d3] text-gray-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <IconCalendar className="w-4 h-4 text-[#550000] shrink-0" />
                      <span className="truncate">
                        {startSchedule
                          ? startSchedule.displayString
                          : "Select Date & Time for Start..."}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#550000] bg-[#550000]/10 px-2 py-0.5 rounded-sm shrink-0">
                      {startSchedule ? "Change" : "Pick"}
                    </span>
                  </button>
                  {errors.startSchedule && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.startSchedule}
                    </span>
                  )}
                  <span className="text-[10px] text-gray-400">
                    Advance booking (Mon-Sat, 8AM-8PM). No same-day bookings.
                  </span>
                </div>

                {/* End of Use (Expected Return) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-gray-600">
                    End of Use (Expected Return):
                  </span>
                  <button
                    type="button"
                    disabled={!startSchedule}
                    onClick={() => {
                      if (startSchedule) setActiveModal("end");
                    }}
                    className={`w-full rounded-sm border px-3.5 py-3 text-sm flex items-center justify-between text-left transition-all ${
                      !startSchedule
                        ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed shadow-none"
                        : errors.endSchedule
                        ? "border-red-500 bg-red-50/20 cursor-pointer"
                        : endSchedule
                        ? "border-[#550000] text-[#3a0000] font-semibold bg-white cursor-pointer hover:border-[#3a0000]"
                        : "border-[#d3d3d3] text-gray-400 bg-white hover:border-[#550000] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <IconClock className="w-4 h-4 text-[#550000] shrink-0" />
                      <span className="truncate">
                        {!startSchedule
                          ? "Select Start of Use first"
                          : endSchedule
                          ? endSchedule.displayString
                          : itemType === "equipment"
                          ? "Select Return Time (Same Day)..."
                          : "Select Return Date & Time..."}
                      </span>
                    </div>
                    {startSchedule && (
                      <span className="text-xs font-bold text-[#550000] bg-[#550000]/10 px-2 py-0.5 rounded-sm shrink-0">
                        {endSchedule ? "Change" : "Pick"}
                      </span>
                    )}
                  </button>
                  {errors.endSchedule && (
                    <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <IconAlert className="w-3.5 h-3.5" />
                      {errors.endSchedule}
                    </span>
                  )}
                  <span className="text-[10px] text-gray-400">
                    {itemType === "equipment"
                      ? "Equipment must be returned on the same day after start time."
                      : "Learning resources can be borrowed up to 7 days from start date."}
                  </span>
                  {scheduleDurationMinutes > 0 && (
                    <span className="text-xs font-semibold text-[#550000]" aria-live="polite">
                      Duration: {Math.floor(scheduleDurationMinutes / 1440) > 0 ? `${Math.floor(scheduleDurationMinutes / 1440)}d ` : ""}{Math.floor((scheduleDurationMinutes % 1440) / 60)}h {scheduleDurationMinutes % 60}m
                    </span>
                  )}
                </div>
              </div>
            </div>

            {scheduleValidationError && startSchedule && endSchedule && (
              <p role="alert" className="text-xs font-medium text-[#550000]" aria-live="polite">
                {scheduleValidationError}
              </p>
            )}

            {/* ── 5. Centered Action Buttons ── */}
            <div className="flex items-center justify-center gap-4 mt-8 pt-6 border-t border-[#d3d3d3]">
              {/* Back Button */}
              <button
                type="button"
                id="btn-info-back"
                onClick={handleBack}
                className="bg-white border border-[#d3d3d3] text-[#222222] hover:bg-[#f7f3f3] px-6 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm cursor-pointer"
              >
                ← Back
              </button>

              {/* Next Button */}
              <button
                type="submit"
                id="btn-info-next"
                disabled={!isFormComplete}
                className={`font-semibold px-8 py-2.5 rounded-xl text-sm shadow-md transition-all ${
                  !isFormComplete
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                    : "bg-[#550000] hover:bg-[#3a0000] text-white cursor-pointer hover:shadow-lg active:scale-95"
                }`}
              >
                Next: Summary →
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          DATE & TIME PICKER MODAL INSTANCE
          ═══════════════════════════════════════ */}
      <DateTimePickerModal
        isOpen={activeModal !== null}
        onClose={() => setActiveModal(null)}
        mode={activeModal || "start"}
        itemType={itemType}
        title={
          activeModal === "start"
            ? "Select Date & Time for Start of Use"
            : itemType === "equipment"
            ? "Select Return Schedule (Same-Day Return)"
            : "Select Expected Return Date & Time"
        }
        initialDate={
          activeModal === "start"
            ? startSchedule?.dateString
            : endSchedule?.dateString || startSchedule?.dateString
        }
        initialTime={
          activeModal === "start"
            ? startSchedule?.timeString
            : endSchedule?.timeString
        }
        startDate={startSchedule?.dateString}
        startTime={startSchedule?.timeString}
        reservedWindows={reservedWindows}
        reservations={reservedWindows}
        upcoming_reservations={reservedWindows}
        onConfirm={
          activeModal === "start" ? handleConfirmStart : handleConfirmEnd
        }
      />
    </div>
  );
}
