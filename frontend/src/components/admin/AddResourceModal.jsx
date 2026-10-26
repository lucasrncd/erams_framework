import React, { useState, useEffect } from 'react';
import { RESOURCE_CATEGORIES } from '../../constants/categories';
import CategoryDropdown from '../CategoryDropdown';

/**
 * AddResourceModal Component
 *
 * Pop-up modal for adding a new learning resource.
 * Strict specifications:
 * - Read-only / auto-assigned ID field with placeholder "Resource's ID"
 * - Course dropdown with BSCS, BSIT, BSIS options
 * - Category select dropdown with 5 official categories
 * - Dark maroon Save button: bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full
 * - Outline Cancel button
 * - No Remove button in footer
 */
export default function AddResourceModal({ isOpen, onClose, onAdd }) {
  const [formData, setFormData] = useState({
    title: '',
    authors: '',
    year: new Date().getFullYear().toString(),
    course: 'BSCS',
    category: '',
    abstract: '',
  });

  const [showCodeTooltip, setShowCodeTooltip] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: '',
        authors: '',
        year: new Date().getFullYear().toString(),
        course: 'BSCS',
        category: '',
        abstract: '',
      });
      setShowCodeTooltip(false);
    }
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please add a title for the learning resource.');
      return;
    }
    if (!formData.category.trim()) {
      alert('Please select a category for the learning resource.');
      return;
    }

    onAdd({
      ...formData,
      title: formData.title.trim(),
      authors: formData.authors.trim() || 'Unknown Author',
      year: formData.year.trim() || new Date().getFullYear().toString(),
      category: formData.category.trim() || RESOURCE_CATEGORIES[0].full,
      course: formData.course || 'BSCS',
      abstract: formData.abstract.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={onClose}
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
            onClick={onClose}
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
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Add the learning resource title"
              required
              className="w-full bg-transparent text-base sm:text-lg font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
            />
          </div>

          {/* 2. Author(s) & Category (2 Columns — Category swapped above Year) */}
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
                onChange={(e) => handleChange('authors', e.target.value)}
                placeholder="Add the learning resource authors"
                className="w-full bg-transparent text-base font-normal text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
              />
            </div>

            {/* Category Field (Swapped with Publication Year to appear on top) */}
            <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="add-category"
                className="text-xs font-semibold text-[#222222] block mb-1"
              >
                Category:
              </label>
              <CategoryDropdown
                id="add-category"
                value={formData.category}
                onChange={(val) => handleChange('category', val)}
                variant="modal"
                isFilter={false}
                placeholder="Select Category"
              />
            </div>
          </div>

          {/* 3. Metadata Row: strictly Resource Code -> Year -> Course */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* 1. Resource Code (Uneditable auto-assigned field with hover/type tooltip) */}
            <div
              className="relative group p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent opacity-90 transition-all cursor-not-allowed"
              onMouseEnter={() => setShowCodeTooltip(true)}
              onMouseLeave={() => setShowCodeTooltip(false)}
            >
              {/* Floating Tooltip Bubble */}
              <div
                role="tooltip"
                className={`absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-30 whitespace-nowrap bg-black/85 text-white text-xs px-2.5 py-1 rounded-md shadow-md pointer-events-none transition-all duration-150 ${
                  showCodeTooltip
                    ? 'opacity-100 visible -translate-y-0.5'
                    : 'opacity-0 invisible translate-y-0.5'
                } group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible`}
              >
                The code will be automatically assigned
                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-black/85" />
              </div>

              <label
                htmlFor="add-id"
                className="text-xs font-semibold text-[#222222] block mb-1 cursor-not-allowed select-none"
              >
                Resource Code:
              </label>
              <input
                id="add-id"
                type="text"
                readOnly
                placeholder="Code will be automatically assigned"
                value=""
                onFocus={() => setShowCodeTooltip(true)}
                onBlur={() => setShowCodeTooltip(false)}
                onKeyDown={() => setShowCodeTooltip(true)}
                className="w-full text-xs sm:text-sm font-semibold text-[#888888] bg-transparent cursor-not-allowed select-none font-mono focus:outline-none placeholder:font-normal placeholder:text-[#999999] placeholder:text-xs"
                title="The code will be automatically assigned"
              />
            </div>

            {/* 2. Year (Publication Year moved below) */}
            <div className="p-3.5 sm:p-4 bg-[#f4f4f4] rounded-2xl border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="add-year"
                className="text-xs font-semibold text-[#222222] block mb-1"
              >
                Year:
              </label>
              <input
                id="add-year"
                type="number"
                value={formData.year}
                onChange={(e) => handleChange('year', e.target.value)}
                placeholder="Add the learning resource year"
                className="w-full bg-transparent text-base font-bold text-[#111111] focus:outline-none placeholder:font-normal placeholder:text-[#999999]"
              />
            </div>

            {/* 3. Course Dropdown */}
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
                onChange={(e) => handleChange('course', e.target.value)}
                className="w-full text-base font-bold text-[#111111] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="BSCS">BSCS</option>
                <option value="BSIT">BSIT</option>
                <option value="BSIS">BSIS</option>
              </select>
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
              onChange={(e) => handleChange('abstract', e.target.value)}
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
              onClick={onClose}
              className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer"
            >
              Cancel
            </button>

            {/* Save Button (Dark maroon pill button) */}
            <button
              type="submit"
              className="bg-[#550000] hover:bg-[#3a0000] text-white text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
