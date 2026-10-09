import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import "../css/Navbar.css";

/**
 * Navbar — ERAMS shared navigation bar.
 *
 * Props:
 *   links   {Array<{ label, to }>}  Nav link definitions. Defaults to the
 *                                   standard dashboard links.
 *   onLogout  {Function}            Called when Logout is clicked.
 *                                   Defaults to navigating to /login.
 *
 * Usage:
 *   <Navbar />
 *   <Navbar links={[...]} onLogout={myHandler} />
 */

const DEFAULT_LINKS = [
  { label: "Dashboard",  to: "/user/dashboard" },
  { label: "My Request", to: "/user/requests"  },
  { label: "Catalog",    to: "/user/catalog"   },
  { label: "Profile",    to: "/user/profile"     },
];

export default function Navbar({ links = DEFAULT_LINKS, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      navigate("/login");
    }
  };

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

      {/* ── Navigation Links — absolutely centered so they are always in the
           middle of the bar regardless of logo/logout widths ── */}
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

      {/* ── Logout ── */}
      <button
        id="btn-logout"
        type="button"
        className="navbar__logout"
        onClick={handleLogout}
        aria-label="Logout"
      >
        Logout
      </button>

    </nav>
  );
}
