import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar   from "../../components/Navbar";
import StatCard from "../../components/StatCard";
import { getStoredUser, fetchLatestUserProfile } from "../../utils/authSession";
import { supabase } from "../../config/supabaseClient";
import "../../css/UserDashboard.css";

/**
 * UserDashboard — ERAMS
 *
 * Supports both Student and Faculty roles via the `user` prop:
 *   { name: string, role: "student" | "faculty" }
 *
 * Sections:
 *   A. Navbar          — via <Navbar /> component
 *   B. Welcome Banner  — greeting + subtitle + "+ New Request" CTA
 *   C. Last Requested  — most recent request (ID, item, schedule, status)
 *   D. Statistics      — 4-column KPI grid w/ time-filter dropdown
 *   E. Quick Actions   — 4-card action grid
 */

/* ══════════════════════════════════════════════════════════════
   INLINE SVG ICONS (no external dependency)
   ══════════════════════════════════════════════════════════════ */

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5"  y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconClipboard() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
  );
}

function IconList() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <line x1="8"  y1="6"  x2="21"   y2="6"  />
      <line x1="8"  y1="12" x2="21"   y2="12" />
      <line x1="8"  y1="18" x2="21"   y2="18" />
      <line x1="3"  y1="6"  x2="3.01" y2="6"  />
      <line x1="3"  y1="12" x2="3.01" y2="12" />
      <line x1="3"  y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function IconGrid() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <rect x="3"  y="3"  width="7" height="7" />
      <rect x="14" y="3"  width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3"  y="14" width="7" height="7" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   LIVE REQUEST HELPERS
   ══════════════════════════════════════════════════════════════ */

function formatRequestId(id) {
  if (id === null || id === undefined) return "—";
  if (typeof id === "number") return `REQ-${String(id).padStart(4, "0")}`;
  const value = String(id);
  return value.startsWith("REQ-") ? value : `REQ-${value}`;
}

function formatSchedulePart(isoString) {
  if (!isoString) return { date: "—", time: "—" };
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "—" };
  return {
    date: d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  };
}

function formatStatusLabel(status) {
  const raw = (status || "").toLowerCase().trim();
  if (!raw) return "Pending";
  if (raw === "ready_to_claim" || raw === "ready to claim") return "Ready to Claim";
  if (
    raw === "return_pending" ||
    raw === "return pending" ||
    raw === "request pending"
  ) {
    return "Request Pending";
  }
  return raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/* Normalizes live /api/requests/user/:userId rows into the dashboard shape */
function normalizeDashboardRequests(rows) {
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => {
    const isEquipment = (row.type || "").toLowerCase() === "equipment";
    const start = formatSchedulePart(row.start_of_use);
    const end = formatSchedulePart(row.end_of_use);

    let itemTitle;
    let itemMeta;

    if (isEquipment) {
      const eqRequests = Array.isArray(row.equipment_request_tbl)
        ? row.equipment_request_tbl
        : [];
      const primary = eqRequests[0]?.equipment_list_tbl || {};
      const extraCount = Math.max(eqRequests.length - 1, 0);

      const equipmentName = primary.equipment_name || "Equipment";
      const specification = primary.specification
        ? ` (${primary.specification})`
        : "";
      itemTitle =
        extraCount > 0
          ? `${equipmentName}${specification} +${extraCount} more`
          : `${equipmentName}${specification}`;
      itemMeta =
        [primary.model_name, primary.model_code].filter(Boolean).join(" - ") ||
        "—";
    } else {
      const resRequest =
        Array.isArray(row.resource_request_tbl) && row.resource_request_tbl.length > 0
          ? row.resource_request_tbl[0]
          : null;
      const resDetails = resRequest?.resource_list_tbl || {};
      itemTitle = resDetails.title || "Learning Resource";
      itemMeta =
        resDetails.authors ||
        resDetails.author ||
        resDetails.resource_code ||
        "—";
    }

    return {
      raw_id: row.reqform_id,
      req_id: formatRequestId(row.reqform_id),
      type: isEquipment ? "Equipment" : "Resource",
      itemTitle,
      itemMeta,
      startDate: start.date,
      startTime: start.time,
      endDate: end.date,
      endTime: end.time,
      status: formatStatusLabel(row.status),
      rawStatus: (row.status || "").toLowerCase().trim(),
      created_at: row.created_at,
    };
  });
}

