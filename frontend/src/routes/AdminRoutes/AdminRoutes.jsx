import { useEffect } from 'react';
import AdminNotifications from '../../components/admin/AdminNotifications';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Dashboard   from '../../pages/admin/Dashboard';
import Resources   from '../../pages/admin/Resources';
import Equipments  from '../../pages/admin/Equipments';
import Archived    from '../../pages/admin/Archived';
import EditCatalog from '../../pages/admin/EditCatalog';
import Waitlist    from '../../pages/admin/Waitlist';

/**
 * AdminRoutes — Modular route configuration for the ERAMS Admin Module.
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
  useEffect(() => {
    const expired = () => navigate('/login', { replace: true, state: { sessionExpired: true } });
    const changedElsewhere = (event) => {
      if (event.key === null || event.key === 'erams_session_id'
        || (event.key === 'erams_access_token' && !event.newValue)) expired();
    };
    window.addEventListener('erams:session-expired', expired);
    window.addEventListener('storage', changedElsewhere);
    return () => {
      window.removeEventListener('erams:session-expired', expired);
      window.removeEventListener('storage', changedElsewhere);
    };
  }, [navigate]);
  if (!localStorage.getItem('erams_access_token')) return <Navigate to="/login" replace state={{ sessionExpired: true }} />;
  return (
    <>
    <AdminNotifications />
    <Routes>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard"    element={<Dashboard />} />
      <Route path="resources"    element={<Resources />} />
      <Route path="equipments"   element={<Equipments />} />
      <Route path="archived"     element={<Archived />} />
      <Route path="edit-catalog" element={<EditCatalog />} />
      <Route path="waitlist"     element={<Waitlist />} />
      <Route path="*"            element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
    </>
  );
}
