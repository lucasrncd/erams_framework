import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Dashboard from "../pages/admin/Dashboard";
import Resources from "../pages/admin/Resources";
import Equipments from "../pages/admin/Equipments";
import Archived from "../pages/admin/Archived";
import EditCatalog from "../pages/admin/EditCatalog";
import Waitlist from "../pages/admin/Waitlist";
import AdminNotifications from "../components/admin/AdminNotifications";
import {
  clearUserSession,
  getStoredToken,
  getStoredUser,
  isAdminUser,
} from "../utils/authSession";

function readStoredAdminAuth() {
  const user = getStoredUser();
  const token = getStoredToken();
  return { user, hasToken: Boolean(token) };
}

/**
 * AdminRoutes — Modular route configuration for the ERAMS Admin Module.
 * Protected: Only accessible when authenticated user has role === 'admin'.
 *
 * Routes (mounted at /admin/*):
 *   /admin              → Redirects to /admin/dashboard
 *   /admin/dashboard    → Dashboard.jsx
 *   /admin/resources    → Resources.jsx
 *   /admin/equipments   → Equipments.jsx
 *   /admin/archived     → Archived.jsx
 *   /admin/edit-catalog → EditCatalog.jsx
 *   /admin/waitlist     → Waitlist.jsx
 *   *                   → Fallback redirect to /admin/dashboard
 */
export default function AdminRoutes() {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState(readStoredAdminAuth);

  useEffect(() => {
    let active = true;

    const handleSessionExpired = () => {
      void clearUserSession();
      navigate("/login", { replace: true, state: { sessionExpired: true } });
    };

    const handleStorageChange = () => {
      if (active) setAuthState(readStoredAdminAuth());
    };

    window.addEventListener("erams:session-expired", handleSessionExpired);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      active = false;
      window.removeEventListener("erams:session-expired", handleSessionExpired);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [navigate]);

  if (!authState.hasToken || !isAdminUser(authState.user)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <AdminNotifications />
      <Routes>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="resources" element={<Resources />} />
        <Route path="equipments" element={<Equipments />} />
        <Route path="archived" element={<Archived />} />
        <Route path="edit-catalog" element={<EditCatalog />} />
        <Route path="waitlist" element={<Waitlist />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </>
  );
}
