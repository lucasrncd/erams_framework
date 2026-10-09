import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (Lightweight, zero external dependencies)
   ══════════════════════════════════════════════════════════════ */

function IconPlus() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-gray-400"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconInbox() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-gray-400"
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   INITIAL REALISTIC MOCK REQUESTS
   ══════════════════════════════════════════════════════════════ */

const INITIAL_REQUESTS = [
  {
    req_id: "REQ-1001",
    type: "Equipment",
    item: "Epson Multimedia Projector",
    quantity: 1,
    section: "BSCS 4-B",
    subject: "CS 413 - Software Engineering",
    room: "COS Lab 2",
    date_time_use: "Oct 24, 2026 • 09:00 AM",
    expected_return: "Oct 24, 2026 • 12:00 PM",
    status: "Pending",
    instructor: "Prof. Alex Ramos",
    purpose: "Capstone project oral defense and live system demonstration",
  },
  {
    req_id: "REQ-1002",
    type: "Resource",
    item: "Main AVR (Audiovisual Room)",
    quantity: 1,
    section: "BSCS 4-B",
    subject: "CS 419 - Systems Seminar",
    room: "Main AVR 2nd Flr",
    date_time_use: "Oct 25, 2026 • 01:00 PM",
    expected_return: "Oct 25, 2026 • 05:00 PM",
    status: "Ready to Claim",
    instructor: "Engr. Maria Santos",
    purpose: "General department student assembly and tech symposium",
  },
  {
    req_id: "REQ-1003",
    type: "Equipment",
    item: "High-Speed HDMI Cable (10m)",
    quantity: 2,
    section: "BSIT 3-A",
    subject: "IT 312 - Web Systems",
    room: "COS Lab 1",
    date_time_use: "Oct 22, 2026 • 10:30 AM",
    expected_return: "Oct 22, 2026 • 01:30 PM",
    status: "Borrowed",
    instructor: "Prof. Leo Hernandez",
    purpose: "Dual-monitor presentation setup for laboratory examination",
  },
  {
    req_id: "REQ-1004",
    type: "Resource",
    item: "Computer Laboratory 3",
    quantity: 1,
    section: "BSCS 2-A",
    subject: "CS 211 - Data Structures",
    room: "CL-3 Main Bldg",
    date_time_use: "Oct 26, 2026 • 08:00 AM",
    expected_return: "Oct 26, 2026 • 11:00 AM",
    status: "Pending",
    instructor: "Dr. Roberto Cruz",
    purpose: "Hands-on algorithmic speed coding test and benchmarking",
  },
  {
    req_id: "REQ-1005",
    type: "Equipment",
    item: 'Smart LED TV 55"',
    quantity: 1,
    section: "BSIT 4-C",
    subject: "IT 421 - Capstone Project",
    room: "IT Media Room",
    date_time_use: "Oct 20, 2026 • 02:00 PM",
    expected_return: "Oct 20, 2026 • 05:00 PM",
    status: "Returned",
    instructor: "Prof. Grace Reyes",
    purpose: "Final multimedia display and interactive kiosk testing",
  },
  {
    req_id: "REQ-1006",
    type: "Resource",
    item: 'Portable White Screen (70"x70")',
    quantity: 1,
    section: "BSEE 3-B",
    subject: "EE 322 - Instrumentation",
    room: "Bldg 3 Room 304",
    date_time_use: "Oct 18, 2026 • 01:00 PM",
    expected_return: "Oct 18, 2026 • 04:00 PM",
    status: "Cancelled",
    instructor: "Engr. Dan Castillo",
    purpose: "Circuit analysis schematic projection (Rescheduled)",
  },
  {
    req_id: "REQ-1007",
    type: "Equipment",
    item: "Wireless Presentation Clicker",
    quantity: 1,
    section: "BSCS 4-B",
    subject: "CS 418 - Machine Learning",
    room: "COS Room 204",
    date_time_use: "Oct 27, 2026 • 03:00 PM",
    expected_return: "Oct 27, 2026 • 06:00 PM",
    status: "Ready to Claim",
    instructor: "Prof. Alex Ramos",
    purpose: "Neural networks research paper presentation slides",
  },
  {
    req_id: "REQ-1008",
    type: "Equipment",
    item: "Sony Alpha A7 Camera Kit",
    quantity: 1,
    section: "BSIT 4-A",
    subject: "IT 415 - Multimedia Tech",
    room: "COS Studio Lab",
    date_time_use: "Oct 23, 2026 • 08:30 AM",
    expected_return: "Oct 23, 2026 • 12:30 PM",
    status: "Borrowed",
    instructor: "Prof. Grace Reyes",
    purpose: "High-definition video production for university promotional event",
  },
];

