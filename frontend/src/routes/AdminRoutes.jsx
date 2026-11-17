import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "../pages/admin/Dashboard";
import Resources from "../pages/admin/Resources";
import Equipments from "../pages/admin/Equipments";
import Archived from "../pages/admin/Archived";
import EditCatalog from "../pages/admin/EditCatalog";
import Waitlist from "../pages/admin/Waitlist";
import { getStoredUser } from "../utils/authSession";

/**
 * AdminRoutes — Modular route configuration for the ERAMS Admin Module.
 * Protected: Only accessible when user_profile.role === 'admin'.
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
  const user = getStoredUser();

  // Guard: Not authenticated -> redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Guard: Authenticated but not admin -> redirect to user dashboard
  if (user.role !== 'admin') {
    return <Navigate to="/user/dashboard" replace />;
  }

  return (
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
  );
}
