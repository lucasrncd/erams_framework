import { notifyError } from "../../services/adminNotifications";
import { useState, useEffect, useRef } from "react";
import { RESOURCE_CATEGORIES } from "../../constants/categories";

const CATEGORY_OPTIONS = RESOURCE_CATEGORIES.map((category) => category.full);
const COURSE_OPTIONS = ["BSCS", "BSIT", "BSIS"];
const YEAR_OPTIONS = ["2026", "2025", "2024", "2023", "2022"];

/**
 * AddResourceModal Component
 *
 * Pop-up modal for adding a new learning resource.
 * - Width: max-w-3xl w-full
 * - Row 1: Title (full width)
 * - Row 2: Author(s) (left) & Category (right, dropdown with 5 options)
 * - Row 3: ID Code (left, disabled with placeholder "Auto-assigned on save") &
 *          Publication Year (middle) & Course (right, dropdown)
 * - Row 4: Abstract
 * - Dark maroon Save button, outline Cancel button
 */
export default function AddResourceModal({ isOpen, onClose, onAdd }) {
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const close = () => {
    if (!savingRef.current) onClose();
  };

  const [formData, setFormData] = useState({
    title: "",
    authors: "",
    year: new Date().getFullYear().toString(),
    course: "BSCS",
    category: CATEGORY_OPTIONS[0],
    abstract: "",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: "",
        authors: "",
        year: new Date().getFullYear().toString(),
        course: "BSCS",
        category: CATEGORY_OPTIONS[0],
        abstract: "",
      });
    }
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !savingRef.current) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    if (!formData.title.trim()) {
      notifyError("Please add a title for the learning resource.");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      await onAdd({
        title: formData.title.trim(),
        authors: formData.authors.trim() || "Unknown Author",
        year: Number(formData.year.trim()) || new Date().getFullYear(),
        category: formData.category || CATEGORY_OPTIONS[0],
        course: formData.course || "BSCS",
        abstract: formData.abstract.trim(),
      });
      onClose();
    } catch (error) {
      notifyError(error.message || "Unable to save resource. Please try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-resource-title"
    >
      {/* Modal Card */}
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-3xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
          <div>
            <h2
              id="add-resource-title"
              className="text-xl font-bold text-[#550000] flex items-center gap-2"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#550000] flex-shrink-0"
                aria-hidden="true"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add Learning Resources</span>
            </h2>
            <p className="text-xs text-[#666666] mt-1">
              Add new learning resource title, authors, category, year, course, and abstract.
            </p>
          </div>

          {/* Close button (✕) */}
          <button
            type="button"
            disabled={saving}
            onClick={close}
            className="text-[#666666] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#f0f0f0] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <svg
              width="20"
              height="20"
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

        {/* ── Form Body ── */}
        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <fieldset disabled={saving} className="contents">
            {/* Row 1: Title (Full width capsule pod) */}
            <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="add-title"
                className="text-xs font-semibold text-[#222222] block mb-1"
              >
                Title:
              </label>
              <input
                id="add-title"
                type="text"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Add the learning resource title"
                required
                className="w-full bg-transparent text-base sm:text-lg font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
              />
            </div>

            {/* Row 2 (2-Column Grid): Author(s) (Left) & Category (Right) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Left Column: Author(s) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="add-authors"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Author(s):
                </label>
                <input
                  id="add-authors"
                  type="text"
                  value={formData.authors}
                  onChange={(e) => handleChange("authors", e.target.value)}
                  placeholder="Add the learning resource authors"
                  className="w-full bg-transparent text-base font-normal text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>

              {/* Right Column: Category (Styled Dropdown) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all relative min-w-0">
                <label
                  htmlFor="add-category"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Category:
                </label>
                <div className="relative min-w-0">
                  <select
                    id="add-category"
                    value={formData.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none truncate"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#444444]">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3 (3-Column Grid): ID Code, Publication Year, Course */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Left Column: ID Code (read-only, placeholder "Auto-assigned on save") */}
              <div className="group relative p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent opacity-95 transition-all">
                <label
                  htmlFor="add-id-code"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  ID Code:
                </label>
                <input
                  id="add-id-code"
                  type="text"
                  disabled
                  readOnly
                  placeholder="Auto-assigned on save"
                  value=""
                  className="w-full text-base font-bold text-[#888888] bg-transparent cursor-not-allowed font-mono focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                  title="ID Code is automatically assigned upon creation"
                />
                <div className="pointer-events-none absolute -top-8 left-4 hidden group-hover:flex items-center px-2.5 py-1 text-[11px] font-medium text-white bg-neutral-800 rounded-md shadow-lg whitespace-nowrap z-10 transition-opacity">
                  ID Code is auto-assigned upon creation
                </div>
              </div>

              {/* Middle Column: Publication Year */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all relative min-w-0">
                <label
                  htmlFor="add-year"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Publication Year:
                </label>
                <div className="relative min-w-0">
                  <select
                    id="add-year"
                    value={formData.year}
                    onChange={(e) => handleChange("year", e.target.value)}
                    className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none"
                  >
                    {YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#444444]">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Right Column: Course (Styled Dropdown) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all relative min-w-0">
                <label
                  htmlFor="add-course"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Course:
                </label>
                <div className="relative min-w-0">
                  <select
                    id="add-course"
                    value={formData.course}
                    onChange={(e) => handleChange("course", e.target.value)}
                    className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none"
                  >
                    {COURSE_OPTIONS.map((crs) => (
                      <option key={crs} value={crs}>
                        {crs}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#444444]">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 4: Abstract Capsule Pod */}
            <div>
              <label
                htmlFor="add-abstract"
                className="text-xs font-semibold text-[#222222] mb-1 block"
              >
                Abstract:
              </label>
              <textarea
                id="add-abstract"
                value={formData.abstract}
                onChange={(e) => handleChange("abstract", e.target.value)}
                placeholder="Add the learning resource abstract here..."
                rows={4}
                className="w-full bg-[#f4f4f4] rounded-2xl p-4 text-sm font-normal leading-relaxed text-[#222222] focus:outline-none resize-none h-36 border border-transparent focus:border-[#550000]/40 transition-all placeholder:font-normal placeholder:text-[#999999]"
              />
            </div>

            {/* ── Modal Footer Buttons ── */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f0f0f0] mt-2">
              <button
                type="button"
                disabled={saving}
                onClick={close}
                className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <svg
                      className="animate-spin h-3.5 w-3.5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
