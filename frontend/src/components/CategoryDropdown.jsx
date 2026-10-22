import React, { useState, useRef, useEffect } from "react";
import {
  RESOURCE_CATEGORIES,
  getCategoryBadge,
  getCategory,
  matchesCategory,
} from "../constants/categories";

/**
 * CategoryDropdown Component
 *
 * Displays the shortened/abbreviated category name when selected (compact trigger),
 * but opens a floating menu displaying the FULL category titles when clicked.
 *
 * Props:
 * - id: string
 * - value: string (full category title, short name, ID, or "All Categories" / "")
 * - onChange: (categoryFullNameOrAll: string) => void
 * - isFilter: boolean (default: false). If true, includes "All Categories".
 * - variant: "filter-rounded" | "filter-box" | "filter-pill" | "modal"
 * - placeholder: string (default: isFilter ? "All Categories" : "Select Category")
 * - disabled: boolean
 * - className: string (optional extra classes on trigger)
 * - align: "left" | "right" | "auto" (default: "auto")
 */
export default function CategoryDropdown({
  id = "category-dropdown",
  value = "",
  onChange,
  isFilter = false,
  variant = "filter-rounded",
  placeholder,
  disabled = false,
  className = "",
  align = "auto",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Outside click to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Escape key to close
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Determine display label for trigger (ALWAYS SHORT / ABBREVIATED)
  const isAll = isFilter && (!value || value === "All Categories" || value === "All");
  const defaultPlaceholder = isFilter ? "All Categories" : "Select Category";
  const effectivePlaceholder = placeholder || defaultPlaceholder;

  let displayLabel = effectivePlaceholder;
  if (!isAll && value) {
    displayLabel = getCategoryBadge(value);
  } else if (isAll) {
    displayLabel = "All Categories";
  }

  const isPlaceholderState = !isFilter && !value;

  const handleSelect = (categoryValue) => {
    if (onChange) {
      onChange(categoryValue);
    }
    setIsOpen(false);
  };

  // Trigger styling according to variant
  let triggerClasses = "";
  if (variant === "filter-rounded") {
    // User Catalog style
    triggerClasses =
      "border border-[#d3d3d3] rounded-xl px-2.5 py-1.5 text-xs bg-[#f7f3f3] text-[#222222] font-medium hover:border-[#a12f2f] focus:ring-2 focus:ring-[#a12f2f] focus:outline-none";
  } else if (variant === "filter-box") {
    // SelectItem request flow style
    triggerClasses =
      "border border-[#d3d3d3] rounded-lg px-2.5 py-1 text-xs bg-white text-gray-800 hover:border-[#550000] focus:ring-1 focus:ring-[#550000] focus:outline-none";
  } else if (variant === "filter-pill") {
    // Admin EditCatalog toolbar style
    triggerClasses =
      "border border-[#d3d3d3] rounded-full px-3 py-1.5 text-xs bg-white text-[#222222] hover:border-[#550000] focus:border-[#550000] focus:outline-none";
  } else if (variant === "modal") {
    // Admin Edit / Add Resource modal style
    triggerClasses =
      "w-full bg-transparent text-base font-bold text-[#111111] focus:outline-none py-0.5";
  }

  // Calculate alignment: right-align when requested or inside modal variant
  const isRightAligned = align === "right" || (align === "auto" && variant === "modal");
  const alignmentClass = isRightAligned ? "right-0 left-auto" : "left-0";

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${
        variant === "modal" ? "w-full" : ""
      }`}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex items-center justify-between gap-1.5 transition-all select-none cursor-pointer ${triggerClasses} ${className}`}
      >
        <span
          className={`truncate ${
            isPlaceholderState ? "text-[#888888] font-normal" : ""
          }`}
          title={isAll ? "All Categories" : getCategory(value)?.full || displayLabel}
        >
          {displayLabel}
        </span>
        <svg
          className={`w-3.5 h-3.5 text-[#550000] flex-shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Floating Menu displaying FULL names */}
      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={id}
          className={`absolute ${alignmentClass} mt-1.5 min-w-[280px] sm:min-w-[360px] md:min-w-[420px] max-w-[calc(100vw-32px)] bg-white rounded-2xl border border-[#d3d3d3] shadow-2xl z-50 py-1.5 overflow-hidden animate-fade-in max-h-72 overflow-y-auto`}
        >
          {/* Header prompt */}
          <div className="px-3.5 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#888888] border-b border-[#f0f0f0]">
            Research Categories
          </div>

          {/* "All Categories" option for filters */}
          {isFilter && (
            <button
              type="button"
              role="option"
              aria-selected={isAll}
              onClick={() => handleSelect("All Categories")}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer border-b border-[#f5f5f5] ${
                isAll
                  ? "bg-[#550000]/10 text-[#550000] font-bold"
                  : "text-[#222222] hover:bg-[#550000]/5 hover:text-[#550000]"
              }`}
            >
              <span>All Categories</span>
              {isAll && (
                <svg
                  className="w-4 h-4 text-[#550000]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          )}

          {/* Fallback for existing resource with legacy/custom category not in official list */}
          {value && !isFilter && !RESOURCE_CATEGORIES.some((c) => matchesCategory(value, c.id)) && (
            <button
              type="button"
              role="option"
              aria-selected={true}
              onClick={() => handleSelect(value)}
              className="w-full text-left px-3.5 py-2.5 flex items-start justify-between gap-3 bg-[#550000]/10 text-[#550000] cursor-pointer border-b border-[#f0f0f0]"
            >
              <div className="flex-1 min-w-0">
                <div className="text-xs sm:text-sm font-semibold leading-snug">
                  {value}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200 text-gray-700">
                    Current Value
                  </span>
                </div>
              </div>
              <svg
                className="w-4 h-4 text-[#550000] flex-shrink-0 mt-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
          )}

          {/* 5 Official Categories showing FULL NAMES */}
          {RESOURCE_CATEGORIES.map((cat) => {
            const isSelected = matchesCategory(value, cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(cat.full)}
                className={`w-full text-left px-3.5 py-2.5 flex items-start justify-between gap-3 transition-colors cursor-pointer border-b border-[#f9f9f9] last:border-b-0 ${
                  isSelected
                    ? "bg-[#550000]/10 text-[#550000]"
                    : "text-[#222222] hover:bg-[#550000]/5 hover:text-[#550000]"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-semibold leading-snug">
                    {cat.full}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20">
                      {cat.short}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <svg
                    className="w-4 h-4 text-[#550000] flex-shrink-0 mt-0.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
