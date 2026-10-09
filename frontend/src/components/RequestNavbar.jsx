import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import "../css/Navbar.css";

/**
 * RequestNavbar — Copies the entire navbar of the dashboard,
 * but replaces the nav links with the centered "Request Flow" title.
 */
export default function RequestNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Request navigation">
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

      {/* ── Center: Title (replacing nav links, absolutely centered) ── uppercased */}
      <div className="navbar__links-wrap">
        <span className="text-white font-bold text-lg tracking-wide uppercase select-none"> 
          Request Flow
        </span>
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
