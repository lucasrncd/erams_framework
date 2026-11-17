/**
 * ResourceTableRow Component
 *
 * Renders a single row in the Main Resources Data Table.
 * Exactly follows the styling specifications:
 * - ID: text-[#550000] font-bold text-xs
 * - Title & Author: bold dark title, muted gray author underneath
 * - Year: centered text-xs text-[#444444]
 * - Course: bg-[#f0f0f0] text-[#333333] px-2.5 py-1 rounded-md text-xs font-semibold
 * - Category: bg-[#550000]/10 text-[#550000] px-3 py-1 rounded-full text-xs font-semibold
 * - Action: capsule outline button "Edit Details"
 */
export default function ResourceTableRow({
  item,
  onEdit,
  onToggleAvailability,
  availabilitySaving = false,
}) {
  return (
    <tr className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors">
      {/* 1. ID */}
      <td className="py-4 px-4 font-mono font-bold text-xs text-[#550000] whitespace-nowrap">
        {item.resource_code || item.id}
      </td>

      {/* 2. Title & Author */}
      <td className="py-4 px-4 min-w-[280px]">
        <div className="text-sm font-bold text-[#222222] leading-snug">
          {item.title}
        </div>
        <div className="text-xs text-[#666666] mt-0.5 font-normal">
          {item.authors}
        </div>
      </td>

      {/* 3. Year */}
      <td className="py-4 px-4 text-center text-xs text-[#444444] whitespace-nowrap font-medium">
        {item.year}
      </td>

      {/* 4. Course */}
      <td className="py-4 px-4 text-center whitespace-nowrap">
        <span className="inline-block bg-[#f0f0f0] text-[#333333] px-2.5 py-1 rounded-md text-xs font-semibold">
          {item.course}
        </span>
      </td>

      {/* 5. Category */}
      <td className="w-44 max-w-44 py-4 px-3 text-center align-middle">
        <span
          title={item.category || "Uncategorized"}
          className="mx-auto block max-w-[176px] whitespace-normal break-words rounded-xl bg-[#550000]/10 px-2.5 py-1.5 text-left text-xs font-semibold leading-tight text-[#550000]"
        >
          {item.category || "Uncategorized"}
        </span>
      </td>

      {/* 6. Action */}
      <td className="py-4 px-4 text-center whitespace-nowrap">
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(item.isAvailable)}
          aria-label={`Toggle availability for ${item.title}`}
          disabled={availabilitySaving}
          onClick={() => onToggleAvailability(item)}
          className="mb-2 mx-auto flex items-center gap-1.5 text-xs font-semibold text-[#444444] disabled:opacity-50"
        >
          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${item.isAvailable ? "bg-[#550000]" : "bg-[#b8b8b8]"}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${item.isAvailable ? "translate-x-4" : "translate-x-0.5"}`}
            />
          </span>
          {item.isAvailable ? "Available" : "Unavailable"}
        </button>
        <button
          type="button"
          onClick={() => onEdit(item)}
          className="border border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-4 py-1.5 rounded-full text-xs font-semibold transition-all shadow-xs cursor-pointer"
        >
          Edit Details
        </button>
      </td>
    </tr>
  );
}
