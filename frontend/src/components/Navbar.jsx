import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/logo.png";
import "../css/Navbar.css";

/**
 * Centered navigation links — including My Profile.
 * Active state underline automatically activates on the active route.
 */
const DEFAULT_LINKS = [
  { label: "Dashboard",  to: "/user/dashboard" },
  { label: "Requests", to: "/user/requests"  },
  { label: "Catalog",    to: "/user/catalog"   },
  { label: "Profile", to: "/user/profile"   },
];

export default function Navbar({ links = DEFAULT_LINKS }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Top line: e.g. "11:59 PM"
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // Bottom line: e.g. "12/08/26 TUE"
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const year = String(now.getFullYear()).slice(-2);
  const weekday = now
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();
  const formattedDateDay = `${month}/${day}/${year} ${weekday}`;

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">

      {/* ── Brand / Logo ── */}
      <Link
        to="/user/dashboard"
        className="navbar__brand"
        aria-label="ERAMS Home"
        onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
      >
        <img
          src={logo}
          alt="ERAMS Logo"
          className="navbar__logo"
        />
        <span className="navbar__brand-name">ERAMS</span>
      </Link>

      {/* ── Navigation Links (Centered: Dashboard, My Request, Catalog, My Profile) ── */}
      <div className="navbar__links-wrap">
        <ul className="navbar__links" role="list">
          {links.map(({ label, to }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
                className={({ isActive }) =>
                  "navbar__link" + (isActive ? " navbar__link--active" : "")
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Right: Live Date & Time (matches RequestNavbar) ── */}
      <div className="min-w-[120px] flex flex-col items-center justify-center text-center text-white leading-tight select-none shrink-0">
        <span className="text-xs sm:text-sm font-bold tracking-wide">
          {formattedTime}
        </span>
        <span className="text-[11px] font-medium text-white/90 tracking-wider uppercase mt-0.5">
          {formattedDateDay}
        </span>
      </div>

    </nav>
  );
}
