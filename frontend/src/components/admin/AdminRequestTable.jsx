import AdminPaginationFooter from './AdminPaginationFooter';
import AdminStatusBadge from './AdminStatusBadge';
import { formatRequestDate } from '../../services/requestDate';
import { isAdminItemRead } from '../../utils/adminReadState';
import {
  formatTicketId,
  getRequestItemSummary,
  getRequestorShortName,
  getRequestorSubline,
  isReturnPendingStatus,
} from './adminRequestHelpers';

function IconEmpty() {
  return (
    <svg
      className="w-11 h-11 text-gray-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function FormattedDateTimeCell({ value }) {
  const formatted = formatRequestDate(value);
  if (!formatted) {
    return <span className="text-sm text-[#888888]">—</span>;
  }
  return (
    <div className="leading-snug whitespace-nowrap">
      <span className="text-sm font-semibold text-[#222222] block">
        {formatted.date}
      </span>
      <span className="text-xs sm:text-sm font-medium text-[#550000] block mt-0.5">
        {formatted.time}
      </span>
    </div>
  );
}

/**
 * AdminRequestTable Component
 *
 * Standardized 7-column table shared by Resources, Equipments, and Archived pages:
 * ID, REQUESTOR NAME, ITEM NAME, START OF USE, END OF USE, STATUS, ACTION.
 */
export default function AdminRequestTable({
  requests = [],
  requestType = 'resource',
  connectedToTabs = false,
  onRowClick,
  renderActions,
  readIds = null,
  readScope = 'request',
  emptyTitle = 'No requests found',
  emptyDescription = 'There are currently no requests matching your selected filters.',
  hasActiveFilters = false,
  onResetFilters,
  currentPage,
  totalPages,
  totalRecords,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  idPrefix = 'requests',
}) {
  const cardRounding = connectedToTabs
    ? 'rounded-b-2xl rounded-tr-2xl'
    : 'rounded-2xl';

  return (
    <div className={`bg-white ${cardRounding} border border-[#d3d3d3] shadow-sm overflow-hidden mb-8`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[984px] table-fixed border-collapse text-left">
          <thead>
            <tr className="bg-[#550000] text-white uppercase text-xs font-bold tracking-wider">
              <th scope="col" className="py-3.5 px-3 text-left font-bold w-24 whitespace-nowrap">
                ID
              </th>
              <th scope="col" className="py-3.5 pl-3 pr-2 text-left font-bold w-[150px]">
                REQUESTOR NAME
              </th>
              <th scope="col" className="py-3.5 pl-2 pr-3 text-left font-bold w-[200px]">
                ITEM NAME
              </th>
              <th scope="col" className="py-3.5 px-3 text-left font-bold w-32 whitespace-nowrap">
                START OF USE
              </th>
              <th scope="col" className="py-3.5 px-3 text-left font-bold w-32 whitespace-nowrap">
                END OF USE
              </th>
              <th scope="col" className="py-3.5 px-3 text-center font-bold w-28 whitespace-nowrap">
                STATUS
              </th>
              <th scope="col" className="py-3.5 px-2 text-center font-bold w-40 whitespace-nowrap">
                ACTION
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#f0f0f0]">
            {requests.length > 0 ? (
              requests.map((row) => {
                const ticketId = formatTicketId(row);
                const shortName = getRequestorShortName(row);
                const subline = getRequestorSubline(row);
                const itemSummary = getRequestItemSummary(row, requestType);
                const isRead = isAdminItemRead(readScope, row.id, readIds);
                const isReturnPending = isReturnPendingStatus(row.progress || row.status);

                return (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick?.(row)}
                    className={`transition-colors cursor-pointer ${
                      isReturnPending
                        ? 'bg-white hover:bg-white font-bold [&_td]:!text-[#111111] [&_td_*]:!text-[#111111] [&_td_*]:!font-bold'
                        : isRead
                          ? 'bg-[#f0eeee] hover:bg-[#e7e4e4] text-[#444444]'
                          : 'bg-white hover:bg-[#faf8f8]'
                    }`}
                    title="Click to view full request details"
                  >
                    <td className="py-4 px-3 align-middle whitespace-nowrap">
                      <span className="text-[#550000] font-bold text-xs font-mono">
                        {ticketId}
                      </span>
                    </td>

                    <td className="py-4 pl-3 pr-2 align-middle">
                      <div className={`text-sm font-bold leading-snug ${isRead ? 'text-[#444444]' : 'text-[#222222]'}`}>
                        {shortName}
                      </div>
                      {subline && (
                        <div className="text-xs text-[#666666] mt-0.5 font-normal">
                          {subline}
                        </div>
                      )}
                    </td>

                    <td className="py-4 pl-2 pr-3 align-middle max-w-[320px]">
                      <div
                        className={`text-sm font-semibold leading-snug line-clamp-2 ${isRead ? 'text-[#444444]' : 'text-[#222222]'}`}
                        title={itemSummary.primary}
                      >
                        {itemSummary.primary}
                      </div>
                      {itemSummary.secondary && (
                        <div
                          className="text-xs text-[#666666] mt-0.5 font-mono truncate"
                          title={itemSummary.secondary}
                        >
                          {itemSummary.secondary}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-3 align-middle">
                      <FormattedDateTimeCell value={row.startOfUse || row.timeOfUse} />
                    </td>

                    <td className="py-4 px-3 align-middle">
                      <FormattedDateTimeCell value={row.endOfUse || row.expectedReturn} />
                    </td>

                    <td className="py-4 px-3 text-center align-middle whitespace-nowrap">
                      <AdminStatusBadge status={row.progress || row.status} />
                    </td>

                    <td
                      className="py-4 px-2 text-center align-middle whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-center gap-2">
                        {renderActions(row)}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center bg-white">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <IconEmpty />
                    <p className="text-base font-semibold text-[#222222] m-0">
                      {emptyTitle}
                    </p>
                    <p className="text-xs text-[#666666] m-0 max-w-md">
                      {emptyDescription}
                    </p>
                    {hasActiveFilters && onResetFilters && (
                      <button
                        type="button"
                        onClick={onResetFilters}
                        className="mt-2 text-xs font-semibold text-[#550000] hover:underline cursor-pointer"
                      >
                        Clear all filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminPaginationFooter
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={totalRecords}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
        idPrefix={idPrefix}
      />
    </div>
  );
}
