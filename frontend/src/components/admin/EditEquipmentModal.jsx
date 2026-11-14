import { notifyError } from '../../services/adminNotifications';
import { useState, useEffect } from 'react';

/**
 * EditEquipmentModal Component
 *
 * Pop-up modal for editing equipment details and managing its models,
 * specifications, and quantities.
 *
 * Revisions incorporated:
 * - Equipment category field added (editable)
 * - Description font size made smaller
 * - Model card fields formatted as:
 *     MODEL CODE:
 *     MODEL NAME:
 *     Specification:
 *     Quantity:
 * - Quantity stepper capsule made unwidened, compact, and small (w-28)
 * - Retains strict white button with red border for Save Changes
 * - Retains bright red pill Remove button with trash icon & confirmation banner
 */
export default function EditEquipmentModal({
  isOpen,
  equipment,
  onClose,
  onSave,
  onDelete,
  onDeleteModel,
  onToggleAvailability,
}) {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Audio / Visual',
    description: '',
    models: [],
  });

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);
  const busy = deleting || saving || availabilitySaving;
  const [confirmModelRemoval, setConfirmModelRemoval] = useState(null);

  // Synchronize state whenever equipment prop updates or modal opens
  useEffect(() => {
    if (equipment) {
      // Reset the editable draft when the selected catalog item changes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        id: equipment.id || '',
        name: equipment.name || '',
        category: equipment.category || 'Audio / Visual',
        description: equipment.description || '',
        models: Array.isArray(equipment.models)
          ? equipment.models.map((m) => ({
              id: m.id || `m-${Math.random().toString(36).substring(2, 9)}`,
              available: m.available,
              availableQuantity: m.availableQuantity,
              modelCode: m.modelCode || m.code || '',
              name: m.name || m.modelCode || m.code || '',
              specification: m.specification || m.specs || '',
              quantity:
                typeof m.quantity === 'number'
                  ? m.quantity
                  : Number(m.totalUnits || m.availableUnits || 1),
            }))
          : [],
      });
      setConfirmDelete(false);
      setConfirmModelRemoval(null);

    }
  }, [equipment, isOpen]);

  // Keyboard accessibility: Close on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !busy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, busy]);

  if (!isOpen || !equipment) return null;

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddModel = () => {
    const newId = `m-${Date.now()}`;
    const newModel = {
      id: newId,
      modelCode: '',
      name: '',
      specification: '',
      quantity: 1,
    };
    setFormData((prev) => ({
      ...prev,
      models: [...prev.models, newModel],
    }));
  };

  const handleDeleteModel = async (model) => {
    if (busy) return;
    if (Number.isSafeInteger(model.id) && formData.models.filter((item) => Number.isSafeInteger(item.id)).length === 1) {
      notifyError('Use Remove all models to delete the final saved model in this equipment group.');
      return;
    }
    setDeleting(true);
    try {
      if (Number.isSafeInteger(model.id)) await onDeleteModel(model);
      setFormData((prev) => ({ ...prev, models: prev.models.filter((item) => item.id !== model.id) }));
      setConfirmModelRemoval(null);
    } catch (error) {
      notifyError(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleModelFieldChange = (modelId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      models: prev.models.map((m) => {
        if (m.id === modelId) {
          return { ...m, [field]: value };
        }
        return m;
      }),
    }));
  };

  const handleToggleAvailability = async (model) => {
    if (busy || !onToggleAvailability || !Number.isSafeInteger(model.id)) return;
    setAvailabilitySaving(true);
    try {
      const response = await onToggleAvailability(model);
      const available = response?.data?.data?.available;
      if (typeof available === 'boolean') handleModelFieldChange(model.id, 'available', available);
    } catch (error) {
      notifyError(error.message);
    } finally {
      setAvailabilitySaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!formData.name.trim()) {
      notifyError('Please provide an Equipment Name.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...formData,
        name: formData.name.trim(),
        category: formData.category || 'Audio / Visual',
        description: formData.description.trim(),
        models: formData.models.map((m) => ({
          ...m,
          modelCode: m.modelCode?.trim() || '',
          name: m.name?.trim() || m.modelCode?.trim() || 'Standard Model',
          specification: m.specification?.trim() || '',
          quantity: Math.max(0, Number(m.quantity) || 0),
        })),
      });
      onClose();
    } catch (error) {
      notifyError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (busy) return;
    setDeleting(true);

    try {
      await onDelete(formData.id);
      onClose();
    } catch (error) {
      notifyError(error.message || 'Failed to remove the item. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={() => { if (!busy) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-equipment-modal-title"
    >
      {/* Modal Surface */}
      <div
        className="bg-white rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-3xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Modal Header ── */}
        <div className="flex items-start justify-between pb-4 border-b border-[#f0f0f0]">
          <div>
            <h2
              id="edit-equipment-modal-title"
              className="text-xl font-bold text-[#550000] flex items-center gap-2"
            >
              {/* Pencil Edit Icon */}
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
              <span>Edit Equipment Details</span>
            </h2>
            <p className="text-xs text-[#666666] mt-1">
              Modify equipment information, manage models, specifications, and inventory quantities.
            </p>
          </div>

          {/* Close button (✕) */}
          <button
            type="button"
            onClick={() => { if (!busy) onClose(); }}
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
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <fieldset disabled={busy} className="contents">
          {/* 1. Primary Information Fields (Equipment Name & Editable Category) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Equipment Name */}
            <div className="sm:col-span-2 bg-[#f4f4f4] rounded-2xl p-3 sm:p-3.5 border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="eq-name"
                className="text-xs font-semibold text-[#666666] block mb-1"
              >
                Equipment Name:
              </label>
              <input
                id="eq-name"
                type="text"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="e.g., Projector, Smart TV, Interactive Board"
                className="w-full bg-transparent text-base sm:text-lg font-bold text-[#111111] focus:outline-none placeholder:text-[#999999] placeholder:font-normal"
                required
              />
            </div>

            {/* Category (Editable) */}
            <div className="sm:col-span-1 bg-[#f4f4f4] rounded-2xl p-3 sm:p-3.5 border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="eq-category"
                className="text-xs font-semibold text-[#666666] block mb-1"
              >
                Category:
              </label>
              <select
                id="eq-category"
                value={formData.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                className="w-full bg-transparent text-sm sm:text-base font-bold text-[#111111] focus:outline-none cursor-pointer"
              >
                <option value="Audio / Visual">Audio / Visual</option>
                <option value="Furniture">Furniture</option>
                <option value="Cable & Power">Cable & Power</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          {/* Description (Smaller text size as requested) */}
          <div>
            <label
              htmlFor="eq-description"
              className="text-xs font-semibold text-[#666666] block mb-1"
            >
              Description:
            </label>
            <textarea
              id="eq-description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Provide a concise summary of the equipment's purpose and usage..."
              className="w-full bg-[#f4f4f4] rounded-2xl p-3 text-xs sm:text-sm font-normal text-[#333333] focus:outline-none resize-none h-20 border border-transparent focus:border-[#550000]/40 transition-all placeholder:text-[#999999] leading-relaxed"
            />
          </div>

          {/* 2. Models, Specification & Quantity Section */}
          <div>
            {/* Section Header */}
            <div className="flex justify-between items-center mb-3 mt-4">
              <span className="text-sm font-bold text-[#222222] uppercase tracking-wider">
                Models, Specifications & Quantities
              </span>
              <button
                type="button"
                onClick={handleAddModel}
                className="bg-[#550000]/10 hover:bg-[#550000] text-[#550000] hover:text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-2xs"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Model</span>
              </button>
            </div>

            {/* Model Card List */}
            <div className="space-y-3">
              {formData.models.length > 0 ? (
                formData.models.map((model, index) => (
                  <div
                    key={model.id || index}
                    className="bg-[#f4f4f4] border border-[#d3d3d3] rounded-2xl p-4 flex flex-col gap-3 transition-all relative"
                  >
                    {/* Top row: Model Tag & Remove Button */}
                    <div className="flex items-center justify-between pb-2 border-b border-[#d3d3d3]">
                      <span className="text-xs sm:text-sm font-bold text-[#550000]">
                        Model #{index + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(model.available)}
                          aria-label={`Toggle availability for ${model.name || model.modelCode || `model ${index + 1}`}`}
                          disabled={busy || !Number.isSafeInteger(model.id)}
                          onClick={() => handleToggleAvailability(model)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#444444] disabled:opacity-50"
                        >
                          <span className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${model.available ? 'bg-[#550000]' : 'bg-[#b8b8b8]'}`}>
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${model.available ? 'translate-x-4' : 'translate-x-0.5'}`} />
                          </span>
                          {model.available ? 'Available' : 'Unavailable'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmModelRemoval(model.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-0.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
                          title="Remove Model"
                          aria-label={`Remove model ${index + 1}`}
                        >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                        <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    {confirmModelRemoval === model.id && (
                      <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs">
                        <p className="mb-2">Remove this model? Models linked to request history cannot be removed.</p>
                        <div className="flex gap-3">
                          <button type="button" disabled={busy} onClick={() => setConfirmModelRemoval(null)} className="rounded-lg border px-3 py-2">Keep model</button>
                          <button type="button" disabled={busy} onClick={() => handleDeleteModel(model)} className="rounded-lg bg-red-700 px-3 py-2 text-white disabled:opacity-50">{deleting ? 'Removing...' : 'Confirm removal'}</button>
                        </div>
                      </div>
                    )}
                    {/* Row 1: Model Code (narrower) & Model Name (wider) */}
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-[#555555] block mb-1">
                          Model Code
                        </label>
                        <input
                          type="text"
                          value={model.modelCode || ''}
                          onChange={(e) =>
                            handleModelFieldChange(
                              model.id,
                              'modelCode',
                              e.target.value
                            )
                          }
                          placeholder="e.g., PRJ-2026-A"
                          className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-bold text-[#111111] focus:outline-none focus:border-[#550000] transition-colors"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="text-xs font-bold text-[#555555] block mb-1">
                          Model Name
                        </label>
                        <input
                          type="text"
                          value={model.name || ''}
                          onChange={(e) =>
                            handleModelFieldChange(
                              model.id,
                              'name',
                              e.target.value
                            )
                          }
                          placeholder="e.g., Epson EB-X06 3LCD Projector"
                          className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-bold text-[#111111] focus:outline-none focus:border-[#550000] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Row 2: Specification (single-line on left) & Quantity (stepper on right) */}
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                      {/* Specification */}
                      <div className="flex-1 w-full">
                        <label className="text-xs font-semibold text-[#555555] block mb-1">
                          Specification
                        </label>
                        <input
                          type="text"
                          value={model.specification || ''}
                          onChange={(e) =>
                            handleModelFieldChange(
                              model.id,
                              'specification',
                              e.target.value
                            )
                          }
                          placeholder="e.g., 3600 Lumens, XGA Resolution, HDMI/VGA"
                          className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-semibold text-[#222222] focus:outline-none focus:border-[#550000] transition-colors h-[38px]"
                        />
                      </div>

                      {/* Quantity */}
                      <div className="shrink-0 w-full sm:w-auto">
                        <label className="text-xs font-semibold text-[#555555] block mb-1">
                          Quantity
                        </label>
                        <div className="inline-flex items-center w-28 bg-white border border-[#d3d3d3] rounded-xl overflow-hidden shadow-2xs h-[38px]">
                          <button
                            type="button"
                            onClick={() =>
                              handleModelFieldChange(
                                model.id,
                                'quantity',
                                Math.max(0, (Number(model.quantity) || 0) - 1)
                              )
                            }
                            className="w-8 h-full flex items-center justify-center text-base font-bold text-[#550000] hover:bg-[#f7f3f3] active:bg-[#e8e4e4] transition-colors cursor-pointer select-none"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={model.quantity}
                            onChange={(e) =>
                              handleModelFieldChange(
                                model.id,
                                'quantity',
                                Math.max(0, parseInt(e.target.value, 10) || 0)
                              )
                            }
                            className="w-12 h-full text-xs font-bold text-center text-[#111111] focus:outline-none border-x border-[#d3d3d3]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleModelFieldChange(
                                model.id,
                                'quantity',
                                (Number(model.quantity) || 0) + 1
                              )
                            }
                            className="w-8 h-full flex items-center justify-center text-base font-bold text-[#550000] hover:bg-[#f7f3f3] active:bg-[#e8e4e4] transition-colors cursor-pointer select-none"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center bg-[#f9f9f9] border border-dashed border-[#d3d3d3] rounded-2xl">
                  <p className="text-xs font-medium text-[#666666]">
                    No models registered yet for this equipment.
                  </p>
                  <button
                    type="button"
                    onClick={handleAddModel}
                    className="mt-2 text-xs font-bold text-[#550000] hover:underline cursor-pointer"
                  >
                    + Add the first model
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Delete Confirmation Alert Banner (if triggered) */}
          {confirmDelete && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in mt-3">
              <div className="flex items-center gap-2 text-xs text-red-800 font-medium">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="shrink-0"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>Are you sure you want to delete this equipment item and all its models permanently?</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                  className="px-3 py-1 text-xs text-[#444444] hover:bg-white rounded-full transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={busy}
                  className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white font-bold rounded-full transition-colors cursor-pointer shadow-xs"
                >
                  {deleting ? 'Removing…' : 'Yes, remove all models'}
                </button>
              </div>
            </div>
          )}

          {/* ── Modal Footer Actions ── */}
          <div className="flex items-center justify-between pt-6 border-t border-[#d3d3d3] mt-6">
            {/* Left Action — Delete Equipment Button */}
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-sm transition-all cursor-pointer"
              title="Permanently remove all models in this equipment group"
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
              <span>Remove all models</span>
            </button>

            {/* Right Action Group */}
            <div className="flex items-center gap-3">
              {/* Cancel Button */}
              <button
                type="button"
                onClick={() => { if (!busy) onClose(); }}
                className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer"
              >
                Cancel
              </button>

              {/* Save Changes Button (Pure white bg, black border outline, black bold text) */}
              <button
                type="submit"
                disabled={busy}
                className="bg-white border-2 border-black text-black hover:bg-neutral-100 text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
