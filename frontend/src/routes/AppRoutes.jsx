import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage          from '../pages/LoginPage';
import RoleSelectionPage  from '../pages/register/RoleSelectionPage';
import StudentRegPage     from '../pages/register/StudentRegPage';
import FacultyRegPage     from '../pages/register/FacultyRegPage';
import UserDashboard      from '../pages/user/UserDashboard';
import UserProfile        from '../pages/user/UserProfile';
import MyRequests         from '../pages/user/MyRequests';
import Catalog            from '../pages/user/Catalog';
import SelectItem         from '../pages/request/SelectItem';
import RequestInfo        from '../pages/request/RequestInfo';
import Summary            from '../pages/request/Summary';
import TermsAndConditions from '../pages/request/TermsAndConditions';
import ConnectionTest     from '../pages/ConnectionTest';
import AdminRoutes        from './AdminRoutes';
import OTPVerification    from '../pages/OTPVerification';

/**
 * AppRoutes — Central route configuration for ERAMS.
 *
 * Route map:
 *   /                    → LoginPage (redirect alias)
 *   /login               → LoginPage
 *   /verify-otp          → OTPVerification (two-step verification)
 *   /otp-verification    → Redirect to /verify-otp
 *   /register            → RoleSelectionPage  (role picker landing)
 *   /register/student    → StudentRegPage
 *   /register/faculty    → FacultyRegPage
 *   /user/dashboard      → UserDashboard (canonical dashboard route)
 *   /dashboard           → Redirect to /user/dashboard (convenience alias)
 *   /user/profile        → UserProfile (canonical user profile route)
 *   /profile             → Redirect to /user/profile (convenience alias)
 *   /user/requests       → MyRequests (canonical user requests route)
 *   /requests            → Redirect to /user/requests (convenience alias)
 *   /my-requests         → Redirect to /user/requests (convenience alias)
 *   /user/catalog        → Catalog (canonical user catalog route)
 *   /catalog             → Redirect to /user/catalog (convenience alias)
 *   *                    → Redirect to /login (404 fallback)
 *
 * NOTE: The legacy /register route now renders RoleSelectionPage.
 * RegistrationPage is kept as a named import so existing code that
 * references it doesn't break; remove it when it is no longer needed.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Default root → login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* ── Two-Step OTP Verification ── */}
      <Route path="/verify-otp"        element={<OTPVerification />} />
      <Route path="/otp-verification"  element={<Navigate to="/verify-otp" replace />} />

      {/* ── Registration flow ── */}
      {/* Step 1: Role selection landing page */}
      <Route path="/register"          element={<RoleSelectionPage />} />
      {/* Step 2a: Student registration form */}
      <Route path="/register/student"  element={<StudentRegPage />} />
      {/* Step 2b: Faculty registration form */}
      <Route path="/register/faculty"  element={<FacultyRegPage />} />

      {/* ── User Dashboard ── */}
      {/* Canonical: /user/dashboard */}
      <Route path="/user/dashboard" element={<UserDashboard user={{ name: 'John Doe', role: 'student' }} />} />
      {/* Convenience alias: /dashboard → /user/dashboard */}
      <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />

      {/* ── User Profile ── */}
      {/* Canonical: /user/profile */}
      <Route path="/user/profile" element={<UserProfile />} />
      {/* Convenience alias: /profile → /user/profile */}
      <Route path="/profile" element={<Navigate to="/user/profile" replace />} />

      {/* ── My Requests ── */}
      {/* Canonical: /user/requests */}
      <Route path="/user/requests" element={<MyRequests />} />
      {/* Convenience aliases: /requests, /my-requests → /user/requests */}
      <Route path="/requests" element={<Navigate to="/user/requests" replace />} />
      <Route path="/my-requests" element={<Navigate to="/user/requests" replace />} />

      {/* ── Catalog ── */}
      {/* Canonical: /user/catalog */}
      <Route path="/user/catalog" element={<Catalog />} />
      {/* Convenience alias: /catalog → /user/catalog */}
      <Route path="/catalog" element={<Navigate to="/user/catalog" replace />} />

      {/* ── Request Flow (Step 1) ── */}
      {/* Canonical: /request */}
      <Route path="/request" element={<SelectItem />} />
      {/* Convenience redirect: /request/new → /request */}
      <Route path="/request/new" element={<Navigate to="/request" replace />} />

      {/* ── Request Flow (Step 2) ── */}
      {/* Canonical: /request/info */}
      <Route path="/request/info" element={<RequestInfo />} />
      {/* Convenience alias: /request/step-2 → /request/info */}
      <Route path="/request/step-2" element={<Navigate to="/request/info" replace />} />

      {/* ── Request Flow (Step 3) ── */}
      {/* Canonical: /request/summary */}
      <Route path="/request/summary" element={<Summary />} />
      {/* Convenience alias: /request/step-3 → /request/summary */}
      <Route path="/request/step-3" element={<Navigate to="/request/summary" replace />} />

      {/* ── Request Flow (Step 4) ── */}
      {/* Canonical: /request/terms */}
      <Route path="/request/terms" element={<TermsAndConditions />} />
      {/* Convenience alias: /request/step-4 → /request/terms */}
      <Route path="/request/step-4" element={<Navigate to="/request/terms" replace />} />

      {/* ── Admin Module ── */}
      {/* Convenience redirect: /admin → /admin/dashboard */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      {/* Canonical: /admin/* (delegates to modular AdminRoutes) */}
      <Route path="/admin/*" element={<AdminRoutes />} />

      {/* ── Diagnostic / Connection Test ── */}
      <Route path="/test-connection" element={<ConnectionTest />} />

      {/* 404 fallback → redirect to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
