import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Dashboard from "../pages/admin/Dashboard";
import Resources from "../pages/admin/Resources";
import Equipments from "../pages/admin/Equipments";
import Archived from "../pages/admin/Archived";
import EditCatalog from "../pages/admin/EditCatalog";
import Waitlist from "../pages/admin/Waitlist";
import AdminNotifications from "../components/admin/AdminNotifications";
import { supabase } from "../config/supabaseClient";
import { saveSession } from "../services/api";
import {
  clearUserSession,
  fetchLatestUserProfile,
  getStoredToken,
  getStoredUser,
  isAdminUser,
} from "../utils/authSession";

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
  const [authState, setAuthState] = useState(() => {
    const user = getStoredUser();
    const token = getStoredToken();
    return {
      checking: Boolean(!user || !token || !isAdminUser(user)),
      user,
      hasToken: Boolean(token),
    };
  });

  useEffect(() => {
    let active = true;

    const handleSessionExpired = async () => {
      await clearUserSession();
      if (active) {
        navigate("/login", { replace: true, state: { sessionExpired: true } });
      }
    };

    const handleStorageChange = (event) => {
      if (
        event.key === null
        || (event.key === "erams_access_token" && !event.newValue)
        || (event.key === "user_profile" && !event.newValue)
      ) {
        void handleSessionExpired();
      }
    };

    window.addEventListener("erams:session-expired", handleSessionExpired);
    window.addEventListener("storage", handleStorageChange);

    const hydrateSession = async () => {
      try {
        let currentUser = getStoredUser();
        let currentToken = getStoredToken();

        if (!currentToken) {
          const { data } = await supabase.auth.getSession();
          const sbSession = data?.session;
          if (sbSession?.access_token) {
            currentToken = sbSession.access_token;
            currentUser = await fetchLatestUserProfile() || currentUser;
            if (currentUser) {
              saveSession(sbSession, currentUser);
            }
          }
        } else if (!currentUser || !isAdminUser(currentUser)) {
          currentUser = await fetchLatestUserProfile() || currentUser;
        }

        if (!active) return;
        setAuthState({
          checking: false,
          user: currentUser,
          hasToken: Boolean(currentToken),
        });
      } catch {
        if (!active) return;
        setAuthState({
          checking: false,
          user: getStoredUser(),
          hasToken: Boolean(getStoredToken()),
        });
      }
    };

    if (authState.checking) {
      void hydrateSession();
    }

    return () => {
      active = false;
      window.removeEventListener("erams:session-expired", handleSessionExpired);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [authState.checking, navigate]);

  if (authState.checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] text-[#350003] font-semibold text-sm">
        Loading admin workspace…
      </div>
    );
  }

  // Guard: Not authenticated or missing access token -> redirect to login
  if (!authState.user || !authState.hasToken) {
    return <Navigate to="/login" replace />;
  }

  // Guard: Authenticated but not admin -> redirect to user dashboard
  if (!isAdminUser(authState.user)) {
    return <Navigate to="/user/dashboard" replace />;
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
