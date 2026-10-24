import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS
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
      width="18"
      height="18"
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
   INITIAL REALISTIC MOCK REQUESTS DATA
   Section format: sample ex. "BSCS - 2B"
   ══════════════════════════════════════════════════════════════ */

const INITIAL_REQUESTS = [
  {
    req_id: "REQ-1001",
    type: "Equipment",
    equipment_name: "Projector",
    model_code: "PRJ-2026-A",
    model_name: "Epson EB-X06 3LCD Multimedia Projector",
    specification:
      "3600 Lumens Brightness, XGA (1024x768), 3LCD 3-Chip Technology, 16,000:1 Contrast, HDMI/VGA",
    quantity: 1,
    purpose: "Capstone project oral defense and live system demonstration",
    subject: "CS 413 - Software Engineering",
    location: "COS Lab 2",
    endorsing_professor: "Prof. Alex Ramos",
    section: "BSCS - 4B",
    start_date: "Oct 24, 2026",
    start_time: "9:00 AM",
    end_date: "Oct 24, 2026",
    end_time: "12:00 PM",
    status: "Pending",
  },
  {
    req_id: "REQ-1002",
    type: "Resource",
    title: "Adaptive Autonomous Drone Navigation for Disaster Surveillance",
    author: "Gabriel Mendoza, Beatrice Alcantara, Kenneth Sy",
    course: "BS Computer Science",
    year: "2026",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "This study proposes an autonomous obstacle-avoidance and path-planning system for unmanned aerial vehicles (UAVs) operating in post-disaster terrains. Incorporating reinforcement learning and edge-accelerated LiDAR processing, the platform achieves robust waypoint navigation under zero-GPS conditions with real-time survivor heat-mapping.",
    purpose: "Department research symposium and thesis citation reference",
    subject: "CS 419 - Systems Seminar",
    location: "Main AVR 2nd Flr",
    endorsing_professor: "Engr. Maria Santos",
    section: "BSCS - 4B",
    start_date: "Oct 25, 2026",
    start_time: "1:00 PM",
    end_date: "Oct 25, 2026",
    end_time: "5:00 PM",
    status: "Ready to Claim",
  },
  {
    req_id: "REQ-1003",
    type: "Equipment",
    equipment_name: "HDMI Cable",
    model_code: "CBL-HDMI-10M",
    model_name: "High-Speed HDMI 2.1 Ultra Cable (10m)",
    specification:
      "48Gbps Bandwidth, 8K@60Hz / 4K@120Hz, Braided Armor, Gold-plated Connectors",
    quantity: 2,
    purpose: "Dual-monitor presentation setup for laboratory examination",
    subject: "IT 312 - Web Systems",
    location: "COS Lab 1",
    endorsing_professor: "Prof. Leo Hernandez",
    section: "BSIT - 3A",
    start_date: "Oct 22, 2026",
    start_time: "10:30 AM",
    end_date: "Oct 22, 2026",
    end_time: "1:30 PM",
    status: "Borrowed",
  },
  {
    req_id: "REQ-1004",
    type: "Resource",
    title: "Automated Plant Disease Detection Using Convolutional Neural Networks",
    author: "Sophia Rodriguez, Ethan Vance, Chloe Mercado",
    course: "BS Computer Science",
    year: "2025",
    category: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    abstract:
      "An automated, deep learning-based diagnostic system for early detection and classification of foliar diseases in agricultural crops utilizing CNN architectures trained on augmented leaf images with 96.8% accuracy.",
    purpose: "Hands-on algorithmic speed coding test and benchmark reference",
    subject: "CS 211 - Data Structures",
    location: "CL-3 Main Bldg",
    endorsing_professor: "Dr. Roberto Cruz",
    section: "BSCS - 2B",
    start_date: "Oct 26, 2026",
    start_time: "8:00 AM",
    end_date: "Oct 26, 2026",
    end_time: "11:00 AM",
    status: "Pending",
  },
  {
    req_id: "REQ-1005",
    type: "Equipment",
    equipment_name: "Smart TV",
    model_code: "STV-2026-1",
    model_name: 'Samsung 55" Crystal UHD 4K (CU7000)',
    specification:
      "3840x2160 4K UHD, HDR10+, 3x HDMI, 2x USB, Wireless Screen Mirroring & DeX support",
    quantity: 1,
    purpose: "Final multimedia display and interactive kiosk testing",
    subject: "IT 421 - Capstone Project",
    location: "IT Media Room",
    endorsing_professor: "Prof. Grace Reyes",
    section: "BSIT - 4C",
    start_date: "Oct 20, 2026",
    start_time: "2:00 PM",
    end_date: "Oct 20, 2026",
    end_time: "5:00 PM",
    status: "Returned",
  },
  {
    req_id: "REQ-1006",
    type: "Resource",
    title: "Blockchain-Based Microgrid Renewable Energy Trading System",
    author: "Christian David, Monica Lopez, Sean Patrick Tan",
    course: "BS Information Technology",
    year: "2025",
    category: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    abstract:
      "A peer-to-peer renewable energy trading protocol utilizing smart contracts and localized consensus mechanisms enabling solar microgrid owners to auction surplus wattage directly to neighboring facilities.",
    purpose: "Energy system case analysis and schematic verification (Rescheduled)",
    subject: "EE 322 - Instrumentation",
    location: "Bldg 3 Room 304",
    endorsing_professor: "Engr. Dan Castillo",
    section: "BSEE - 3B",
    start_date: "Oct 18, 2026",
    start_time: "1:00 PM",
    end_date: "Oct 18, 2026",
    end_time: "4:00 PM",
    status: "Cancelled",
    cancellation_reason:
      "Rescheduled by the faculty adviser due to department curriculum review and room reassignment.",
  },
  {
    req_id: "REQ-1007",
    type: "Equipment",
    equipment_name: "Presentation Clicker",
    model_code: "CLK-LOGI-R800",
    model_name: "Logitech Professional Presenter R800",
    specification:
      "Green Laser Pointer, LCD Display, 100-ft Wireless Range, Intuitive Slideshow Controls",
    quantity: 1,
    purpose: "Neural networks research paper presentation slides",
    subject: "CS 418 - Machine Learning",
    location: "COS Room 204",
    endorsing_professor: "Prof. Alex Ramos",
    section: "BSCS - 4B",
    start_date: "Oct 27, 2026",
    start_time: "3:00 PM",
    end_date: "Oct 27, 2026",
    end_time: "6:00 PM",
    status: "Ready to Claim",
  },
  {
    req_id: "REQ-1008",
    type: "Resource",
    title: "Campus IoT Energy Monitoring and Predictive Power Management",
    author: "Marcus Chen, Andrea Del Rosario, Rafael Gomez",
    course: "BS Information Technology",
    year: "2024",
    category: "Internet of Things (IoT), Robotics, Biometrics & Geolocation Systems",
    abstract:
      "Interconnected campus-wide IoT sensor mesh to monitor, analyze, and optimize real-time energy consumption across university facilities with an average 18.4% reduction in electricity usage.",
    purpose: "Thesis documentation and IoT architecture live reference",
    subject: "IT 415 - Multimedia Tech",
    location: "COS Studio Lab",
    endorsing_professor: "Prof. Grace Reyes",
    section: "BSIT - 4A",
    start_date: "Oct 23, 2026",
    start_time: "8:30 AM",
    end_date: "Oct 23, 2026",
    end_time: "12:30 PM",
    status: "Borrowed",
  },
];

