import { useEffect, useState } from 'react';
import { clearSession, fetchAdminRequests, fetchWaitlist } from '../../services/api';
import { clearUserSession, getStoredUser } from '../../utils/authSession';
import {
  clearAdminCache,
  fetchWithAdminCache,
  getCachedSidebarCounts,
  invalidateAdminCache,
  subscribeAdminCache,
} from '../../utils/adminCache';
import { unwrapApiArray } from './adminRequestHelpers';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.png';
import '../../css/admin/adminSidebar.css';

/* ── Inline SVG Icons (zero external dependencies) ── */

// Panel Collapse / Dock Icon [<]
function IconPanelCollapse() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
      <path d="m14 9-3 3 3 3" />
    </svg>
  );
}

// 1. Dashboard — Layout / Grid
function IconDashboard() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

// 2. Resources — Book / Open Book
function IconResources() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

// 3. Equipments — Tools / Hardware / Cube
function IconEquipments() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

// 4. Archived — Archive Box / Folder
function IconArchived() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" rx="1" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}

// 5. Edit Catalog — Pencil / Edit Note
function IconEditCatalog() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}

// 6. Waitlist — Clock / Users Queue
function IconWaitlist() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

// Logout — Arrow leaving bracket
function IconLogout() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

/* ── Navigation Configuration ── */
const NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: IconDashboard,
  },
  {
    label: 'Resources',
    to: '/admin/resources',
    icon: IconResources,
    countKey: 'resource',
  },
  {
    label: 'Equipments',
    to: '/admin/equipments',
    icon: IconEquipments,
    countKey: 'equipment',
  },
  {
    label: 'Archived',
    to: '/admin/archived',
    icon: IconArchived,
  },
  {
    label: 'Edit Catalog',
    to: '/admin/edit-catalog',
    icon: IconEditCatalog,
  },
  {
    label: 'Waitlist',
    to: '/admin/waitlist',
    icon: IconWaitlist,
    countKey: 'waitlist',
  },
];

/**
 * AdminSidebar Component
 *
 * - Solid white navlinks when not selected (icons + labels)
 * - Persistent TTL-cached active count badges for Resources, Equipments, and Waitlist
 * - Active tab badge: maroon bg + white text; Inactive tab badge: light/white bg + maroon text
 * - Admin Profile pill card and unified logout handler
 */
