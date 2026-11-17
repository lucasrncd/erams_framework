import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar   from "../../components/Navbar";
import StatCard from "../../components/StatCard";
import { getStoredUser, fetchLatestUserProfile } from "../../utils/authSession";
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
 *   C. Availability    — Resources / Equipments segmented toggle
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

function IconBook() {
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
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function IconTool() {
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
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   STATIC DATA
   ══════════════════════════════════════════════════════════════ */

const STATS = [
  { id: "total",   label: "Total Request",  sub: "All time",          value: 10 },
  { id: "pending", label: "Pending",        sub: "Awaiting approval", value: 5  },
  { id: "ready",   label: "Ready to Claim", sub: "Preparing",         value: 3  },
  { id: "done",    label: "Completed",      sub: "Returned Items",    value: 10 },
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
   * Availability toggle — "resource" | "equipment"
   * Resources is the default / first tab per spec.
   */
  const [availType, setAvailType] = useState("resource");

  /**
   * Statistics time-filter dropdown — "day" | "week" | "month"
   * "This Week" is the default selected option.
   */
  const [statFilter, setStatFilter] = useState("week");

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
            C. AVAILABILITY SECTION
            ───────────────────────────────────── */}
        <section className="ud-availability" aria-labelledby="ud-avail-title">
          {/* Header row: title (left) + switch (right) */}
          <div className="ud-avail__header">
            <h2 id="ud-avail-title" className="ud-section__title" style={{ margin: 0 }}>
              Availability
            </h2>

            {/* Segmented view switch copied from Catalog */}
            <div
              className="inline-flex p-1 bg-[#ede8e8] border border-[#d3d3d3] rounded-xl shadow-xs shrink-0 justify-center"
              role="group"
              aria-label="Availability View Switcher"
            >
              <button
                id="toggle-resources"
                type="button"
                onClick={() => setAvailType("resource")}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  availType === "resource"
                    ? "bg-[#550000] text-white shadow-sm"
                    : "bg-transparent text-[#666666] hover:text-[#222222]"
                }`}
                aria-pressed={availType === "resource"}
              >
                <IconBook />
                <span>Resources</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    availType === "resource"
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#666666] border border-[#d3d3d3]"
                  }`}
                >
                  0
                </span>
              </button>

              <button
                id="toggle-equipments"
                type="button"
                onClick={() => setAvailType("equipment")}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  availType === "equipment"
                    ? "bg-[#550000] text-white shadow-sm"
                    : "bg-transparent text-[#666666] hover:text-[#222222]"
                }`}
                aria-pressed={availType === "equipment"}
              >
                <IconTool />
                <span>Equipments</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    availType === "equipment"
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#666666] border border-[#d3d3d3]"
                  }`}
                >
                  0
                </span>
              </button>
            </div>
          </div>

          {/* Display card — responds to toggle */}
          <div className="ud-avail-card" role="status" aria-live="polite">
            <p className="ud-avail-card__text">
              {availType === "resource"
                ? "All Resources are Available."
                : "All Equipments are Available."}
            </p>
          </div>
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
            {STATS.map((stat) => (
              <StatCard
                key={stat.id}
                id={`stat-${stat.id}`}
                label={stat.label}
                sub={stat.sub}
                value={stat.value}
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