/* Local-time timeframe check for the Statistics dropdown */
function isInTimeframe(createdAt, filter) {
  if (!createdAt) return false;
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return false;

  const now = new Date();

  if (filter === "day") {
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth() &&
      created.getDate() === now.getDate()
    );
  }

  if (filter === "week") {
    // Current local calendar week, Monday → Sunday
    const start = new Date(now);
    const offset = (now.getDay() + 6) % 7;
    start.setDate(now.getDate() - offset);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return created >= start && created < end;
  }

  if (filter === "month") {
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth()
    );
  }

  return true;
}

function DashboardStatusBadge({ status }) {
  const norm = (status || "").toLowerCase().trim();

  let classes = "bg-amber-50 text-amber-700 border-amber-200";
  let dot = "bg-amber-500";

  if (norm === "ready to claim" || norm === "approved") {
    classes = "bg-emerald-50 text-emerald-700 border-emerald-200";
    dot = "bg-emerald-500";
  } else if (norm === "borrowed" || norm === "claimed") {
    classes = "bg-blue-50 text-blue-700 border-blue-200";
    dot = "bg-blue-500";
  } else if (norm === "returned" || norm === "completed") {
    classes = "bg-gray-100 text-gray-700 border-gray-200";
    dot = "bg-gray-500";
  } else if (norm === "cancelled") {
    classes = "bg-red-50 text-red-700 border-red-200";
    dot = "bg-red-500";
  } else if (norm === "rejected") {
    classes = "bg-rose-50 text-rose-700 border-rose-200";
    dot = "bg-rose-500";
  } else if (norm === "request pending") {
    classes = "bg-amber-50 text-amber-800 border-amber-300";
    dot = "bg-amber-500";
  }

  return (
    <span
      className={`inline-flex items-center gap-2 border px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap ${classes}`}
    >
      <span className={`w-2 h-2 rounded-full ${dot}`} />
      {status}
    </span>
  );
}

const STAT_CARDS = [
  { id: "total",   label: "Total Request",  sub: "Selected period" },
  { id: "pending", label: "Pending",        sub: "Awaiting approval" },
  { id: "ready",   label: "Ready to Claim", sub: "Preparing" },
  { id: "done",    label: "Completed",      sub: "Returned Items" },
];

