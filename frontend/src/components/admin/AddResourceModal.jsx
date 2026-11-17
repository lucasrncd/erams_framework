import { notifyError } from "../../services/adminNotifications";
import { useState, useEffect, useRef } from "react";

/**
 * AddResourceModal Component
 *
 * Pop-up modal for adding a new learning resource.
 * Strict specifications:
 * - Read-only / auto-assigned ID field with placeholder "Resource's ID"
 * - Course dropdown with BSCS, BSIT, BSIS options
 * - Category placeholder "e.g: AI / ML"
 * - Dark maroon Save button: bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full
 * - Outline Cancel button
 * - No Remove button in footer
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
    category: "",
    abstract: "",
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset the draft whenever the add dialog opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        title: "",
        authors: "",
        year: new Date().getFullYear().toString(),
        course: "BSCS",
        category: "",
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
        ...formData,
        title: formData.title.trim(),
        authors: formData.authors.trim() || "Unknown Author",
        year: formData.year.trim() || new Date().getFullYear().toString(),
        category: formData.category.trim() || "General",
        course: formData.course || "BSCS",
        abstract: formData.abstract.trim(),
      });
      onClose();
    } catch (error) {
      notifyError(error.message || "Unable to save. Please try again.");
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
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-4xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
          <div>
            <h2
              id="add-resource-title"
              className="text-xl font-bold text-[#550000] flex items-center gap-2"
            >
              {/* Plus icon (+) */}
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
              Add learning resource here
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
        <form onSubmit={handleSave} className="mt-5">
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
            {/* 1. Title Capsule */}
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

            {/* 2. Author(s) & Publication Year (2 Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Author(s) */}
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

              {/* Publication Year */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="add-year"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Publication Year:
                </label>
                <input
                  id="add-year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleChange("year", e.target.value)}
                  placeholder="Add the learning resource year"
                  className="w-full bg-transparent text-base font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>
            </div>

            {/* 3. Inline Metadata Row (ID, Course, Category) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* ID Field (Cannot be modified, auto-assigned) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent opacity-90 transition-all">
                <label
                  htmlFor="add-id"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  ID:
                </label>
                <input
                  id="add-id"
                  type="text"
                  disabled
                  readOnly
                  placeholder="Resource's ID"
                  value=""
                  className="w-full text-base font-bold text-[#888888] bg-transparent cursor-not-allowed font-mono focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                  title="ID is auto-assigned upon creation"
                />
              </div>

              {/* Course Dropdown */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="add-course"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Course:
                </label>
                <select
                  id="add-course"
                  value={formData.course}
                  onChange={(e) => handleChange("course", e.target.value)}
                  className="w-full text-base font-bold text-[#111111] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="BSCS">BSCS</option>
                  <option value="BSIT">BSIT</option>
                  <option value="BSIS">BSIS</option>
                </select>
              </div>

              {/* Category Field */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="add-category"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Category:
                </label>
                <input
                  id="add-category"
                  type="text"
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  placeholder="e.g: AI / ML"
                  className="w-full text-base font-bold text-[#111111] bg-transparent focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>
            </div>

            {/* 4. Abstract Capsule */}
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
                className="w-full bg-[#f4f4f4] rounded-2xl p-4 text-sm font-normal leading-relaxed text-[#222222] focus:outline-none resize-none h-36 border border-transparent focus:border-[#550000]/40 placeholder:font-normal placeholder:text-[#999999] transition-all"
              />
            </div>

            {/* ── Modal Footer ── */}
            <div className="flex items-center justify-end gap-3 pt-4 mt-2 border-t border-[#f0f0f0]">
              {/* Cancel Button */}
              <button
                type="button"
                disabled={saving}
                onClick={close}
                className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer"
              >
                Cancel
              </button>

              {/* Save Button (Dark maroon pill button) */}
              <button
                type="submit"
                className="bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
