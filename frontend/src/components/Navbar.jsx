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

      {/* ── Empty Spacer to Keep Center Nav Perfectly Centered Against Brand Logo ── */}
      <div className="w-20 hidden md:block" aria-hidden="true" />

    </nav>
  );
}