export default function AdminSidebar() {
  const user = getStoredUser();
  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Admin';
  const idNumber = user?.id_number || '—';
  const initials = ([user?.first_name?.[0], user?.last_name?.[0]].filter(Boolean).join('') || 'AD').toUpperCase();
  const navigate = useNavigate();
  const [badgeCounts, setBadgeCounts] = useState(() => {
    const cached = getCachedSidebarCounts();
    return {
      resource: cached.resource,
      equipment: cached.equipment,
      waitlist: cached.waitlist,
    };
  });

  useEffect(() => {
    let active = true;

    const syncFromCache = () => {
      if (!active) return;
      const cached = getCachedSidebarCounts();
      setBadgeCounts({
        resource: cached.resource,
        equipment: cached.equipment,
        waitlist: cached.waitlist,
      });
    };

    const loadCounts = async ({ force = false } = {}) => {
      const cached = getCachedSidebarCounts();
      const tasks = [];

      if (force || !cached.isRequestsFresh) {
        tasks.push(
          fetchWithAdminCache(
            'requests:all',
            async () => {
              const resp = await fetchAdminRequests('all');
              return unwrapApiArray(resp);
            },
            { force }
          )
        );
      }

      if (force || !cached.isWaitlistFresh) {
        tasks.push(
          fetchWithAdminCache(
            'waitlist',
            async () => {
              const resp = await fetchWaitlist();
              return unwrapApiArray(resp);
            },
            { force }
          )
        );
      }

      if (tasks.length === 0) {
        syncFromCache();
        return;
      }

      try {
        await Promise.allSettled(tasks);
        syncFromCache();
      } catch {
        // Keep existing cached counts quietly if counts fail; page-level views handle errors.
      }
    };

    syncFromCache();
    loadCounts();

    const unsubscribe = subscribeAdminCache(syncFromCache);
    const handleRefreshRequests = () => {
      invalidateAdminCache('requests:all');
      loadCounts({ force: true });
    };
    const handleRefreshWaitlist = () => {
      invalidateAdminCache('waitlist');
      loadCounts({ force: true });
    };

    window.addEventListener('erams:requests-updated', handleRefreshRequests);
    window.addEventListener('erams:waitlist-updated', handleRefreshWaitlist);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('erams:requests-updated', handleRefreshRequests);
      window.removeEventListener('erams:waitlist-updated', handleRefreshWaitlist);
    };
  }, []);

  const handleLogout = async () => {
    clearAdminCache();
    clearSession();
    await clearUserSession();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className="w-64 shrink-0 min-h-screen h-screen sticky top-0 left-0 bg-[#350003] flex flex-col justify-between py-6 pl-4 pr-0 select-none z-50 overflow-y-auto admin-sidebar-container"
      aria-label="Admin Sidebar Navigation"
    >
      {/* ══════════════════════════════════════════
          TOP SECTION: Header + Navigation
      ══════════════════════════════════════════ */}
      <div>
        {/* ── Header: Logo + ERAMS Brand + Collapse Button ── */}
        <div className="flex items-center justify-between px-2 mb-8 mr-4">
          <Link to="/admin/dashboard" className="flex items-center gap-3" aria-label="ERAMS Home">
            <img src={logo} alt="ERAMS Crest Logo" className="w-8 h-8 object-contain flex-shrink-0" />
            <span className="text-xl font-bold tracking-wide text-white">ERAMS</span>
          </Link>

          {/* Translucent dock/collapse button */}
          <button
            type="button"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white border border-white/20 transition-all duration-150 flex items-center justify-center cursor-pointer"
            aria-label="Dock or collapse sidebar"
            title="Dock sidebar"
          >
            <IconPanelCollapse />
          </button>
        </div>

        {/* ── Navigation List ── */}
        <nav className="flex flex-col gap-1.5" role="navigation" aria-label="Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'admin-active-tab flex items-center py-3 px-4 bg-white text-[#550000] font-bold shadow-sm rounded-l-2xl mr-0 transition-all duration-150'
                    : 'flex items-center py-3 px-4 text-white hover:bg-white/10 rounded-xl mr-4 transition-all duration-150'
                }
              >
                {({ isActive }) => {
                  const badgeCount = item.countKey ? badgeCounts[item.countKey] : null;
                  return (
                    <div className="flex items-center justify-between w-full gap-2">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className={isActive ? 'text-[#550000]' : 'text-white'}>
                          <Icon />
                        </span>
                        <span className={`text-sm font-semibold tracking-wide truncate ${isActive ? 'text-[#550000]' : 'text-white'}`}>
                          {item.label}
                        </span>
                      </div>
                      {badgeCount !== null && badgeCount !== undefined && (
                        <span
                          aria-label={`${badgeCount} active ${item.label.toLowerCase()}`}
                          className={`mr-1 min-w-[24px] px-2 py-0.5 rounded-full text-[11px] font-bold text-center leading-tight transition-colors ${
                            isActive
                              ? 'bg-[#550000] text-white ring-1 ring-white/40'
                              : 'bg-white text-[#550000] border border-[#550000]/25'
                          }`}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </div>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* ══════════════════════════════════════════
          FOOTER SECTION: Admin Profile + Logout
      ══════════════════════════════════════════ */}
      <div className="mt-auto flex flex-col gap-3 pt-5 mr-4">
        {/* Mid-visible line at the top of the admin container */}
        <div className="w-full h-px bg-white/30 mb-1" />

        {/* ── 1. Admin Profile Pill Card ── */}
        <div className="bg-white rounded-2xl p-3.5 flex items-center gap-3.5 shadow-md">
          {/* Avatar: Solid dark maroon circular badge with initials "AD" */}
          <div className="w-10 h-10 rounded-full bg-[#350003] text-white font-bold flex items-center justify-center text-sm flex-shrink-0">
            {initials}
          </div>

          {/* User Details (Left-aligned) */}
          <div className="flex flex-col items-start text-left min-w-0">
            <span className="text-sm font-extrabold text-[#350003] leading-tight tracking-wide truncate">
              {fullName}
            </span>
            <span className="text-xs text-[#666666] font-medium mt-0.5 truncate">
              {idNumber}
            </span>
          </div>
        </div>

        {/* ── 2. Logout Button ── */}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full bg-white hover:bg-[#f7f3f3] text-[#550000] border border-[#d3d3d3] py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-sm shadow-sm transition-all duration-150 cursor-pointer"
          aria-label="Logout"
        >
          <IconLogout />
          <span>LOGOUT</span>
        </button>
      </div>
    </aside>
  );
}
