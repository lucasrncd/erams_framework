import { notifyError } from '../../services/adminNotifications';
import { useState, useEffect, useRef } from 'react';

/**
 * AddEquipmentModal Component
 *
 * Pop-up modal for creating a new equipment entry with initial models,
 * specifications, and stock quantities.
 */
export default function AddEquipmentModal({ isOpen, onClose, onAdd }) {
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const close = () => { if (!savingRef.current) onClose(); };
  const [formData, setFormData] = useState({
    name: '',
    category: 'Audio / Visual',
    description: '',
    models: [
      {
        id: 'm-init-1',
        modelCode: '',
        name: '',
        specification: '',
        quantity: 1,
      },
    ],
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset the draft whenever the add dialog opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        name: '',
        category: 'Audio/Visual',
        description: '',
        models: [
          {
            id: `m-${Date.now()}`,
            modelCode: '',
            name: '',
            specification: '',
            quantity: 1,
          },
        ],
      });
    }
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !savingRef.current) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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

  const handleDeleteModel = (modelId) => {
    setFormData((prev) => ({
      ...prev,
      models: prev.models.filter((m) => m.id !== modelId),
    }));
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    if (!formData.name.trim()) {
      notifyError('Please provide an Equipment Name.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      await onAdd({
        ...formData,
        name: formData.name.trim(),
        category: formData.category || 'Audio/Visual',
        description: formData.description.trim(),
        models: formData.models
          .filter((m) => m.name.trim() || m.modelCode.trim() || m.specification.trim())
          .map((m) => ({
            ...m,
            modelCode: m.modelCode?.trim() || '',
            name: m.name?.trim() || m.modelCode?.trim() || 'Standard Model',
            specification: m.specification.trim(),
            quantity: Math.max(0, Number(m.quantity ?? 1)),
          })),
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
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-equipment-modal-title"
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
              id="add-equipment-modal-title"
              className="text-xl font-bold text-[#550000] flex items-center gap-2"
            >
              {/* Plus Icon */}
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[#550000]"
                aria-hidden="true"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add New Equipment</span>
            </h2>
            <p className="text-xs text-[#666666] mt-1">
              Register a new equipment category with specific models and initial inventory.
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
        <form onSubmit={handleSubmit} className="mt-5">
          <fieldset disabled={saving} className="space-y-4 disabled:opacity-60">
          {/* Equipment Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 bg-[#f4f4f4] rounded-2xl p-3 sm:p-3.5 border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="new-eq-name"
                className="text-xs font-semibold text-[#666666] block mb-1"
              >
                Equipment Name:
              </label>
              <input
                id="new-eq-name"
                type="text"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="e.g., Audio Amplifier, Document Camera"
                className="w-full bg-transparent text-base sm:text-lg font-bold text-[#111111] focus:outline-none placeholder:text-[#999999] placeholder:font-normal"
                required
              />
            </div>

            <div className="sm:col-span-1 bg-[#f4f4f4] rounded-2xl p-3 sm:p-3.5 border border-transparent focus-within:border-[#550000]/40 transition-all">
              <label
                htmlFor="new-eq-category"
                className="text-xs font-semibold text-[#666666] block mb-1"
              >
                Category:
              </label>
              <select
                id="new-eq-category"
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

          <div>
            <label
              htmlFor="new-eq-description"
              className="text-xs font-semibold text-[#666666] block mb-1"
            >
              Description:
            </label>
            <textarea
              id="new-eq-description"
              value={formData.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Provide a concise summary of the equipment's purpose and usage..."
              className="w-full bg-[#f4f4f4] rounded-2xl p-3 text-xs sm:text-sm font-normal text-[#333333] focus:outline-none resize-none h-20 border border-transparent focus:border-[#550000]/40 transition-all placeholder:text-[#999999] leading-relaxed"
            />
          </div>

          {/* Models Section */}
          <div>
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

            <div className="space-y-3">
              {formData.models.map((model, index) => (
                <div
                  key={model.id || index}
                  className="bg-[#f4f4f4] border border-[#d3d3d3] rounded-2xl p-4 flex flex-col gap-3 transition-all relative"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#d3d3d3]">
                    <span className="text-xs sm:text-sm font-bold text-[#550000]">
                      Model #{index + 1}
                    </span>
                    {formData.models.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteModel(model.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-0.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
                        title="Remove Model"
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
                    )}
                  </div>

                  {/* Row 1: Model Code (narrower) & Model Name (wider) */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#555555] block mb-1">
                        Model Code
                      </label>
                      <input
                        type="text"
                        value={model.modelCode}
                        onChange={(e) =>
                          handleModelFieldChange(
                            model.id,
                            'modelCode',
                            e.target.value
                          )
                        }
                        placeholder="e.g., MOD-101"
                        className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-bold text-[#111111] focus:outline-none focus:border-[#550000] transition-colors"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="text-xs font-bold text-[#555555] block mb-1">
                        Model Name
                      </label>
                      <input
                        type="text"
                        value={model.name}
                        onChange={(e) =>
                          handleModelFieldChange(
                            model.id,
                            'name',
                            e.target.value
                          )
                        }
                        placeholder="e.g., Sony Ultra HD"
                        className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-bold text-[#111111] focus:outline-none focus:border-[#550000] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Row 2: Specification (single-line on left) & Quantity (stepper on right) */}
                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-1 w-full">
                      <label className="text-xs font-semibold text-[#555555] block mb-1">
                        Specification
                      </label>
                      <input
                        type="text"
                        value={model.specification}
                        onChange={(e) =>
                          handleModelFieldChange(
                            model.id,
                            'specification',
                            e.target.value
                          )
                        }
                        placeholder="e.g., 4K resolution, HDMI 2.1, wireless remote"
                        className="w-full bg-white border border-[#d3d3d3] rounded-xl px-3 py-2 text-sm font-semibold text-[#222222] focus:outline-none focus:border-[#550000] transition-colors h-[38px]"
                      />
                    </div>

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
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#d3d3d3] mt-6">
            <button
              type="button"
              disabled={saving}
            onClick={close}
              className="border border-[#d3d3d3] text-[#444444] hover:bg-[#f7f3f3] text-xs font-semibold px-6 py-2.5 rounded-full transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-white border-2 border-black text-black hover:bg-neutral-100 text-xs font-bold px-6 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
            >
              {saving ? 'Saving...' : 'Add Equipment'}
            </button>
          </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
}