/* Helper to get the first sentence for previewing abstract */
function getShortAbstract(text) {
  if (!text) return "";
  const periodMatch = text.indexOf(". ");
  if (periodMatch !== -1 && periodMatch <= 180) {
    return text.slice(0, periodMatch + 1);
  }
  if (text.length > 130) {
    return text.slice(0, 130) + "...";
  }
  return text;
}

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

  // Modal state
  const [activeModalRequest, setActiveModalRequest] = useState(null);
  const [isAbstractExpanded, setIsAbstractExpanded] = useState(false);
  const [alertNotification, setAlertNotification] = useState(null);

  // Open modal handler with abstract expansion reset
  const handleOpenDetails = (req) => {
    setIsAbstractExpanded(false);
    setActiveModalRequest(req);
  };

  // Close modal handler
  const handleCloseDetails = () => {
    setActiveModalRequest(null);
    setIsAbstractExpanded(false);
  };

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
        const matchesType = req.type.toLowerCase().includes(query);
        const matchesItem =
          req.type === "Equipment"
            ? (req.model_name || "").toLowerCase().includes(query) ||
              (req.equipment_name || "").toLowerCase().includes(query) ||
              (req.model_code || "").toLowerCase().includes(query)
            : (req.title || "").toLowerCase().includes(query) ||
              (req.author || "").toLowerCase().includes(query);
        const matchesSubject = req.subject.toLowerCase().includes(query);
        const matchesLocation = req.location.toLowerCase().includes(query);
        const matchesProf = req.endorsing_professor.toLowerCase().includes(query);
        const matchesSection = req.section.toLowerCase().includes(query);
        const matchesStatus = req.status.toLowerCase().includes(query);

        return (
          matchesId ||
          matchesType ||
          matchesItem ||
          matchesSubject ||
          matchesLocation ||
          matchesProf ||
          matchesSection ||
          matchesStatus
        );
      }
      return true;
    });
  }, [requests, selectedType, selectedStatus, searchQuery]);

  // Cancel pending/active request handler
  const handleCancelRequest = (reqId) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.req_id === reqId
          ? {
              ...r,
              status: "Cancelled",
              cancellation_reason: r.cancellation_reason || "Cancelled by the borrower.",
            }
          : r
      )
    );
    if (activeModalRequest && activeModalRequest.req_id === reqId) {
      setActiveModalRequest((prev) => ({
        ...prev,
        status: "Cancelled",
        cancellation_reason: prev.cancellation_reason || "Cancelled by the borrower.",
      }));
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
    <div className="min-h-screen flex flex-col bg-[#f7f3f3] text-[#222222] font-sans">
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
                placeholder="Search item, ID, section..."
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
            Columns:
            1. req id
            2. type
            3. item (: if equipment -> model name, : if resource -> title)
            4. start of use (DATE on line 1, TIME on line 2)
            5. end of use   (DATE on line 1, TIME on line 2)
            6. status
            7. action       (: one button only - 'View Details')
            ───────────────────────────────────── */}
        <section
          className="bg-white rounded-2xl border border-[#d3d3d3] shadow-sm overflow-hidden"
          aria-labelledby="table-heading"
        >
          <h2 id="table-heading" className="sr-only">
            Requests List
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              {/* Table Head: Dark Maroon background with crisp white column titles */}
              <thead>
                <tr className="bg-[#3a0000] text-white uppercase text-xs font-semibold tracking-wider border-b border-[#3a0000]">
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Req ID</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Type</th>
                  <th scope="col" className="px-4 py-3.5 min-w-[260px]">Item</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">Start of Use</th>
                  <th scope="col" className="px-4 py-3.5 whitespace-nowrap">End of Use</th>
                  <th scope="col" className="px-4 py-3.5 text-center whitespace-nowrap">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-center whitespace-nowrap">Action</th>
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
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap">
                        <TypeBadge type={req.type} />
                      </td>

                      {/* 3. Item: Model name if Equipment, Title if Resource */}
                      <td className="px-4 py-3.5 text-sm font-medium text-[#222222]">
                        {req.type === "Equipment" ? req.model_name : req.title}
                      </td>

                      {/* 4. Start of Use: DATE & TIME stacked */}
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap">
                        <div className="leading-tight">
                          <span className="font-semibold text-[#222222] block text-xs sm:text-sm">
                            {req.start_date}
                          </span>
                          <span className="text-xs text-[#550000] font-medium block mt-0.5">
                            {req.start_time}
                          </span>
                        </div>
                      </td>

                      {/* 5. End of Use: DATE & TIME stacked */}
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap">
                        <div className="leading-tight">
                          <span className="font-semibold text-[#222222] block text-xs sm:text-sm">
                            {req.end_date}
                          </span>
                          <span className="text-xs text-[#550000] font-medium block mt-0.5">
                            {req.end_time}
                          </span>
                        </div>
                      </td>

                      {/* 6. Status */}
                      <td className="px-4 py-3.5 text-sm text-center whitespace-nowrap">
                        <StatusBadge status={req.status} />
                      </td>

                      {/* 7. Action: One button only - 'View Details' */}
                      <td className="px-4 py-3.5 text-sm text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(req)}
                          className="inline-flex items-center justify-center px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#550000] text-white hover:bg-[#3a0000] active:scale-95 transition-all shadow-xs cursor-pointer"
                          title={`View details for ${req.req_id}`}
                          aria-label={`View details for request ${req.req_id}`}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  /* Empty State */
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center bg-white">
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
          E. POP-UP DETAILS MODAL
          - z-[9999] so navbar never overlaps or blocks header
          - Status at the side
          - If equipment:
              - equipment name
              - model code
              - model name
              - specification
              - quantity
              ---------------------
              - purpose
              - subject
              - location
              - endorsing professor
              - Section (sample ex. BSCS - 2B)
              - start of use
              - end of use
          - If resource:
              - title
              - author
              - course
              - year
              - category
              - abstract (short sentence + View More...)
              ---------------------
              - purpose
              - subject
              - location
              - endorsing professor
              - Section (sample ex. BSCS - 2B)
              - start of use
              - end of use
          - Cancel button at the left side (red)
          - Close button at the right side
          ───────────────────────────────────── */}
      {activeModalRequest && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-req-title"
          onClick={handleCloseDetails}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-2xl w-full shadow-2xl overflow-hidden my-auto relative transition-all animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Modal Top Bar: Req ID & Type on left, Status at the side (right) with Close button */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e0e0] bg-[#faf8f8] sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <span
                  id="modal-req-title"
                  className="text-xl font-bold text-[#550000] tracking-tight"
                >
                  {activeModalRequest.req_id}
                </span>
                <TypeBadge type={activeModalRequest.type} />
              </div>

              {/* Status at the side */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#666666] font-medium hidden sm:inline">
                    Status:
                  </span>
                  <StatusBadge status={activeModalRequest.status} />
                </div>

                {/* Close 'X' button */}
                <button
                  type="button"
                  onClick={handleCloseDetails}
                  className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  aria-label="Close request details modal"
                >
                  <IconClose />
                </button>
              </div>
            </div>

            {/* 2. Modal Scrollable Content */}
            <div className="p-6 max-h-[72vh] overflow-y-auto space-y-5 text-left text-sm">

              {/* ─── CASE A: EQUIPMENT ─── */}
              {activeModalRequest.type === "Equipment" ? (
                <>
                  {/* Top Section: Equipment Specifics */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#550000] uppercase tracking-wider">
                        Equipment Information
                      </span>
                      <span className="text-xs font-semibold text-[#666666] sm:hidden">
                        {activeModalRequest.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fdfbfb] p-4 rounded-xl border border-[#ece8e8]">
                      {/* Row 1: Equipment Name */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Equipment Name
                        </span>
                        <span className="font-semibold text-[#222222] block mt-0.5">
                          {activeModalRequest.equipment_name}
                        </span>
                      </div>

                      {/* Row 1: Model Code */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Model Code
                        </span>
                        <span className="font-semibold text-[#550000] block mt-0.5 text-xs bg-[#550000]/10 px-2 py-0.5 rounded w-fit">
                          {activeModalRequest.model_code}
                        </span>
                      </div>

                      {/* Row 2: Model Name */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Model Name
                        </span>
                        <span className="font-semibold text-[#222222] block mt-0.5 text-base">
                          {activeModalRequest.model_name}
                        </span>
                      </div>

                      {/* Row 2: Quantity */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Quantity
                        </span>
                        <span className="font-semibold text-[#222222] block mt-0.5">
                          {activeModalRequest.quantity} unit
                          {activeModalRequest.quantity > 1 ? "s" : ""}
                        </span>
                      </div>

                      {/* Row 3: Specification */}
                      <div className="sm:col-span-2">
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Specification
                        </span>
                        <p className="text-xs sm:text-sm text-[#444444] mt-1 m-0 leading-relaxed bg-white p-2.5 rounded-lg border border-[#e5e0e0]">
                          {activeModalRequest.specification}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ───────────────────── DIVIDER ───────────────────── */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="w-full border-t border-dashed border-[#d3d3d3]" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-3 text-xs font-semibold text-[#888888] uppercase tracking-wider">
                        Borrowing &amp; Schedule Details
                      </span>
                    </div>
                  </div>

                  {/* Bottom Section: Request Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white p-4 rounded-xl border border-[#e5e0e0]">
                    {/* Purpose */}
                    <div className="sm:col-span-2">
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Purpose
                      </span>
                      <p className="text-xs sm:text-sm text-[#222222] mt-0.5 m-0 leading-relaxed font-medium">
                        {activeModalRequest.purpose}
                      </p>
                    </div>

                    {/* Subject */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Subject
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.subject}
                      </span>
                    </div>

                    {/* Location */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Location
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.location}
                      </span>
                    </div>

                    {/* Endorsing Professor */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Endorsing Professor
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.endorsing_professor}
                      </span>
                    </div>

                    {/* Section (Sample ex. BSCS - 2B) */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Section
                      </span>
                      <span className="text-[#222222] font-semibold block mt-0.5">
                        {activeModalRequest.section}
                      </span>
                    </div>

                    {/* Start of Use */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Start of Use
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#222222] block mt-0.5">
                        {activeModalRequest.start_date}{" "}
                        <span className="text-gray-400 font-normal mx-0.5">•</span>{" "}
                        <span className="text-[#550000] font-bold">
                          {activeModalRequest.start_time}
                        </span>
                      </span>
                    </div>

                    {/* End of Use */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        End of Use
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#222222] block mt-0.5">
                        {activeModalRequest.end_date}{" "}
                        <span className="text-gray-400 font-normal mx-0.5">•</span>{" "}
                        <span className="text-[#550000] font-bold">
                          {activeModalRequest.end_time}
                        </span>
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                /* ─── CASE B: RESOURCE ─── */
                <>
                  {/* Top Section: Resource Specifics */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#550000] uppercase tracking-wider">
                        Learning Resource Information
                      </span>
                      <span className="text-xs font-semibold text-[#666666] sm:hidden">
                        {activeModalRequest.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fdfbfb] p-4 rounded-xl border border-[#ece8e8]">
                      {/* Title */}
                      <div className="sm:col-span-2">
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Title
                        </span>
                        <span className="font-semibold text-[#222222] block mt-0.5 text-base leading-snug">
                          {activeModalRequest.title}
                        </span>
                      </div>

                      {/* Author */}
                      <div className="sm:col-span-2">
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Author
                        </span>
                        <span className="font-medium text-[#222222] block mt-0.5">
                          {activeModalRequest.author}
                        </span>
                      </div>

                      {/* Course */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Course
                        </span>
                        <span className="font-medium text-[#222222] block mt-0.5">
                          {activeModalRequest.course}
                        </span>
                      </div>

                      {/* Year */}
                      <div>
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Year
                        </span>
                        <span className="font-medium text-[#222222] block mt-0.5">
                          {activeModalRequest.year}
                        </span>
                      </div>

                      {/* Category */}
                      <div className="sm:col-span-2">
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Category
                        </span>
                        <span className="inline-block font-medium text-xs text-[#550000] bg-[#550000]/10 border border-[#550000]/20 px-2.5 py-1 rounded-lg mt-0.5">
                          {activeModalRequest.category}
                        </span>
                      </div>

                      {/* Abstract: Short sentence with 'View More...' toggle */}
                      <div className="sm:col-span-2">
                        <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                          Abstract
                        </span>
                        <div className="text-xs sm:text-sm text-[#444444] mt-1 m-0 leading-relaxed bg-white p-3 rounded-lg border border-[#e5e0e0]">
                          {isAbstractExpanded ? (
                            <div>
                              <p className="m-0 leading-relaxed">
                                {activeModalRequest.abstract}
                              </p>
                              <button
                                type="button"
                                onClick={() => setIsAbstractExpanded(false)}
                                className="text-[#550000] font-semibold text-xs hover:underline mt-2 inline-flex items-center gap-1 cursor-pointer"
                              >
                                View Less
                              </button>
                            </div>
                          ) : (
                            <div>
                              <span>
                                {getShortAbstract(activeModalRequest.abstract)}
                              </span>{" "}
                              <button
                                type="button"
                                onClick={() => setIsAbstractExpanded(true)}
                                className="text-[#550000] font-semibold text-xs hover:underline inline-block cursor-pointer ml-1"
                              >
                                View More...
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ───────────────────── DIVIDER ───────────────────── */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="w-full border-t border-dashed border-[#d3d3d3]" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-3 text-xs font-semibold text-[#888888] uppercase tracking-wider">
                        Borrowing &amp; Schedule Details
                      </span>
                    </div>
                  </div>

                  {/* Bottom Section: Request Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white p-4 rounded-xl border border-[#e5e0e0]">
                    {/* Purpose */}
                    <div className="sm:col-span-2">
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Purpose
                      </span>
                      <p className="text-xs sm:text-sm text-[#222222] mt-0.5 m-0 leading-relaxed font-medium">
                        {activeModalRequest.purpose}
                      </p>
                    </div>

                    {/* Subject */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Subject
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.subject}
                      </span>
                    </div>

                    {/* Location */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Location
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.location}
                      </span>
                    </div>

                    {/* Endorsing Professor */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Endorsing Professor
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.endorsing_professor}
                      </span>
                    </div>

                    {/* Section (Sample ex. BSCS - 2B) */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Section
                      </span>
                      <span className="text-[#222222] font-semibold block mt-0.5">
                        {activeModalRequest.section}
                      </span>
                    </div>

                    {/* Start of Use */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Start of Use
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#222222] block mt-0.5">
                        {activeModalRequest.start_date}{" "}
                        <span className="text-gray-400 font-normal mx-0.5">•</span>{" "}
                        <span className="text-[#550000] font-bold">
                          {activeModalRequest.start_time}
                        </span>
                      </span>
                    </div>

                    {/* End of Use */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        End of Use
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-[#222222] block mt-0.5">
                        {activeModalRequest.end_date}{" "}
                        <span className="text-gray-400 font-normal mx-0.5">•</span>{" "}
                        <span className="text-[#550000] font-bold">
                          {activeModalRequest.end_time}
                        </span>
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Reason for Cancellation (Only for Cancelled Requests, directly beneath Borrowing & Schedule Details) */}
              {activeModalRequest.status?.toLowerCase() === "cancelled" && (
                <div>
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1 block">
                    Reason for Cancellation
                  </span>
                  <div className="bg-[#f7f3f3] border border-[#d3d3d3] rounded-xl p-3.5 text-sm text-[#222222] leading-relaxed">
                    {activeModalRequest.cancellation_reason || "No reason specified."}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Modal Actions Footer */}
            {/* Cancel button at the left side, Close button at the right side */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#faf8f8] border-t border-[#e5e0e0]">
              {/* Left Side: Cancel button (Active for Pending only; Disabled/Unavailable otherwise) */}
              <div>
                {activeModalRequest.status?.toLowerCase() === "pending" ? (
                  <button
                    type="button"
                    id="btn-modal-cancel-request"
                    onClick={() => handleCancelRequest(activeModalRequest.req_id)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] active:bg-[#991b1b] transition-all shadow-xs cursor-pointer flex items-center gap-2"
                    title={`Cancel request ${activeModalRequest.req_id}`}
                  >
                    Cancel Request
                  </button>
                ) : (
                  <button
                    type="button"
                    id="btn-modal-cancel-request-disabled"
                    disabled
                    aria-disabled="true"
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#d3d3d3] text-[#777777] border border-[#d3d3d3] cursor-not-allowed pointer-events-none transition-all shadow-none"
                    title="Cancellation is only available for pending requests"
                  >
                    Unavailable
                  </button>
                )}
              </div>

              {/* Right Side: Close button */}
              <button
                type="button"
                id="btn-close-modal"
                onClick={handleCloseDetails}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[#222222] bg-white hover:bg-gray-100 border border-[#d3d3d3] transition-colors cursor-pointer"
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
