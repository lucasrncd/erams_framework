import React, { useState, useEffect, useMemo } from "react";

/**
 * All 30-minute operational time slots between 08:00 AM and 08:00 PM.
 */
const TIME_SLOTS = [
  "08:00 AM",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
];

const WEEKDAY_NAMES = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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
 * Strips time to midnight for clean date comparisons.
 */
function toMidnight(d) {
  if (!d) return null;
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Formats a Date to YYYY-MM-DD
 */
function formatYMD(date) {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats a Date to "Thursday, April 24, 2026"
 */
function formatLongDate(date) {
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Formats a Date to "Thu, Apr 24, 2026"
 */
function formatMediumDate(date) {
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Adds days to a Date
 */
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Checks if two dates represent the same calendar day.
 */
function isSameDay(d1, d2) {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

/**
 * DateTimePickerModal
 * Reusable modal for scheduling Start of Use and End of Use.
 * Implements strict institutional validation rules:
 * - Start: No same-day booking (min = tomorrow), Monday-Saturday only (Sundays disabled), max 7-day advance.
 * - End (Equipment): Return locked to exact same day as Start, return time strictly after Start time.
 * - End (Resource): Return selectable up to 7 days from Start, Monday-Saturday only, return time after Start time if same day.
 */
export default function DateTimePickerModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Select Date & Time",
  mode = "start", // 'start' | 'end'
  itemType = "equipment", // 'equipment' | 'resource'
  initialDate = null,
  initialTime = null,
  startDate = null, // used when mode === 'end'
  startTime = null, // used when mode === 'end'
}) {
  // Today's date normalized
  const today = useMemo(() => toMidnight(new Date()), []);
  const parsedStartDate = useMemo(
    () => (startDate ? toMidnight(new Date(startDate)) : null),
    [startDate]
  );

  // Calculate constraints
  const { minDate, maxDate, isDateLocked } = useMemo(() => {
    if (mode === "start") {
      // Earliest is tomorrow (no same-day booking)
      const min = addDays(today, 1);
      // Up to 7 days ahead from tomorrow
      const max = addDays(min, 6);
      return { minDate: min, maxDate: max, isDateLocked: false };
    } else {
      // mode === 'end'
      if (itemType === "equipment") {
        // Must be returned on exact same day as Start
        const lockedDay = parsedStartDate || addDays(today, 1);
        return { minDate: lockedDay, maxDate: lockedDay, isDateLocked: true };
      } else {
        // itemType === 'resource': up to 7 days from Start date
        const min = parsedStartDate || addDays(today, 1);
        const max = addDays(min, 7);
        return { minDate: min, maxDate: max, isDateLocked: false };
      }
    }
  }, [mode, itemType, today, parsedStartDate]);

  // Selected date & time state
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Calendar viewing month and year
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  // Initialize or reset when modal opens or parameters change
  useEffect(() => {
    if (!isOpen) return;

    let targetDate = null;
    if (mode === "end" && itemType === "equipment" && parsedStartDate) {
      targetDate = parsedStartDate;
    } else if (initialDate) {
      targetDate = toMidnight(new Date(initialDate));
    } else if (mode === "end" && parsedStartDate) {
      targetDate = parsedStartDate;
    } else {
      // Default to first valid day (tomorrow, or next day if tomorrow is Sunday)
      let candidate = addDays(today, 1);
      if (candidate.getDay() === 0) candidate = addDays(candidate, 1);
      targetDate = candidate;
    }

    setSelectedDate(targetDate);
    setSelectedTime(initialTime || null);

    if (targetDate) {
      setViewYear(targetDate.getFullYear());
      setViewMonth(targetDate.getMonth());
    } else {
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
  }, [isOpen, initialDate, initialTime, mode, itemType, parsedStartDate, today]);

  // Handle escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Validation function for a calendar day
  const isDateSelectable = (date) => {
    if (!date) return false;
    const day = toMidnight(date);

    // Locked date for equipment return
    if (isDateLocked && parsedStartDate) {
      return isSameDay(day, parsedStartDate);
    }

    // Sundays (0) are closed/disabled
    if (day.getDay() === 0) return false;

    // Must be between minDate and maxDate inclusive
    if (minDate && day < minDate) return false;
    if (maxDate && day > maxDate) return false;

    return true;
  };

  // Check if a time slot is valid
  const isTimeSlotSelectable = (slot) => {
    if (!slot || !selectedDate) return false;

    // For end-of-use on the same day as start, time must be strictly after start time
    if (mode === "end" && parsedStartDate && startTime) {
      if (isSameDay(selectedDate, parsedStartDate)) {
        const startMinutes = parseTimeToMinutes(startTime);
        const slotMinutes = parseTimeToMinutes(slot);
        if (slotMinutes <= startMinutes) {
          return false;
        }
      }
    }

    return true;
  };

  // Calendar month days calculation
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    // Monday start: 0 for Mon, 1 for Tue, ..., 6 for Sun
    const firstDayIndex = (firstDayOfMonth.getDay() + 6) % 7;

    const days = [];
    // Padding before 1st of month
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(new Date(viewYear, viewMonth, d));
    }
    return days;
  }, [viewYear, viewMonth]);

  // Navigate months
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Select a date
  const handleSelectDate = (date) => {
    if (!isDateSelectable(date)) return;
    setSelectedDate(date);

    // If current selected time is no longer valid on this new date, clear it
    if (selectedTime && !isTimeSlotSelectable(selectedTime)) {
      setSelectedTime(null);
    }
  };

  // Select a time
  const handleSelectTime = (time) => {
    if (!isTimeSlotSelectable(time)) return;
    setSelectedTime(time);
  };

  // Confirm schedule
  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;
    const ymd = formatYMD(selectedDate);
    const formatted = formatMediumDate(selectedDate);
    const displayString = `${formatted} • ${selectedTime}`;

    onConfirm({
      rawDate: selectedDate,
      dateString: ymd,
      formattedDate: formatted,
      timeString: selectedTime,
      displayString,
    });
    onClose();
  };

  if (!isOpen) return null;

  const isConfirmDisabled = !selectedDate || !selectedTime;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-start justify-center p-3 sm:p-4 pt-20 sm:pt-24 bg-black/40 backdrop-blur-xs animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="datetime-picker-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-[#d3d3d3] max-w-2xl w-full p-5 sm:p-6 relative flex flex-col gap-4 text-[#222222] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <h3
              id="datetime-picker-title"
              className="text-lg sm:text-xl font-bold text-[#3a0000] m-0"
            >
              {title}
            </h3>
            <p className="text-xs text-[#666666] m-0 mt-0.5">
              {mode === "start" ? (
                <span>
                  Advance booking: Mon - Sat (8:00 AM - 8:00 PM). Same-day
                  booking is strictly disabled.
                </span>
              ) : itemType === "equipment" ? (
                <span>
                  Equipment return is locked to the <strong>same day</strong> of
                  use. Select an expected return time.
                </span>
              ) : (
                <span>
                  Learning resources can be borrowed for up to{" "}
                  <strong>7 days</strong>.
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            aria-label="Close scheduler"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Two-Column Split Layout ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* ──── Left Column: Calendar Grid (7 cols) ──── */}
          <div className="md:col-span-7 flex flex-col border-b md:border-b-0 md:border-r border-gray-200 pb-4 md:pb-0 md:pr-5">
            {/* Month & Year Navigation */}
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-sm font-bold text-[#222222]">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#d3d3d3] text-gray-600 hover:bg-[#550000]/5 hover:text-[#550000] transition-colors cursor-pointer"
                  aria-label="Previous month"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#d3d3d3] text-gray-600 hover:bg-[#550000]/5 hover:text-[#550000] transition-colors cursor-pointer"
                  aria-label="Next month"
                >
                  ›
                </button>
              </div>
            </div>

            {/* Weekday Labels (MON -> SUN) */}
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {WEEKDAY_NAMES.map((name, i) => (
                <span
                  key={name}
                  className={`text-[10px] font-bold tracking-wider py-1 ${
                    i === 6 ? "text-red-400 font-semibold" : "text-[#666666]"
                  }`}
                >
                  {name}
                </span>
              ))}
            </div>

            {/* Month Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {calendarDays.map((day, idx) => {
                if (!day) {
                  return <div key={`empty-${idx}`} className="h-8 w-8" />;
                }

                const selectable = isDateSelectable(day);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isDayToday = isSameDay(day, today);

                return (
                  <div
                    key={day.toISOString()}
                    className="flex items-center justify-center"
                  >
                    <button
                      type="button"
                      disabled={!selectable}
                      onClick={() => handleSelectDate(day)}
                      className={`h-8 w-8 text-xs rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-[#550000] text-white font-bold shadow-xs scale-105"
                          : selectable
                          ? "text-[#222222] font-semibold hover:bg-[#550000]/10 hover:text-[#550000] cursor-pointer"
                          : "text-[#d3d3d3] cursor-not-allowed pointer-events-none line-through decoration-gray-200"
                      } ${
                        isDayToday && !isSelected
                          ? "ring-1 ring-[#550000]/30 font-bold"
                          : ""
                      }`}
                      title={
                        !selectable
                          ? day.getDay() === 0
                            ? "Closed on Sundays"
                            : "Unavailable"
                          : ""
                      }
                    >
                      {day.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Timezone Footer */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-[#666666]">
              <span className="flex items-center gap-1.5 font-medium">
                <span>🌐</span> Philippines (GMT+8)
              </span>
              <span className="text-[10px] text-gray-400">
                Mon - Sat, 8AM - 8PM
              </span>
            </div>
          </div>

          {/* ──── Right Column: Time Slots List (5 cols) ──── */}
          <div className="md:col-span-5 flex flex-col">
            {/* Header: Selected Date Title */}
            <div className="mb-2">
              <span className="text-[11px] uppercase tracking-wider text-gray-400 font-bold block">
                Selected Date:
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[#3a0000] m-0 truncate">
                {selectedDate ? formatLongDate(selectedDate) : "Select a date"}
              </h4>
            </div>

            {/* Scrollable vertical list of 30-min time slot pills */}
            <div className="max-h-60 sm:max-h-64 overflow-y-auto pr-1 flex flex-col gap-1.5">
              {TIME_SLOTS.map((slot) => {
                const selectable = isTimeSlotSelectable(slot);
                const isSelected = selectedTime === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!selectable}
                    onClick={() => handleSelectTime(slot)}
                    className={`w-full py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all text-center ${
                      isSelected
                        ? "bg-[#550000] text-white shadow-xs"
                        : selectable
                        ? "border border-[#a12f2f] text-[#550000] bg-white hover:bg-[#550000]/5 cursor-pointer"
                        : "border border-gray-200 text-gray-300 bg-gray-50/70 cursor-not-allowed pointer-events-none"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Modal Footer Confirmation ── */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3 flex-nowrap">
          {/* Summary String (small, straight, clean) */}
          <div className="text-[11px] text-[#222222] font-medium truncate">
            {selectedDate && selectedTime ? (
              <span className="inline-flex items-center gap-1 truncate">
                <span className="text-emerald-700 font-bold">✓ Selected:</span>
                <span className="font-semibold text-gray-800">{formatMediumDate(selectedDate)}</span> at{" "}
                <strong className="text-[#550000] font-bold">{selectedTime}</strong>
              </span>
            ) : selectedDate ? (
              <span className="text-amber-700 font-medium truncate">
                Selected: {formatMediumDate(selectedDate)} — Please choose a time slot.
              </span>
            ) : (
              <span className="text-gray-400">
                Please select a date and time slot.
              </span>
            )}
          </div>

          {/* Action Buttons (small, straight, clean) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-[#d3d3d3] hover:bg-gray-100 rounded-lg transition-all cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isConfirmDisabled}
              onClick={handleConfirm}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[#550000] hover:bg-[#3a0000] text-white disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-all shadow-2xs cursor-pointer whitespace-nowrap"
            >
              Confirm Date & Time
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
