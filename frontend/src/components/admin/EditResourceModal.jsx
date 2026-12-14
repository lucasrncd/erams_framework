import { notifyError } from "../../services/adminNotifications";
import { useState, useEffect } from "react";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import { RESOURCE_CATEGORIES, getCategory } from "../../constants/categories";

const CATEGORY_OPTIONS = RESOURCE_CATEGORIES.map((category) => category.full);
const COURSE_OPTIONS = ["BSCS", "BSIT", "BSIS"];
const BASE_YEAR_OPTIONS = ["2026", "2025", "2024", "2023", "2022"];

/**
 * EditResourceModal Component
 *
 * Pop-up modal for editing an existing learning resource.
 * - Width: max-w-3xl w-full
 * - Subtitle: "Update learning resource title, authors, category, year, course, or abstract."
 * - Row 1: Title (full width)
 * - Row 2: Author(s) (left) & Category (right, dropdown)
 * - Row 3: ID Code (left, read-only with tooltip) & Publication Year (middle) & Course (right, dropdown)
 * - Row 4: Abstract
 * - Reusable ConfirmDeleteModal for secondary deletion confirmation
 */
export default function EditResourceModal({
  isOpen,
  resource,
  onClose,
  onSave,
  onDelete,
}) {
  const [formData, setFormData] = useState({
    id: "",
    resource_code: "",
    title: "",
    authors: "",
    year: "",
    course: "BSCS",
    category: CATEGORY_OPTIONS[0],
    abstract: "",
    isAvailable: true,
  });

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = deleting || saving;

  useEffect(() => {
    if (resource) {
      const rawCategory = String(resource.category || "").trim();
      const matchedCategory = getCategory(rawCategory);
      const normalizedCategory = matchedCategory?.full || rawCategory || CATEGORY_OPTIONS[0];

      const rawCourse = String(resource.course || "").trim().toUpperCase();
      const normalizedCourse = COURSE_OPTIONS.includes(rawCourse)
        ? rawCourse
        : (String(resource.course || "").trim() || "BSCS");

      const normalizedYear = String(resource.year ?? "").trim();

      setFormData({
        id: resource.resource_id || resource.id || "",
        resource_code: resource.resource_code || resource.resourceCode || "",
        title: resource.title || "",
        authors: resource.authors || "",
        year: normalizedYear,
        course: normalizedCourse,
        category: normalizedCategory,
        abstract: resource.abstract || "",
        isAvailable: resource.is_available ?? resource.isAvailable ?? true,
      });
      setShowConfirmDelete(false);
    }
  }, [resource, isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !busy && !showConfirmDelete) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, busy, showConfirmDelete]);

  if (!isOpen || !resource) return null;

  const categoryOptions = CATEGORY_OPTIONS.includes(formData.category)
    ? CATEGORY_OPTIONS
    : [formData.category, ...CATEGORY_OPTIONS].filter(Boolean);
  const courseOptions = COURSE_OPTIONS.includes(formData.course)
    ? COURSE_OPTIONS
    : [formData.course, ...COURSE_OPTIONS].filter(Boolean);
  const yearOptions = BASE_YEAR_OPTIONS.includes(String(formData.year))
    ? BASE_YEAR_OPTIONS
    : (formData.year ? [String(formData.year), ...BASE_YEAR_OPTIONS] : BASE_YEAR_OPTIONS);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!formData.title.trim()) {
      notifyError("Please provide a title for the resource.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        ...formData,
        resource_id: formData.id,
      });
      onClose();
    } catch (error) {
      notifyError(error.message || "Failed to update resource.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (busy) return;
    setDeleting(true);
    try {
      await onDelete(formData.id || resource.resource_id);
      setShowConfirmDelete(false);
      onClose();
    } catch (error) {
      notifyError(
        error.message || "Failed to remove the resource. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
        onClick={() => {
          if (!busy) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-resource-title"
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
                id="edit-resource-title"
                className="text-xl font-bold text-[#550000] flex items-center gap-2"
              >
                {/* Pencil edit icon */}
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#550000] flex-shrink-0"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                <span>Edit Learning Resources</span>
              </h2>
              <p className="text-xs text-[#666666] mt-1">
                Update learning resource title, authors, category, year, course, or abstract.
              </p>
            </div>

            {/* Close button (✕) */}
            <button
              type="button"
              onClick={() => {
                if (!busy) onClose();
              }}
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
            <fieldset disabled={busy} className="contents">
              {/* Row 1: Title (Full width capsule pod) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="edit-title"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Title:
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="Resource title"
                  required
                  className="w-full bg-transparent text-base sm:text-lg font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>

              {/* Row 2 (2-Column Grid): Author(s) (Left) & Category (Right) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Left Column: Author(s) */}
                <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                  <label
                    htmlFor="edit-authors"
                    className="text-xs font-semibold text-[#222222] block mb-1"
                  >
                    Author(s):
                  </label>
                  <input
                    id="edit-authors"
                    type="text"
                    value={formData.authors}
                    onChange={(e) => handleChange("authors", e.target.value)}
                    placeholder="e.g., Elijah Soriano, Janelle Aquino"
                    className="w-full bg-transparent text-base font-normal text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                  />
                </div>

                {/* Right Column: Category (Styled Dropdown) */}
                <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all relative min-w-0">
                  <label
                    htmlFor="edit-category"
                    className="text-xs font-semibold text-[#222222] block mb-1"
                  >
                    Category:
                  </label>
                  <div className="relative min-w-0">
                    <select
                      id="edit-category"
                      value={formData.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none truncate"
                    >
                      {categoryOptions.map((cat) => (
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
                {/* Left Column: ID Code (resource_code, read-only, hover tooltip) */}
                <div className="group relative p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent opacity-95 transition-all">
                  <label
                    htmlFor="edit-id-code"
                    className="text-xs font-semibold text-[#222222] block mb-1"
                  >
                    ID Code:
                  </label>
                  <input
                    id="edit-id-code"
                    type="text"
                    value={formData.resource_code || formData.id}
                    readOnly
                    disabled
                    className="w-full text-base font-bold text-[#666666] font-mono cursor-not-allowed select-none bg-transparent focus:outline-none"
                    title="ID Code cannot be modified"
                  />
                  {/* Subtle hover tooltip bubble */}
                  <div className="pointer-events-none absolute -top-8 left-4 hidden group-hover:flex items-center px-2.5 py-1 text-[11px] font-medium text-white bg-neutral-800 rounded-md shadow-lg whitespace-nowrap z-10 transition-opacity">
                    ID Code cannot be modified
                  </div>
                </div>

                {/* Middle Column: Publication Year */}
                <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all relative min-w-0">
                  <label
                    htmlFor="edit-year"
                    className="text-xs font-semibold text-[#222222] block mb-1"
                  >
                    Publication Year:
                  </label>
                  <div className="relative min-w-0">
                    <select
                      id="edit-year"
                      value={formData.year}
                      onChange={(e) => handleChange("year", e.target.value)}
                      className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none"
                    >
                      <option value="" disabled>
                        Select year
                      </option>
                      {yearOptions.map((yr) => (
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
                    htmlFor="edit-course"
                    className="text-xs font-semibold text-[#222222] block mb-1"
                  >
                    Course:
                  </label>
                  <div className="relative min-w-0">
                    <select
                      id="edit-course"
                      value={formData.course}
                      onChange={(e) => handleChange("course", e.target.value)}
                      className="w-full min-w-0 bg-transparent text-base font-bold text-[#111111] focus:outline-none cursor-pointer pr-10 appearance-none"
                    >
                      {courseOptions.map((crs) => (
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
                  htmlFor="edit-abstract"
                  className="text-xs font-semibold text-[#222222] mb-1 block"
                >
                  Abstract:
                </label>
                <textarea
                  id="edit-abstract"
                  value={formData.abstract}
                  onChange={(e) => handleChange("abstract", e.target.value)}
                  placeholder="Add the learning resource abstract here..."
                  rows={4}
                  className="w-full bg-[#f4f4f4] rounded-2xl p-4 text-sm font-normal leading-relaxed text-[#222222] focus:outline-none resize-none h-36 border border-transparent focus:border-[#550000]/40 transition-all placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>

              {/* ── Modal Action Buttons (Footer Row) ── */}
              <div className="flex items-center justify-between pt-4 mt-2">
                {/* Left Action — Remove Button */}
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(true)}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                  title="Remove this resource"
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
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                  <span>Remove</span>
                </button>

                {/* Right Action Group */}
                <div className="flex items-center gap-3">
                  {/* Cancel Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!busy) onClose();
                    }}
                    className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer"
                  >
                    Cancel
                  </button>

                  {/* Save Button (Pure white bg, black border outline, black text) */}
                  <button
                    type="submit"
                    disabled={busy}
                    className="bg-white border-2 border-black text-black hover:bg-neutral-100 text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </fieldset>
          </form>
        </div>
      </div>

      {/* Secondary Confirmation Modal for Deletion */}
      <ConfirmDeleteModal
        isOpen={showConfirmDelete}
        itemName={formData.title || "this resource"}
        itemType="resource"
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleting}
      />
    </>
  );
}