const ACTIONS = [
  {
    id:    "new-request",
    title: "New Request",
    sub:   "Submit a new request",
    icon:  <IconClipboard />,
    to:    "/request",
  },
  {
    id:    "view-request",
    title: "View My Request",
    sub:   "Track your submitted requests",
    icon:  <IconList />,
    to:    "/requests",
  },
  {
    id:    "catalog",
    title: "List Catalog",
    sub:   "Browse available items",
    icon:  <IconGrid />,
    to:    "/catalog",
  },
  {
    id:    "profile",
    title: "My Profile",
    sub:   "View and edit your profile",
    icon:  <IconUser />,
    to:    "/user/profile",
  },
];

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════ */
export default function UserDashboard({
  user = null,
}) {
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState(() => {
    const stored = getStoredUser();
    if (stored) return stored;
    if (user && user.name !== "John Doe") return user;
    return null;
  });

  useEffect(() => {
    let isMounted = true;

    const stored = getStoredUser();
    if (stored && isMounted) {
      setUserProfile(stored);
    }

    async function loadLatestProfile() {
      const latest = await fetchLatestUserProfile();
      if (isMounted && latest) {
        setUserProfile(latest);
      }
    }

    loadLatestProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Statistics time-filter dropdown — "day" | "week" | "month"
   * "This Day" is the default selected option.
   */
  const [statFilter, setStatFilter] = useState("day");

  // Live requests for the signed-in user (same endpoint as MyRequests)
  const [requests, setRequests] = useState([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [isBackendOff, setIsBackendOff] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadRequests() {
      setIsLoadingRequests(true);

      let uid = null;
      try {
        const stored = getStoredUser();
        uid = stored?.id || stored?.user_id || null;

        if (!uid) {
          const { data } = await supabase.auth.getUser();
          uid = data?.user?.id || null;
        }

        if (!uid) {
          const fresh = await fetchLatestUserProfile();
          uid = fresh?.id || fresh?.user_id || null;
        }
      } catch (err) {
        console.warn("Could not resolve current user:", err);
      }

      if (!uid) {
        if (isMounted) {
          setRequests([]);
          setIsBackendOff(false);
          setIsLoadingRequests(false);
        }
        return;
      }

      try {
        let res;
        try {
          res = await fetch(`/api/requests/user/${encodeURIComponent(uid)}`);
        } catch {
          res = await fetch(
            `http://localhost:5000/api/requests/user/${encodeURIComponent(uid)}`
          );
        }

        if (!res.ok) {
          res = await fetch(
            `http://localhost:5000/api/requests/user/${encodeURIComponent(uid)}`
          );
        }

        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const json = await res.json().catch(() => null);

        if (isMounted) {
          if (json && json.success && Array.isArray(json.data)) {
            setRequests(normalizeDashboardRequests(json.data));
          } else {
            setRequests([]);
          }
          setIsBackendOff(false);
        }
      } catch (err) {
        console.error("Error fetching dashboard requests:", err);
        if (isMounted) {
          setRequests([]);
          setIsBackendOff(true);
        }
      } finally {
        if (isMounted) {
          setIsLoadingRequests(false);
        }
      }
    }

    loadRequests();

    return () => {
      isMounted = false;
    };
  }, []);

  // Most recent request (newest created_at first)
  const lastRequest = useMemo(() => {
    if (!requests.length) return null;
    return [...requests].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    )[0];
  }, [requests]);

  // Statistics counts for the selected timeframe
  const stats = useMemo(() => {
    if (isBackendOff) {
      return { total: "--", pending: "--", ready: "--", done: "--" };
    }

    const filtered = requests.filter((req) =>
      isInTimeframe(req.created_at, statFilter)
    );

    return {
      total: filtered.length,
      pending: filtered.filter((req) => req.rawStatus === "pending").length,
      ready: filtered.filter(
        (req) =>
          req.rawStatus === "ready_to_claim" || req.rawStatus === "ready to claim"
      ).length,
      done: filtered.filter(
        (req) => req.rawStatus === "returned" || req.rawStatus === "completed"
      ).length,
    };
  }, [requests, statFilter, isBackendOff]);

  // Extract only the primary first name
  const rawFirstName = userProfile?.first_name || userProfile?.name || user?.first_name || user?.name || 'User';
  const primaryFirstName = rawFirstName.trim().split(/\s+/)[0] || 'User';

  return (
    <div className="ud-page">

      {/* ═══════════════════════════════════════
          A. NAVBAR (extracted component)
          ═══════════════════════════════════════ */}
      <Navbar />

      {/* ═══════════════════════════════════════
          MAIN CONTENT
          ═══════════════════════════════════════ */}
      <main className="ud-main" aria-label="Dashboard content">

        {/* ─────────────────────────────────────
            B. WELCOME BANNER
            ───────────────────────────────────── */}
        <section className="ud-banner" aria-labelledby="ud-greeting">

          {/* Left: greeting + subtitle */}
          <div className="ud-banner__text">
            <h1 id="ud-greeting" className="ud-banner__greeting text-2xl sm:text-3xl font-bold text-[#550000]">
              Welcome, {primaryFirstName}!
            </h1>
            <p className="ud-banner__sub">
              Track your active borrowing requests, monitor real-time resource
              availability, and manage your reservations in one place.
            </p>
          </div>

          {/* Right: CTA */}
          <button
            id="btn-new-request"
            type="button"
            className="ud-banner__cta"
            onClick={() => navigate("/request")}
            aria-label="Submit a new request"
          >
            <IconPlus />
            New Request
          </button>

        </section>

        {/* ─────────────────────────────────────
            C. LAST REQUESTED ITEM
            ───────────────────────────────────── */}
        <section className="ud-availability" aria-labelledby="ud-last-title">
          <div className="ud-avail__header">
            <h2 id="ud-last-title" className="ud-section__title" style={{ margin: 0 }}>
              Last Requested Item
            </h2>
          </div>

          <Link
            to="/user/requests"
            className="block bg-white rounded-2xl border border-[#d3d3d3] p-5 sm:p-6 shadow-xs cursor-pointer hover:border-[#a12f2f] transition-all"
            aria-label="View your requests"
          >
            {isBackendOff ? (
              <p className="text-sm font-semibold text-red-600 m-0" role="alert">
                ⚠️ Unable to load last requested item. Server connection offline.
              </p>
            ) : isLoadingRequests ? (
              <div
                className="animate-pulse space-y-3"
                aria-label="Loading last requested item"
              >
                <div className="flex items-center gap-2">
                  <div className="h-5 w-24 rounded bg-[#e8e4e4]" />
                  <div className="h-5 w-16 rounded bg-[#f0eded]" />
                </div>
                <div className="h-4 w-2/3 rounded bg-[#e8e4e4]" />
                <div className="h-3 w-1/2 rounded bg-[#f0eded]" />
              </div>
            ) : lastRequest ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4 w-full">
                {/* Col 1: Request ID + stacked type capsule */}
                <div className="sm:col-span-2">
                  <span className="block text-xl font-extrabold text-[#550000] leading-tight">
                    {lastRequest.req_id}
                  </span>
                  <span
                    className={`mt-1.5 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold border ${
                      lastRequest.type === "Equipment"
                        ? "bg-[#550000]/10 text-[#550000] border-[#550000]/20"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {lastRequest.type}
                  </span>
                </div>

                {/* Col 2: Item name + model/author details */}
                <div className="sm:col-span-4 min-w-0">
                  <p className="text-sm font-medium text-[#666666] leading-snug m-0 break-words">
                    {lastRequest.type === "Equipment"
                      ? lastRequest.itemTitle.replace(/\s*\(.*?\)\s*/g, "").trim()
                      : lastRequest.itemTitle}
                  </p>
                  <p className="text-base sm:text-lg font-extrabold text-[#111111] mt-0.5 m-0 break-words">
                    {lastRequest.itemMeta}
                  </p>
                </div>

                {/* Col 3: Start → End schedule */}
                <div className="sm:col-span-4 flex items-center justify-center gap-4 text-center">
                  <div>
                    <span className="block text-sm sm:text-base font-semibold text-[#333333]">
                      {lastRequest.startDate}
                    </span>
                    <span className="block text-sm sm:text-base font-extrabold text-[#111111]">
                      {lastRequest.startTime}
                    </span>
                  </div>
                  <span
                    className="text-[#666666] font-semibold"
                    aria-hidden="true"
                  >
                    →
                  </span>
                  <div>
                    <span className="block text-sm sm:text-base font-semibold text-[#333333]">
                      {lastRequest.endDate}
                    </span>
                    <span className="block text-sm sm:text-base font-extrabold text-[#111111]">
                      {lastRequest.endTime}
                    </span>
                  </div>
                </div>

                {/* Col 4: Status badge on the far right */}
                <div className="sm:col-span-2 flex sm:justify-end items-center">
                  <DashboardStatusBadge status={lastRequest.status} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#666666] m-0">
                No requests submitted yet.
              </p>
            )}
          </Link>
        </section>

        {/* ─────────────────────────────────────
            D. STATISTICS SECTION
            ───────────────────────────────────── */}
        <section className="ud-stats" aria-labelledby="ud-stats-title">

          {/* Header row: title (left) + time-filter dropdown (right) */}
          <div className="ud-stats__header">
            <h2 id="ud-stats-title" className="ud-section__title" style={{ margin: 0 }}>
              Statistics
            </h2>
            <select
              id="stats-time-filter"
              className="ud-stats__filter"
              value={statFilter}
              onChange={(e) => setStatFilter(e.target.value)}
              aria-label="Filter statistics by time period"
            >
              <option value="day">This Day</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          {/* 4-column KPI grid — uses <StatCard /> */}
          <div className="ud-stats__grid">
            {STAT_CARDS.map((stat) => (
              <StatCard
                key={stat.id}
                id={`stat-${stat.id}`}
                label={stat.label}
                sub={stat.sub}
                value={stats[stat.id]}
              />
            ))}
          </div>

        </section>

        {/* ─────────────────────────────────────
            E. QUICK ACTIONS SECTION
            ───────────────────────────────────── */}
        <section className="ud-actions" aria-labelledby="ud-actions-title">
          <h2 id="ud-actions-title" className="ud-section__title">Quick Actions</h2>

          <div className="ud-actions__grid">
            {ACTIONS.map((action) => (
              <Link
                key={action.id}
                id={`action-${action.id}`}
                to={action.to}
                className="ud-action-card"
                aria-label={action.title}
              >
                <div className="ud-action-card__icon" aria-hidden="true">
                  {action.icon}
                </div>
                <div className="ud-action-card__body">
                  <span className="ud-action-card__title">{action.title}</span>
                  <span className="ud-action-card__sub">{action.sub}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </main>
      {/* end main */}

    </div>
  );
}
