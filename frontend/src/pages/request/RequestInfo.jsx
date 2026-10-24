import React, { useState, useRef, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RequestNavbar from "../../components/RequestNavbar";
import DateTimePickerModal from "../../components/DateTimePickerModal";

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
 * RequestInfo (Step 2 of the Request Flow)
 * Strictly conforms to the scope rules (Step 2 only).
 */
export default function RequestInfo() {
  const location = useLocation();
  const navigate = useNavigate();

  // Read itemType strictly from previous step (SelectItem), fallback to 'equipment'
  const itemType =
    location.state?.itemType === "resource" ? "resource" : "equipment";

  // Read previous step selection data
  const selectedEquipments =
    location.state?.selectedEquipments ||
    location.state?.items?.selectedItems ||
    {};
  const selectedResource =
    location.state?.selectedResource ||
    location.state?.items?.resource ||
    null;

  // Restore form details if navigating back from Step 3 or returning from Step 1
  const incomingForm = location.state?.formData || location.state?.formDetails || {};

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
    "";
  let initialOtherPurpose =
    location.state?.formData?.otherPurpose ??
    incomingForm.otherPurpose ??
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
    location.state?.formData?.subject || incomingForm.subject || ""
  );
  const [roomLocation, setRoomLocation] = useState(
    location.state?.formData?.location ||
      location.state?.formData?.roomLocation ||
      incomingForm.location ||
      incomingForm.roomLocation ||
      ""
  );
  const [endorsingProf, setEndorsingProf] = useState(
    location.state?.formData?.endorsing_professor ||
      location.state?.formData?.endorsingProfessor ||
      location.state?.formData?.endorsingProf ||
      incomingForm.endorsing_professor ||
      incomingForm.endorsingProfessor ||
      incomingForm.endorsingProf ||
      ""
  );

  // Resource specific fields
  const [address, setAddress] = useState(
    location.state?.formData?.address || incomingForm.address || ""
  );

  // Common Section Breakdown
  const [course, setCourse] = useState(
    location.state?.formData?.course ||
      location.state?.formData?.section?.course ||
      incomingForm.section?.course ||
      incomingForm.course ||
      COURSES[0]
  );
  const [yearLevel, setYearLevel] = useState(
    location.state?.formData?.yearLevel ||
      location.state?.formData?.section?.yearLevel ||
      incomingForm.section?.yearLevel ||
      incomingForm.yearLevel ||
      YEAR_LEVELS[0]
  );
  const [block, setBlock] = useState(
    location.state?.formData?.block ||
      location.state?.formData?.section?.block ||
      incomingForm.section?.block ||
      incomingForm.block ||
      BLOCKS[0]
  );

  // Date & Time states
  const [startSchedule, setStartSchedule] = useState(() =>
    normalizeSchedule(
      location.state?.formData?.startSchedule ||
        location.state?.formData?.startOfUse ||
        location.state?.formData?.schedule?.start ||
        incomingForm.schedule?.start ||
        null
    )
  );
  const [endSchedule, setEndSchedule] = useState(() =>
    normalizeSchedule(
      location.state?.formData?.endSchedule ||
        location.state?.formData?.endOfUse ||
        location.state?.formData?.schedule?.end ||
        incomingForm.schedule?.end ||
        null
    )
  );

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

    // Reset or revalidate End Schedule if it's now invalid
    if (endSchedule) {
      if (itemType === "equipment") {
        // Equipment requires same day and time after start
        setEndSchedule(null);
      } else if (itemType === "resource") {
        // If end date is before new start date, reset it
        if (new Date(endSchedule.dateString) < new Date(schedule.dateString)) {
          setEndSchedule(null);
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
    const currentFormData = {
      purpose,
      rawPurpose: purpose,
      otherPurpose,
      subject,
      location: roomLocation,
      roomLocation,
      endorsingProfessor: endorsingProf,
      endorsingProf,
      endorsing_professor: endorsingProf,
      course,
      yearLevel,
      block,
      address,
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
        block,
      },
    };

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
  const isScheduleValid = Boolean(startSchedule && endSchedule);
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

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to top of card smoothly
      window.scrollTo({ top: 180, behavior: "smooth" });
      return;
    }

    // Payload assembly
    const payload = {
      step: 2,
      itemType,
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
        purpose: purpose === "Others" ? `Others: ${otherPurpose.trim()}` : purpose,
        section: {
          course,
          yearLevel,
          block,
        },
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
      purpose: purpose === "Others" ? `Others: ${otherPurpose.trim()}` : purpose,
      rawPurpose: purpose,
      otherPurpose: otherPurpose.trim(),
      subject: subject.trim(),
      location: roomLocation.trim(),
      roomLocation: roomLocation.trim(),
      endorsingProfessor: endorsingProf.trim(),
      endorsingProf: endorsingProf.trim(),
      endorsing_professor: endorsingProf.trim(),
      course,
      yearLevel,
      block,
      address: address.trim(),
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
        block,
      },
    };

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
                  onChange={(e) => {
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
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] cursor-pointer"
                  >
                    {COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Level */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-gray-500">Year Level</span>
                  <select
                    value={yearLevel}
                    onChange={(e) => setYearLevel(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] cursor-pointer"
                  >
                    {YEAR_LEVELS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Block */}
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-gray-500">Block</span>
                  <select
                    value={block}
                    onChange={(e) => setBlock(e.target.value)}
                    className="w-full rounded-sm border border-[#d3d3d3] px-3.5 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#550000] cursor-pointer"
                  >
                    {BLOCKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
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
                </div>
              </div>
            </div>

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
        onConfirm={
          activeModal === "start" ? handleConfirmStart : handleConfirmEnd
        }
      />
    </div>
  );
}