/* ══════════════════════════════════════════════════════════════
   BADGE HELPER COMPONENTS
   ══════════════════════════════════════════════════════════════ */

function TypeBadge({ type }) {
  if (type === "Equipment") {
    return (
      <span className="bg-[#550000]/10 text-[#550000] border border-[#550000]/20 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
        Equipment
      </span>
    );
  }
  return (
    <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
      Resource
    </span>
  );
}

function StatusBadge({ status }) {
  switch (status) {
    case "Pending":
      return (
        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          Pending
        </span>
      );
    case "Ready to Claim":
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Ready to Claim
        </span>
      );
    case "Borrowed":
      return (
        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          Borrowed
        </span>
      );
    case "Returned":
    case "Completed":
      return (
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
          Returned
        </span>
      );
    case "Cancelled":
    case "Rejected":
      return (
        <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          {status}
        </span>
      );
  }
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function MyRequests() {
  const navigate = useNavigate();

  // Requests state
  const [requests, setRequests] = useState(INITIAL_REQUESTS);

  // Filter and search states
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [activeModalRequest, setActiveModalRequest] = useState(null);
  const [alertNotification, setAlertNotification] = useState(null);

  // Filtered requests computation via useMemo
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // Type filter
      if (selectedType !== "All Types" && req.type !== selectedType) {
        return false;
      }
      // Status filter
      if (selectedStatus !== "All Statuses" && req.status !== selectedStatus) {
        return false;
      }
      // Search query across multiple fields
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = req.req_id.toLowerCase().includes(query);
        const matchesItem = req.item.toLowerCase().includes(query);
        const matchesSubject = req.subject.toLowerCase().includes(query);
        const matchesSection = req.section.toLowerCase().includes(query);
        const matchesRoom = req.room.toLowerCase().includes(query);
        return matchesId || matchesItem || matchesSubject || matchesSection || matchesRoom;
      }
      return true;
    });
  }, [requests, selectedType, selectedStatus, searchQuery]);

  // Cancel pending request handler
  const handleCancelRequest = (reqId) => {
    setRequests((prev) =>
      prev.map((r) => (r.req_id === reqId ? { ...r, status: "Cancelled" } : r))
    );
    if (activeModalRequest && activeModalRequest.req_id === reqId) {
      setActiveModalRequest((prev) => ({ ...prev, status: "Cancelled" }));
    }
    setAlertNotification({
      type: "success",
      message: `Request ${reqId} has been successfully cancelled.`,
    });
    setTimeout(() => {
      setAlertNotification(null);
    }, 4500);
  };

  // Reset filters handler
  const handleClearFilters = () => {
    setSelectedType("All Types");
    setSelectedStatus("All Statuses");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-['Poppins',sans-serif]">
      {/* ═══════════════════════════════════════
          A. NAVBAR
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT CONTAINER
          ═══════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">

        {/* ─────────────────────────────────────
            B. PAGE HEADER / BANNER
            Matches UserDashboard welcome banner aesthetic
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          aria-labelledby="page-title"
        >
          {/* Left: Heading & Subtitle */}
          <div>
            <h1
              id="page-title"
              className="text-2xl sm:text-3xl font-bold text-[#550000] tracking-tight m-0"
            >
              My Request
            </h1>
            <p className="text-sm text-[#666666] mt-1 font-normal m-0">
              Track and manage all your submitted resource and equipment requests.
            </p>
          </div>

          {/* Right: + New Request CTA */}
          <button
            id="btn-new-request"
            type="button"
            onClick={() => navigate("/request")}
            aria-label="Create a new request"
            className="inline-flex items-center gap-2 bg-white border-2 border-[#550000] text-[#550000] hover:bg-[#550000] hover:text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-sm shrink-0 cursor-pointer"
          >
            <IconPlus />
            <span>New Request</span>
          </button>
        </section>

        {/* Notification Toast/Banner (if any) */}
        {alertNotification && (
          <div
            role="alert"
            className="flex items-center justify-between px-4 py-3 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-sm font-medium transition-all"
          >
            <div className="flex items-center gap-2">
              <IconCheck />
              <span>{alertNotification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setAlertNotification(null)}
              className="text-gray-500 hover:text-gray-700 p-1 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <IconClose />
            </button>
          </div>
        )}

        {/* ─────────────────────────────────────
            C. FILTER & SEARCH CONTROLS BAR
            ───────────────────────────────────── */}
        <section
          className="flex flex-wrap items-center justify-between gap-4"
          aria-label="Filters and search toolbar"
        >
          {/* Left Controls: Type & Status Filters */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Type Filter */}
            <div className="flex items-center">
              <label
                htmlFor="filter-type"
                className="text-sm font-semibold text-[#222222] mr-2 whitespace-nowrap"
              >
                Type:
              </label>
              <select
                id="filter-type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border border-[#d3d3d3] rounded-lg px-3 py-1.5 text-sm bg-white text-[#222222] focus:ring-2 focus:ring-[#a12f2f] focus:outline-none cursor-pointer"
                aria-label="Filter by request type"
              >
                <option value="All Types">All Types</option>
                <option value="Equipment">Equipment</option>
                <option value="Resource">Resource</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center">
              <label
                htmlFor="filter-status"
                className="text-sm font-semibold text-[#222222] mr-2 whitespace-nowrap"
              >
                Status:
              </label>
              <select
                id="filter-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-[#d3d3d3] rounded-lg px-3 py-1.5 text-sm bg-white text-[#222222] focus:ring-2 focus:ring-[#a12f2f] focus:outline-none cursor-pointer"
                aria-label="Filter by request status"
              >
                <option value="All Statuses">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Ready to Claim">Ready to Claim</option>
                <option value="Borrowed">Borrowed</option>
                <option value="Returned">Returned</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Right Control: Search Box */}
          <div className="flex items-center">
            <label
              htmlFor="filter-search"
              className="text-sm font-semibold text-[#222222] mr-2 whitespace-nowrap"
            >
              Search:
            </label>
            <div className="relative flex items-center">
              <input
                id="filter-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, ID, subject..."
                className="border border-[#d3d3d3] rounded-lg pl-3 pr-8 py-1.5 text-sm bg-white text-[#222222] placeholder-gray-400 focus:ring-2 focus:ring-[#a12f2f] focus:outline-none w-64 transition-all"
                aria-label="Search requests"
              />
              <div className="absolute right-2.5 pointer-events-none">
                <IconSearch />
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────
            D. REQUESTS DATA TABLE
            Clean elevated container with horizontal scroll
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden"
          aria-labelledby="table-heading"
        >
          <h2 id="table-heading" className="sr-only">
            Requests List
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1050px]">
              {/* Table Head: Dark Maroon background with crisp white column titles */}
              <thead>
                <tr className="bg-[#3a0000] text-white uppercase text-xs font-semibold tracking-wider border-b border-[#3a0000]">
                  <th scope="col" className="px-4 py-3.5">Req ID</th>
                  <th scope="col" className="px-4 py-3.5">Type</th>
                  <th scope="col" className="px-4 py-3.5">Item</th>
                  <th scope="col" className="px-4 py-3.5 text-center">Quantity</th>
                  <th scope="col" className="px-4 py-3.5">Section</th>
                  <th scope="col" className="px-4 py-3.5">Subject</th>
                  <th scope="col" className="px-4 py-3.5">Room</th>
                  <th scope="col" className="px-4 py-3.5">Date &amp; Time of Use</th>
                  <th scope="col" className="px-4 py-3.5">Expected Return</th>
                  <th scope="col" className="px-4 py-3.5 text-center">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-center">Action</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-[#f0f0f0]">
                {filteredRequests.length > 0 ? (
                  filteredRequests.map((req) => (
                    <tr
                      key={req.req_id}
                      className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors"
                    >
                      {/* 1. Req ID */}
                      <td className="px-4 py-3.5 text-sm font-semibold text-[#550000] whitespace-nowrap">
                        {req.req_id}
                      </td>

                      {/* 2. Type */}
                      <td className="px-4 py-3.5 text-sm">
                        <TypeBadge type={req.type} />
                      </td>

                      {/* 3. Item */}
                      <td className="px-4 py-3.5 text-sm font-medium text-[#222222]">
                        {req.item}
                      </td>

                      {/* 4. Quantity */}
                      <td className="px-4 py-3.5 text-sm text-center font-medium text-[#222222]">
                        {req.quantity}
                      </td>

                      {/* 5. Section */}
                      <td className="px-4 py-3.5 text-sm text-[#222222] whitespace-nowrap">
                        {req.section}
                      </td>

                      {/* 6. Subject */}
                      <td className="px-4 py-3.5 text-sm text-[#222222] whitespace-nowrap">
                        {req.subject}
                      </td>

                      {/* 7. Room */}
                      <td className="px-4 py-3.5 text-sm text-[#222222] whitespace-nowrap">
                        {req.room}
                      </td>

                      {/* 8. Date & Time of Use */}
                      <td className="px-4 py-3.5 text-sm text-[#666666] whitespace-nowrap">
                        {req.date_time_use}
                      </td>

                      {/* 9. Expected Return */}
                      <td className="px-4 py-3.5 text-sm text-[#666666] whitespace-nowrap">
                        {req.expected_return}
                      </td>

                      {/* 10. Status */}
                      <td className="px-4 py-3.5 text-sm text-center">
                        <StatusBadge status={req.status} />
                      </td>

                      {/* 11. Action */}
                      <td className="px-4 py-3.5 text-sm text-center whitespace-nowrap">
                        {req.status === "Pending" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCancelRequest(req.req_id)}
                              className="text-xs text-[#a12f2f] hover:underline font-semibold cursor-pointer"
                              title={`Cancel ${req.req_id}`}
                              aria-label={`Cancel request ${req.req_id}`}
                            >
                              Cancel
                            </button>
                            <span className="text-gray-300">|</span>
                            <button
                              type="button"
                              onClick={() => setActiveModalRequest(req)}
                              className="text-xs text-[#550000] hover:underline font-semibold cursor-pointer"
                              title={`View details for ${req.req_id}`}
                              aria-label={`View details for request ${req.req_id}`}
                            >
                              View
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveModalRequest(req)}
                            className="text-xs text-[#550000] hover:underline font-semibold cursor-pointer"
                            title={`View details for ${req.req_id}`}
                            aria-label={`View details for request ${req.req_id}`}
                          >
                            View Details
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  /* Empty State */
                  <tr>
                    <td colSpan={11} className="px-4 py-12 text-center bg-white">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="p-3 bg-[#f7f3f3] rounded-full">
                          <IconInbox />
                        </div>
                        <h3 className="text-base font-bold text-[#222222] m-0">
                          No requests found
                        </h3>
                        <p className="text-sm text-[#666666] max-w-sm m-0">
                          We couldn't find any requests matching your filters or search query.
                        </p>
                        {(selectedType !== "All Types" ||
                          selectedStatus !== "All Statuses" ||
                          searchQuery.trim() !== "") && (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="mt-2 text-xs font-semibold text-[#550000] hover:text-[#3a0000] bg-[#550000]/10 hover:bg-[#550000]/20 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            Clear All Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* ─────────────────────────────────────
          E. VIEW DETAILS MODAL
          ───────────────────────────────────── */}
      {activeModalRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-req-title"
        >
          <div className="bg-white rounded-2xl border border-[#d3d3d3] max-w-lg w-full p-6 shadow-xl flex flex-col gap-4 animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-[#550000]">
                  {activeModalRequest.req_id}
                </span>
                <TypeBadge type={activeModalRequest.type} />
                <StatusBadge status={activeModalRequest.status} />
              </div>
              <button
                type="button"
                onClick={() => setActiveModalRequest(null)}
                className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                aria-label="Close request details modal"
              >
                <IconClose />
              </button>
            </div>

            {/* Modal Content / Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left text-sm py-1">
              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Item Requested
                </span>
                <span className="font-semibold text-[#222222] block mt-0.5">
                  {activeModalRequest.item}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Quantity
                </span>
                <span className="font-semibold text-[#222222] block mt-0.5">
                  {activeModalRequest.quantity} unit(s)
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Section &amp; Subject
                </span>
                <span className="text-[#222222] block mt-0.5">
                  {activeModalRequest.section} • {activeModalRequest.subject}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Assigned Room
                </span>
                <span className="text-[#222222] block mt-0.5">
                  {activeModalRequest.room}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Instructor / In-Charge
                </span>
                <span className="text-[#222222] block mt-0.5">
                  {activeModalRequest.instructor}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Date &amp; Time of Use
                </span>
                <span className="text-[#222222] block mt-0.5">
                  {activeModalRequest.date_time_use}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Expected Return
                </span>
                <span className="text-[#222222] block mt-0.5">
                  {activeModalRequest.expected_return}
                </span>
              </div>

              <div className="sm:col-span-2 bg-[#f7f3f3] p-3 rounded-xl border border-[#d3d3d3]/60">
                <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider block">
                  Purpose / Remarks
                </span>
                <p className="text-sm text-[#222222] mt-1 m-0 leading-relaxed">
                  {activeModalRequest.purpose}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#f0f0f0]">
              {activeModalRequest.status === "Pending" && (
                <button
                  type="button"
                  onClick={() => handleCancelRequest(activeModalRequest.req_id)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                >
                  Cancel Request
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveModalRequest(null)}
                className="bg-[#550000] hover:bg-[#3a0000] text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
