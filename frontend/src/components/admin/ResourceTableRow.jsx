import React from 'react';
import { getCategoryBadge } from '../../constants/categories';

/**
 * ResourceTableRow Component
 *
 * Renders a single row in the Main Resources Data Table.
 * Exactly follows the styling specifications:
 * - ID: text-[#550000] font-bold text-xs
 * - Title & Author: bold dark title, muted gray author underneath
 * - Year: centered text-xs text-[#444444]
 * - Course: bg-[#f0f0f0] text-[#333333] px-2.5 py-1 rounded-md text-xs font-semibold
 * - Category: red capsule badge with shortened category
 * - Action: capsule outline button "Edit Details"
 */
export default function ResourceTableRow({ item, onEdit }) {
  return (
    <tr className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors">
      {/* 1. ID */}
      <td className="py-4 px-4 font-mono font-bold text-xs text-[#550000] whitespace-nowrap">
        {item.id}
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
      <td className="py-4 px-4 text-center whitespace-nowrap">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#550000]/10 text-[#550000] border border-[#550000]/20 whitespace-nowrap shadow-2xs">
          {getCategoryBadge(item.category)}
        </span>
      </td>

      {/* 6. Action */}
      <td className="py-4 px-4 text-center whitespace-nowrap">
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
