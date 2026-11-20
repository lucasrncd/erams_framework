import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { getStoredUser, fetchLatestUserProfile } from "../../utils/authSession";
import { supabase } from "../../config/supabaseClient";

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

function IconAlert() {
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
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   FORMATTING & NORMALIZATION HELPERS
   ══════════════════════════════════════════════════════════════ */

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

/* Helper to format ISO datetime to clean date and time strings */
function formatDateTime(isoString) {
  if (!isoString) return { date: "—", time: "—" };
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return { date: "—", time: "—" };

  const dateStr = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const timeStr = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return { date: dateStr, time: timeStr };
}

/* Helper to format section e.g. "BSCS - 4B" */
function formatSection(course, year, block) {
  const parts = [];
  if (course) parts.push(course);
  const yearBlock = `${year || ""}${block || ""}`.trim();
  if (yearBlock) {
    return parts.length ? `${parts[0]} - ${yearBlock}` : yearBlock;
  }
  return parts[0] || "—";
}

/* Normalizes Supabase request rows into the exact UI shape */
function normalizeRequests(rows) {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => {
    const isEquipment = (row.type || "").toLowerCase() === "equipment";
    const type = isEquipment ? "Equipment" : "Resource";

    const startFormatted = formatDateTime(row.start_of_use);
    const endFormatted = formatDateTime(row.end_of_use);

    let mappedStatus = "Pending";
    const s = (row.status || "").toLowerCase().trim();
    if (s === "pending") mappedStatus = "Pending";
    else if (s === "approved") mappedStatus = "Approved";
    else if (s === "ready_to_claim" || s === "ready to claim") mappedStatus = "Ready to Claim";
    else if (s === "claimed") mappedStatus = "Claimed";
    else if (s === "borrowed") mappedStatus = "Borrowed";
    else if (s === "return_pending" || s === "return pending" || s === "request pending") mappedStatus = "return_pending";
    else if (s === "returned") mappedStatus = "Returned";
    else if (s === "completed") mappedStatus = "Completed";
    else if (s === "cancelled") mappedStatus = "Cancelled";
    else if (s === "rejected") mappedStatus = "Rejected";
    else mappedStatus = row.status || "Pending";

    const section = formatSection(row.course, row.year, row.block);

    const req_id = typeof row.reqform_id === "number"
      ? `REQ-${String(row.reqform_id).padStart(4, "0")}`
      : (String(row.reqform_id).startsWith("REQ-") ? row.reqform_id : `REQ-${row.reqform_id}`);

    if (isEquipment) {
      const eqRequests = Array.isArray(row.equipment_request_tbl) ? row.equipment_request_tbl : [];
      const equipments = eqRequests.map((item) => {
        const details = item.equipment_list_tbl || {};
        return {
          equipment_id: item.equipment_id,
          equipment_name: details.equipment_name || "Equipment Item",
          model_code: details.model_code || "—",
          model_name: details.model_name || details.equipment_name || "—",
          specification: details.specification || "No specifications provided.",
          category: details.category || "General",
          quantity_requested: Number(item.quantity_requested || 1),
        };
      });

      const totalQuantity = equipments.reduce((sum, item) => sum + item.quantity_requested, 0);
      const primaryItem = equipments[0] || {
        equipment_name: "Equipment",
        model_code: "—",
        model_name: "Equipment",
        specification: "No specifications provided.",
        quantity_requested: 1,
      };

      return {
        raw_id: row.reqform_id,
        reqform_id: row.reqform_id,
        req_id,
        type: "Equipment",
        equipments,
        equipment_name: primaryItem.equipment_name,
        model_code: primaryItem.model_code,
        model_name: primaryItem.model_name,
        specification: primaryItem.specification,
        quantity: totalQuantity,
        purpose: row.purpose || "—",
        subject: row.subject || "—",
        location: row.location || "—",
        endorsing_professor: row.endorsing_professor || "—",
        section,
        start_date: startFormatted.date,
        start_time: startFormatted.time,
        end_date: endFormatted.date,
        end_time: endFormatted.time,
        status: mappedStatus,
        cancellation_reason: row.cancellation_reason || null,
        rejection_reason: row.rejection_reason || null,
        return_requested_at: row.return_requested_at || null,
        is_late: row.is_late || false,
        late_minutes: row.late_minutes || 0,
        created_at: row.created_at,
      };
    } else {
      const resRequest = Array.isArray(row.resource_request_tbl) && row.resource_request_tbl.length > 0
        ? row.resource_request_tbl[0]
        : null;
      const resDetails = resRequest?.resource_list_tbl || {};

      return {
        raw_id: row.reqform_id,
        reqform_id: row.reqform_id,
        req_id,
        type: "Resource",
        title: resDetails.title || "Learning Resource",
        author: resDetails.authors || resDetails.author || "—",
        course: resDetails.course || row.course || "—",
        year: resDetails.year ? String(resDetails.year) : "—",
        category: resDetails.category || "General",
        abstract: resDetails.abstract || "No abstract available.",
        resource_code: resDetails.resource_code || "—",
        quantity: 1,
        purpose: row.purpose || "—",
        subject: row.subject || "—",
        location: row.address || row.location || "—",
        address: row.address || row.location || "—",
        endorsing_professor: row.endorsing_professor || "N/A",
        section,
        start_date: startFormatted.date,
        start_time: startFormatted.time,
        end_date: endFormatted.date,
        end_time: endFormatted.time,
        status: mappedStatus,
        cancellation_reason: row.cancellation_reason || null,
        rejection_reason: row.rejection_reason || null,
        return_requested_at: row.return_requested_at || null,
        is_late: row.is_late || false,
        late_minutes: row.late_minutes || 0,
        created_at: row.created_at,
      };
    }
  });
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
  const norm = (status || "").toLowerCase().trim();
  switch (norm) {
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
          Pending
        </span>
      );
    case "ready to claim":
    case "ready_to_claim":
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Ready to Claim
        </span>
      );
    case "approved":
      return (
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Approved
        </span>
      );
    case "borrowed":
    case "claimed":
      return (
        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          {norm === "borrowed" ? "Borrowed" : "Claimed"}
        </span>
      );
    case "return_pending":
    case "return pending":
    case "request pending":
      return (
        <span className="bg-amber-50 text-amber-800 border border-amber-300 px-3 py-1 rounded-full inline-flex flex-col items-center justify-center leading-tight whitespace-nowrap">
          <span className="text-[11px] font-bold">Request</span>
          <span className="text-[11px] font-bold">Pending</span>
        </span>
      );
    case "returned":
    case "completed":
      return (
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
          Returned
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          Cancelled
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Rejected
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

  // Requests state - initialized empty, filled via live API
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [returnModalRequest, setReturnModalRequest] = useState(null);
  const [cancelModalRequest, setCancelModalRequest] = useState(null);

  // Filter and search states
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [activeModalRequest, setActiveModalRequest] = useState(null);
  const [isAbstractExpanded, setIsAbstractExpanded] = useState(false);
  const [alertNotification, setAlertNotification] = useState(null);

  // Fetch requests for user
  const fetchUserRequests = useCallback(async (userId) => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      let res;
      try {
        res = await fetch(`/api/requests/user/${encodeURIComponent(userId)}`);
      } catch {
        res = await fetch(`http://localhost:5000/api/requests/user/${encodeURIComponent(userId)}`);
      }

      if (!res.ok) {
        res = await fetch(`http://localhost:5000/api/requests/user/${encodeURIComponent(userId)}`);
      }

      const json = await res.json().catch(() => null);

      if (json && json.success && Array.isArray(json.data)) {
        setRequests(normalizeRequests(json.data));
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Error fetching live requests:", err);
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch active user session on mount and load requests
  useEffect(() => {
    let isMounted = true;

    async function initUserAndRequests() {
      setIsLoading(true);
      let user = getStoredUser();
      let uid = user?.id || user?.user_id;

      if (!uid) {
        try {
          const { data } = await supabase.auth.getUser();
          if (data?.user?.id) {
            uid = data.user.id;
          }
        } catch (authErr) {
          console.warn("Could not retrieve user from Supabase client:", authErr);
        }
      }

      if (!uid) {
        try {
          const fresh = await fetchLatestUserProfile();
          uid = fresh?.id || fresh?.user_id;
        } catch (freshErr) {
          console.warn("Could not fetch latest user profile:", freshErr);
        }
      }

      if (isMounted) {
        if (uid) {
          setCurrentUserId(uid);
          await fetchUserRequests(uid);
        } else {
          setIsLoading(false);
        }
      }
    }

    initUserAndRequests();

    return () => {
      isMounted = false;
    };
  }, [fetchUserRequests]);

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
      if (selectedStatus !== "All Statuses") {
        const selNorm = selectedStatus.toLowerCase().replace(/\s+/g, "_");
        const reqNorm = (req.status || "").toLowerCase().replace(/\s+/g, "_");
        if (selNorm === "claimed" || selNorm === "borrowed") {
          if (reqNorm !== "claimed" && reqNorm !== "borrowed") return false;
        } else if (selNorm === "request_pending" || selNorm === "return_pending") {
          if (reqNorm !== "return_pending" && reqNorm !== "request_pending") return false;
        } else if (selNorm !== reqNorm) {
          return false;
        }
      }
      // Search query across multiple fields
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = (req.req_id || "").toLowerCase().includes(query);
        const matchesType = (req.type || "").toLowerCase().includes(query);
        const matchesItem =
          req.type === "Equipment"
            ? (req.model_name || "").toLowerCase().includes(query) ||
              (req.equipment_name || "").toLowerCase().includes(query) ||
              (req.model_code || "").toLowerCase().includes(query) ||
              (req.equipments || []).some(
                (eq) =>
                  (eq.model_name || "").toLowerCase().includes(query) ||
                  (eq.equipment_name || "").toLowerCase().includes(query) ||
                  (eq.model_code || "").toLowerCase().includes(query)
              )
            : (req.title || "").toLowerCase().includes(query) ||
              (req.author || "").toLowerCase().includes(query);
        const matchesSubject = (req.subject || "").toLowerCase().includes(query);
        const matchesLocation = (req.location || "").toLowerCase().includes(query);
        const matchesProf = (req.endorsing_professor || "").toLowerCase().includes(query);
        const matchesSection = (req.section || "").toLowerCase().includes(query);
        const matchesStatus =
          (req.status || "").toLowerCase().includes(query) ||
          ((req.status || "").toLowerCase() === "return_pending" &&
            ("request pending".includes(query) || "return pending".includes(query)));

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

  // Cancel pending request handler
  const handleCancelRequest = async (reqId) => {
    const targetReq = requests.find(
      (r) => r.raw_id === reqId || r.reqform_id === reqId || r.req_id === reqId
    );
    const targetFormId = targetReq?.raw_id || targetReq?.reqform_id || reqId;

    setIsCancelling(true);
    try {
      let res;
      const body = JSON.stringify({
        user_id: currentUserId,
        cancellation_reason: "Cancelled by the borrower.",
      });

      try {
        res = await fetch(`/api/requests/${targetFormId}/cancel`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      } catch {
        res = await fetch(`http://localhost:5000/api/requests/${targetFormId}/cancel`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      if (!res.ok) {
        res = await fetch(`http://localhost:5000/api/requests/${targetFormId}/cancel`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.error || "Failed to cancel request.");
      }

      // Update local state
      setRequests((prev) =>
        prev.map((r) =>
          r.raw_id === targetFormId || r.reqform_id === targetFormId || r.req_id === reqId
            ? {
                ...r,
                status: "Cancelled",
                cancellation_reason: "Cancelled by the borrower.",
              }
            : r
        )
      );

      if (
        activeModalRequest &&
        (activeModalRequest.raw_id === targetFormId ||
          activeModalRequest.reqform_id === targetFormId ||
          activeModalRequest.req_id === reqId)
      ) {
        setActiveModalRequest((prev) => ({
          ...prev,
          status: "Cancelled",
          cancellation_reason: "Cancelled by the borrower.",
        }));
      }

      const displayId = targetReq?.req_id || `#${targetFormId}`;
      setAlertNotification({
        type: "success",
        message: `Request ${displayId} has been successfully cancelled.`,
      });
      setTimeout(() => {
        setAlertNotification(null);
      }, 4500);
    } catch (err) {
      console.error("Cancellation error:", err);
      setAlertNotification({
        type: "error",
        message: err.message || "Failed to cancel request.",
      });
      setTimeout(() => {
        setAlertNotification(null);
      }, 4500);
    } finally {
      setIsCancelling(false);
    }
  };

  // Return item handler
  const handleReturnItem = async (reqToReturn) => {
    if (!reqToReturn) return;
    const formId = reqToReturn.raw_id || reqToReturn.reqform_id;
    if (!formId) return;

    let uid = currentUserId;
    if (!uid) {
      const stored = getStoredUser();
      uid = stored?.id || stored?.user_id;
    }

    if (!uid) {
      setAlertNotification({
        type: "error",
        message: "User session is missing. Please log in again.",
      });
      return;
    }

    setIsReturning(true);
    try {
      const body = JSON.stringify({ user_id: uid });
      let res;

      try {
        res = await fetch(`/api/requests/${formId}/return-item`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      } catch {
        res = await fetch(`http://localhost:5000/api/requests/${formId}/return-item`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      if (!res.ok) {
        res = await fetch(`http://localhost:5000/api/requests/${formId}/return-item`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });
      }

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.error || "Failed to mark item as returned.");
      }

      // Update local state so row's status immediately changes to return_pending
      setRequests((prev) =>
        prev.map((r) =>
          r.raw_id === formId || r.reqform_id === formId || r.req_id === reqToReturn.req_id
            ? {
                ...r,
                status: "return_pending",
                return_requested_at: json?.data?.return_requested_at || new Date().toISOString(),
                is_late: json?.is_late ?? false,
                late_minutes: json?.late_minutes ?? 0,
              }
            : r
        )
      );

      if (
        activeModalRequest &&
        (activeModalRequest.raw_id === formId ||
          activeModalRequest.reqform_id === formId ||
          activeModalRequest.req_id === reqToReturn.req_id)
      ) {
        setActiveModalRequest((prev) => ({
          ...prev,
          status: "return_pending",
          return_requested_at: json?.data?.return_requested_at || new Date().toISOString(),
          is_late: json?.is_late ?? false,
          late_minutes: json?.late_minutes ?? 0,
        }));
      }

      setReturnModalRequest(null);

      // Handle toast notification
      if (json?.is_late) {
        setAlertNotification({
          type: "warning",
          message: `Return submitted, but exceeded the 30-minute grace period (${json.late_minutes} mins late). A late return warning was recorded on your profile.`,
        });
      } else {
        setAlertNotification({
          type: "success",
          message: "Item return requested successfully within the grace period. Pending admin verification.",
        });
      }

      setTimeout(() => {
        setAlertNotification(null);
      }, 6000);
    } catch (err) {
      console.error("Return item error:", err);
      setAlertNotification({
        type: "error",
        message: err.message || "Failed to submit return request.",
      });
      setTimeout(() => {
        setAlertNotification(null);
      }, 5000);
    } finally {
      setIsReturning(false);
    }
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
            className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
              alertNotification.type === "error"
                ? "bg-red-50 border-red-200 text-red-800"
                : alertNotification.type === "warning"
                ? "bg-amber-50 border-amber-300 text-amber-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {alertNotification.type === "warning" || alertNotification.type === "error" ? (
                <IconAlert />
              ) : (
                <IconCheck />
              )}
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
                <option value="Approved">Approved</option>
                <option value="Ready to Claim">Ready to Claim</option>
                <option value="Claimed">Claimed</option>
                <option value="Borrowed">Borrowed</option>
                <option value="Request Pending">Request Pending</option>
                <option value="Returned">Returned</option>
                <option value="Rejected">Rejected</option>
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
                {isLoading ? (
                  /* Loading State */
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center bg-white">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-7 h-7 border-3 border-[#550000] border-t-transparent rounded-full animate-spin" />
                        <p className="text-sm text-[#666666] font-medium m-0">
                          Loading requests...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredRequests.length > 0 ? (
                  filteredRequests.map((req) => (
                    <tr
                      key={req.req_id}
                      className="border-b border-[#f0f0f0] hover:bg-[#faf8f8] transition-colors"
                    >
                      {/* 1. Req ID */}
                      <td className="px-4 py-3.5 text-sm font-semibold text-[#550000] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(req)}
                          className="text-[#550000] hover:underline cursor-pointer font-semibold text-left p-0 bg-transparent border-0"
                          title={`View details for ${req.req_id}`}
                        >
                          {req.req_id}
                        </button>
                      </td>

                      {/* 2. Type */}
                      <td className="px-4 py-3.5 text-sm whitespace-nowrap">
                        <TypeBadge type={req.type} />
                      </td>

                      {/* 3. Item: Model name if Equipment, Title if Resource */}
                      <td className="px-4 py-3.5 text-sm font-medium text-[#222222]">
                        {req.type === "Equipment" ? (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span>{req.model_name}</span>
                            {req.equipments && req.equipments.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleOpenDetails(req)}
                                className="text-xs font-semibold text-[#550000] bg-[#550000]/10 hover:bg-[#550000]/20 px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap"
                                title="View all requested items"
                              >
                                +{req.equipments.length - 1} more
                              </button>
                            )}
                          </div>
                        ) : (
                          req.title
                        )}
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

                      {/* 7. Action column */}
                      <td className="px-4 py-3.5 text-sm text-center whitespace-nowrap">
                        {(() => {
                          const s = (req.status || "").toLowerCase().trim();
                          if (s === "pending") {
                            return (
                              <button
                                type="button"
                                onClick={() => setCancelModalRequest(req)}
                                className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-300 hover:bg-red-100 hover:text-red-800 transition-all cursor-pointer shadow-2xs"
                                title={`Cancel request ${req.req_id}`}
                              >
                                Cancel
                              </button>
                            );
                          }
                          if (s === "ready_to_claim" || s === "ready to claim") {
                            return (
                              <button
                                type="button"
                                disabled
                                aria-disabled="true"
                                className="bg-gray-100 text-gray-500 border border-gray-300 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-not-allowed select-none"
                                title="Available once item is borrowed"
                              >
                                Return Item
                              </button>
                            );
                          }
                          if (s === "borrowed") {
                            return (
                              <button
                                type="button"
                                onClick={() => setReturnModalRequest(req)}
                                className="bg-[#550000] hover:bg-[#3a0000] text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                                title={`Return item for ${req.req_id}`}
                              >
                                Return Item
                              </button>
                            );
                          }
                          if (s === "return_pending" || s === "return pending" || s === "request pending") {
                            return (
                              <span
                                className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 select-none whitespace-nowrap"
                                title="Return requested, awaiting admin verification"
                              >
                                Awaiting Verification
                              </span>
                            );
                          }
                          return (
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(req)}
                              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#550000] text-white hover:bg-[#3a0000] active:scale-95 transition-all shadow-2xs cursor-pointer"
                              title={`View details for ${req.req_id}`}
                              aria-label={`View details for request ${req.req_id}`}
                            >
                              View Details
                            </button>
                          );
                        })()}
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
                        {requests.length === 0 ? (
                          <>
                            <h3 className="text-base font-bold text-[#222222] m-0">
                              No Requests Yet
                            </h3>
                            <p className="text-sm text-[#666666] max-w-sm m-0">
                              You haven&apos;t submitted any equipment or learning resource requests yet. Click &apos;+ New Request&apos; above to submit your first request.
                            </p>
                          </>
                        ) : (
                          <>
                            <h3 className="text-base font-bold text-[#222222] m-0">
                              No requests found
                            </h3>
                            <p className="text-sm text-[#666666] max-w-sm m-0">
                              We couldn&apos;t find any requests matching your filters or search query.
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
                          </>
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
              - location / current address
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
                        Equipment Information {activeModalRequest.equipments?.length > 1 ? `(${activeModalRequest.equipments.length} Items)` : ""}
                      </span>
                      <span className="text-xs font-semibold text-[#666666] sm:hidden">
                        {activeModalRequest.status}
                      </span>
                    </div>

                    {activeModalRequest.equipments && activeModalRequest.equipments.length > 1 ? (
                      <div className="space-y-3">
                        {activeModalRequest.equipments.map((eq, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#fdfbfb] p-4 rounded-xl border border-[#ece8e8]"
                          >
                            <div>
                              <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                                Equipment Name
                              </span>
                              <span className="font-semibold text-[#222222] block mt-0.5">
                                {eq.equipment_name}
                              </span>
                            </div>

                            <div>
                              <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                                Model Code
                              </span>
                              <span className="font-semibold text-[#550000] block mt-0.5 text-xs bg-[#550000]/10 px-2 py-0.5 rounded w-fit">
                                {eq.model_code}
                              </span>
                            </div>

                            <div>
                              <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                                Model Name
                              </span>
                              <span className="font-semibold text-[#222222] block mt-0.5 text-base">
                                {eq.model_name}
                              </span>
                            </div>

                            <div>
                              <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                                Quantity
                              </span>
                              <span className="font-semibold text-[#222222] block mt-0.5">
                                {eq.quantity_requested} unit{eq.quantity_requested > 1 ? "s" : ""}
                              </span>
                            </div>

                            <div className="sm:col-span-2">
                              <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                                Specification
                              </span>
                              <p className="text-xs sm:text-sm text-[#444444] mt-1 m-0 leading-relaxed bg-white p-2.5 rounded-lg border border-[#e5e0e0]">
                                {eq.specification}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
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
                    )}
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
                              {activeModalRequest.abstract && activeModalRequest.abstract.length > 130 && (
                                <button
                                  type="button"
                                  onClick={() => setIsAbstractExpanded(true)}
                                  className="text-[#550000] font-semibold text-xs hover:underline inline-block cursor-pointer ml-1"
                                >
                                  View More...
                                </button>
                              )}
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

                    {/* Location / Current Address */}
                    <div>
                      <span className="text-xs font-semibold text-[#777777] uppercase tracking-wider block">
                        Current Address
                      </span>
                      <span className="text-[#222222] font-medium block mt-0.5">
                        {activeModalRequest.address || activeModalRequest.location}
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

              {/* Reason for Cancellation (Only for Cancelled Requests) */}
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

              {/* Reason for Rejection (Only for Rejected Requests) */}
              {activeModalRequest.status?.toLowerCase() === "rejected" && (
                <div>
                  <span className="text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1 block">
                    Reason for Rejection
                  </span>
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-sm text-[#222222] leading-relaxed">
                    {activeModalRequest.rejection_reason || "No reason specified."}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Modal Actions Footer */}
            {/* Cancel button at the left side, Close button at the right side */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#faf8f8] border-t border-[#e5e0e0]">
              {/* Left Side: Cancel or Return button based on status */}
              <div>
                {activeModalRequest.status?.toLowerCase() === "pending" ? (
                  <button
                    type="button"
                    id="btn-modal-cancel-request"
                    disabled={isCancelling}
                    onClick={() => setCancelModalRequest(activeModalRequest)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] active:bg-[#991b1b] transition-all shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
                    title={`Cancel request ${activeModalRequest.req_id}`}
                  >
                    {isCancelling ? "Cancelling..." : "Cancel Request"}
                  </button>
                ) : activeModalRequest.status?.toLowerCase() === "borrowed" ? (
                  <button
                    type="button"
                    id="btn-modal-return-item"
                    disabled={isReturning}
                    onClick={() => setReturnModalRequest(activeModalRequest)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#550000] hover:bg-[#3a0000] active:scale-95 transition-all shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
                    title={`Return item for ${activeModalRequest.req_id}`}
                  >
                    Return Item
                  </button>
                ) : activeModalRequest.status === "return_pending" ||
                  activeModalRequest.status?.toLowerCase() === "return pending" ||
                  activeModalRequest.status?.toLowerCase() === "request pending" ? (
                  <span
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 select-none whitespace-nowrap"
                    title="Return requested, awaiting admin verification"
                  >
                    Awaiting Verification
                  </span>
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

      {/* ─────────────────────────────────────
          F. CONFIRM RETURN ITEM MODAL
          ───────────────────────────────────── */}
      {returnModalRequest && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="return-modal-title"
          onClick={() => !isReturning && setReturnModalRequest(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-md w-full shadow-2xl overflow-hidden p-6 relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="return-modal-title" className="text-lg font-bold text-[#550000] m-0">
              Confirm Item Return
            </h3>
            <p className="text-sm text-[#444444] mt-2 mb-6 leading-relaxed">
              Are you sure you want to mark this item as returned? This will log your return timestamp immediately and notify the admin for verification.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isReturning}
                onClick={() => setReturnModalRequest(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#222222] bg-white hover:bg-gray-100 border border-[#d3d3d3] transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isReturning}
                onClick={() => handleReturnItem(returnModalRequest)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#550000] hover:bg-[#3a0000] active:scale-95 transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isReturning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  "Confirm Return"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────
          G. CONFIRM CANCEL REQUEST MODAL
          ───────────────────────────────────── */}
      {cancelModalRequest && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          onClick={() => !isCancelling && setCancelModalRequest(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#d3d3d3] max-w-md w-full shadow-2xl overflow-hidden p-6 relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="cancel-modal-title" className="text-lg font-bold text-[#550000] m-0">
              Confirm Request Cancellation
            </h3>
            <p className="text-sm text-[#444444] mt-2 mb-6 leading-relaxed">
              Are you sure you want to cancel request <strong className="text-[#222222]">{cancelModalRequest.req_id}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setCancelModalRequest(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#222222] bg-white hover:bg-gray-100 border border-[#d3d3d3] transition-colors cursor-pointer disabled:opacity-50"
              >
                Keep Request
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={async () => {
                  const reqId = cancelModalRequest.raw_id || cancelModalRequest.reqform_id;
                  await handleCancelRequest(reqId);
                  setCancelModalRequest(null);
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] active:bg-[#991b1b] transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {isCancelling ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  "Confirm Cancel"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
