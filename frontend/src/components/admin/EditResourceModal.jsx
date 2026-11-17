import { notifyError } from "../../services/adminNotifications";
import { useState, useEffect } from "react";

/**
 * EditResourceModal Component
 *
 * Pop-up modal for editing an existing learning resource.
 * Adheres strictly to the UI specifications:
 * - Read-only ID field
 * - Pure white Save button with red border outline & black text
 * - Bright red pill Remove button with trash can icon and confirmation prompt
 * - Capsule pod styling for all inputs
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
    title: "",
    authors: "",
    year: "",
    course: "BSCS",
    category: "",
    abstract: "",
    isAvailable: true,
  });

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const busy = deleting || saving;

  useEffect(() => {
    if (resource) {
      // Reset the editable draft when the selected catalog item changes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        id: resource.id || "",
        title: resource.title || "",
        authors: resource.authors || "",
        year: resource.year || "",
        course: resource.course || "BSCS",
        category: resource.category || "",
        abstract: resource.abstract || "",
        isAvailable: resource.isAvailable ?? true,
      });
      setConfirmDelete(false);
    }
  }, [resource, isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !busy) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, busy]);

  if (!isOpen || !resource) return null;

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
      await onSave(formData);
      onClose();
    } catch (error) {
      notifyError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = () => {
    setConfirmDelete(true);
  };

  const handleConfirmDelete = async () => {
    if (busy) return;
    setDeleting(true);

    try {
      await onDelete(formData.id);
      onClose();
    } catch (error) {
      notifyError(
        error.message || "Failed to remove the item. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setConfirmDelete(false);
  };

  return (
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
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-4xl w-full p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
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
              Edit the equipment based on name, model, and quantity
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
            {/* 1. Title Capsule */}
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

            {/* 2. Author(s) & Publication Year (2-Column Grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Author(s) pod */}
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

              {/* Publication Year pod */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="edit-year"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Publication Year:
                </label>
                <input
                  id="edit-year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => handleChange("year", e.target.value)}
                  placeholder="e.g., 2025"
                  className="w-full bg-transparent text-base font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>
            </div>

            {/* 3. Metadata Row (ID, Course, Category) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* ID Field (Read-only / cannot be modified) */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent opacity-90 transition-all">
                <label
                  htmlFor="edit-id"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  ID:
                </label>
                <input
                  id="edit-id"
                  type="text"
                  value={formData.id}
                  readOnly
                  disabled
                  className="w-full text-base font-bold text-[#666666] font-mono cursor-not-allowed select-none bg-transparent focus:outline-none"
                  title="Resource ID cannot be modified"
                />
              </div>

              {/* Course Field */}
              <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
                <label
                  htmlFor="edit-course"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Course:
                </label>
                <select
                  id="edit-course"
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
                  htmlFor="edit-category"
                  className="text-xs font-semibold text-[#222222] block mb-1"
                >
                  Category:
                </label>
                <input
                  id="edit-category"
                  type="text"
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  placeholder="e.g., AI / ML"
                  className="w-full text-base font-bold text-[#111111] bg-transparent focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
                />
              </div>
            </div>

            {/* 4. Abstract Capsule Pod */}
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

            {/* Delete Confirmation Alert Banner (if triggered) */}
            {confirmDelete && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-center gap-2 text-xs text-red-800 font-medium">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>
                    Are you sure you want to remove this resource permanently?
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleCancelDelete}
                    disabled={busy}
                    className="px-3 py-1 text-xs text-[#444444] hover:bg-white rounded-full transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={busy}
                    className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white font-bold rounded-full transition-colors cursor-pointer"
                  >
                    {deleting ? "Removing…" : "Yes, Remove"}
                  </button>
                </div>
              </div>
            )}

            {/* ── Modal Action Buttons (Footer Row) ── */}
            <div className="flex items-center justify-between pt-4 mt-2">
              {/* Left Action — Remove Button */}
              <button
                type="button"
                onClick={handleDeleteClick}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                title="Remove this resource"
              >
                {/* Trash can icon */}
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
                  className="bg-white border-2 border-black text-black hover:bg-neutral-100 text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
