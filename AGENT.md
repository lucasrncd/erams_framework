# AGENT.md — ERAMS Repository Guide & Guardrails

This file is the single source of truth for AI agents and developers working in this repository (`erams_framework` / `erams_frame`). Read this before planning or editing any code.

---

## 1. Project Overview & Architecture

- **System Name**: **ERAMS** (Equipment and Learning Resources Request and Management System) — TUP Manila Computer Studies Department.
- **Tech Stack**:
  - **Frontend (`frontend/`)**: React 19 + Vite 8 + Tailwind CSS v4 + React Router DOM v7 (SPA running on port `5173`, proxying `/api` requests to `http://localhost:5000` via `frontend/vite.config.js`).
  - **Backend (`backend/`)**: Node.js (`"type": "module"` ES Modules) + Express 5 REST API (running on port `5000`).
    - Entry point: `backend/index.js` (used by `npm run dev` and `npm start`). `backend/app.js` provides `createApp()` with `securityHeaders`, rate limiting, `64kb` JSON body limit, and `adminAuditMiddleware`.
  - **Database & Auth**: Supabase PostgreSQL (`supabaseAdmin` service-role client and `createAuthClient` / `supabaseAuthClient` in `backend/config/supabase.js`, enforcing IPv4-first DNS via `dns.setDefaultResultOrder('ipv4first')`; frontend anon client in `frontend/src/config/supabaseClient.js`).
  - **Email & OTP**: Brevo SMTP (`nodemailer` via `smtp-relay.brevo.com:587` in `backend/services/emailService.js` and `backend/templates/statusEmailTemplates.js`) for 2FA/school-email OTP verification and request status notifications.

### Directory Tree

```text
.
├── AGENT.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── test/
│   │   ├── adminModule.test.mjs
│   │   └── requestModals.test.mjs
│   └── src/
│       ├── App.jsx
│       ├── index.css                         # Global :root CSS design tokens & animations
│       ├── main.jsx
│       ├── config/
│       │   └── supabaseClient.js
│       ├── constants/
│       │   └── categories.js                 # 5 official resource categories & helpers
│       ├── routes/
│       │   ├── AppRoutes.jsx                 # Central SPA routes (/login, /register/*, /user/*, /request/*, /admin/*)
│       │   └── AdminRoutes.jsx               # Admin guard (role === 'admin') & /admin/* routes
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── OTPVerification.jsx
│       │   ├── RegistrationPage.jsx
│       │   ├── ConnectionTest.jsx
│       │   ├── register/
│       │   │   ├── RoleSelectionPage.jsx
│       │   │   ├── StudentRegPage.jsx
│       │   │   └── FacultyRegPage.jsx
│       │   ├── user/
│       │   │   ├── UserDashboard.jsx
│       │   │   ├── UserProfile.jsx
│       │   │   ├── MyRequests.jsx
│       │   │   └── Catalog.jsx
│       │   ├── request/
│       │   │   ├── SelectItem.jsx            # Step 1 (Canonical table skeleton blueprint)
│       │   │   ├── RequestInfo.jsx           # Step 2
│       │   │   ├── Summary.jsx               # Step 3
│       │   │   └── TermsAndConditions.jsx    # Step 4
│       │   └── admin/
│       │       ├── Dashboard.jsx
│       │       ├── Resources.jsx
│       │       ├── Equipments.jsx
│       │       ├── Archived.jsx
│       │       ├── EditCatalog.jsx           # Canonical admin visual & offline blueprint
│       │       └── Waitlist.jsx
│       ├── components/
│       │   ├── CategoryDropdown.jsx
│       │   ├── DateTimePickerModal.jsx
│       │   ├── GoogleIcon.jsx
│       │   ├── InputField.jsx
│       │   ├── LoginSuccessModal.jsx
│       │   ├── Navbar.jsx
│       │   ├── RegistrationSuccessModal.jsx
│       │   ├── RequestNavbar.jsx
│       │   ├── StatCard.jsx
│       │   ├── TupLogo.jsx
│       │   ├── VerificationBadge.jsx
│       │   ├── requests/
│       │   │   ├── CancellationReasonModal.jsx
│       │   │   └── ReturnConfirmationModal.jsx
│       │   └── admin/
│       │       ├── AddEquipmentModal.jsx
│       │       ├── AddResourceModal.jsx
│       │       ├── AdminDashboardSkeleton.jsx
│       │       ├── AdminFilterToolbar.jsx
│       │       ├── AdminNotifications.jsx
│       │       ├── AdminOfflineIndicator.jsx
│       │       ├── AdminPaginationFooter.jsx
│       │       ├── AdminRequestDetailsModal.jsx
│       │       ├── adminRequestHelpers.js
│       │       ├── AdminRequestsView.jsx
│       │       ├── AdminRequestTable.jsx
│       │       ├── AdminSidebar.jsx
│       │       ├── AdminStatusBadge.jsx
│       │       ├── AdminTableSkeleton.jsx
│       │       ├── CancellationReasonModal.jsx
│       │       ├── ConfirmDeleteModal.jsx
│       │       ├── EditEquipmentModal.jsx
│       │       ├── EditResourceModal.jsx
│       │       ├── RejectionReasonModal.jsx
│       │       ├── RequestDate.jsx
│       │       ├── RequestTableViewport.jsx
│       │       ├── ResourceTableRow.jsx
│       │       ├── ReturnConfirmationModal.jsx
│       │       ├── StatusFolderTabs.jsx
│       │       └── UpdateRequestStatusModal.jsx
│       ├── services/
│       │   ├── api.js                        # /api fetch wrapper, ApiError, token refresh & session helpers
│       │   ├── adminNotifications.js
│       │   ├── requestDate.js
│       │   ├── requestService.js
│       │   └── requestStatus.js
│       ├── utils/
│       │   ├── adminCache.js                 # Centralized Admin TTL cache (2-min TTL)
│       │   ├── adminReadState.js
│       │   ├── authSession.js
│       │   └── verificationBadge.js
│       └── css/
│           ├── ...                           # Page/component stylesheets
│           └── admin/
│               ├── admin.css
│               └── adminSidebar.css
└── backend/
    ├── package.json
    ├── index.js                              # Express server entry (port 5000)
    ├── app.js                                # Express app factory (securityHeaders, rate limit, audit)
    ├── config/
    │   └── supabase.js                       # supabaseAdmin & createAuthClient
    ├── routes/
    │   ├── authRoutes.js                     # /api/auth
    │   ├── equipmentRoutes.js                # /api/equipments
    │   ├── resourceRoutes.js                 # /api/resources
    │   ├── requestRoutes.js                  # /api/requests
    │   ├── adminRequestsRoutes.js            # /api/admin/requests
    │   ├── adminArchivedRoutes.js            # /api/admin/archived
    │   ├── adminCatalogRoutes.js             # /api/admin/catalog
    │   ├── adminWaitlistRoutes.js            # /api/admin/waitlist
    │   └── adminDashboardRoutes.js           # /api/admin/dashboard
    ├── middleware/
    │   ├── requireAdmin.js
    │   ├── requireVerifiedBorrower.js
    │   ├── adminAuditMiddleware.js
    │   ├── rateLimit.js
    │   ├── securityHeaders.js
    │   ├── validateInput.js
    │   └── validateRegistration.js
    ├── controllers/
    │   ├── authController.js
    │   ├── equipmentController.js
    │   ├── resourceController.js
    │   ├── requestController.js
    │   ├── adminRequestsController.js
    │   ├── adminRequestActionsController.js
    │   ├── adminCatalogController.js
    │   ├── adminWaitlistController.js
    │   └── adminDashboardController.js
    ├── services/
    │   └── emailService.js                   # Pooled Brevo SMTP dispatcher
    ├── templates/
    │   └── statusEmailTemplates.js
    ├── utils/
    │   ├── adminAudit.js
    │   ├── archivePolicy.js
    │   ├── passwordPolicy.js
    │   ├── requestTransitions.js
    │   ├── securityBounds.js
    │   ├── securityLog.js
    │   └── statusMap.js
    └── tests/
        ├── adminModule.test.js
        ├── schoolEmailOtp.test.js
        └── userRequests.test.js
```

---

## 2. Commands

Run commands inside the respective workspace directory (`frontend/` or `backend/`), or git checks from the repository root.

### Frontend (`cd frontend`)
```bash
npm install          # Install frontend dependencies
npm run dev          # Start Vite dev server on http://localhost:5173 (proxies /api -> localhost:5000)
npm run build        # Production build via Vite
npm run lint         # Run ESLint across frontend/
npm test             # Run Node tests (node --test --test-isolation=none test/*.test.mjs)
```

### Backend (`cd backend`)
```bash
npm install          # Install backend dependencies
npm run dev          # Start Express API with nodemon (nodemon index.js, port 5000)
npm start            # Start Express API without nodemon (node index.js, port 5000)
npm test             # Run backend tests (node --test)
```

### Git / Safety Checks (Repository Root)
```bash
git status -s
git branch --show-current
git log -n 5 --oneline
```

---

## 3. Conventions (Code, UI/UX, Database & API)

### Module & File Conventions
- **Backend ES Modules**: `backend/package.json` sets `"type": "module"`. Always use `import`/`export` syntax and include explicit `.js` extensions on all relative imports (e.g., `import { supabaseAdmin } from '../config/supabase.js';`).
- **Layered Backend Architecture**: Keep responsibilities cleanly separated:
  `routes/` → `middleware/` (`requireAdmin`, `validateInput`, `adminAuditMiddleware`, etc.) → `controllers/` → `utils/` + `services/` + `config/supabase.js`.
- **Standardized API Response Envelope**:
  - Success: `{ success: true, data: ... }` (or route-specific JSON with `success: true`) with HTTP `200` / `201`.
  - Error: `{ success: false, error: "..." }` with appropriate HTTP `4xx` / `5xx` status.
- **In-Memory TTL Caching**:
  - Borrower catalog/request views (`frontend/src/pages/request/SelectItem.jsx`, `frontend/src/pages/user/Catalog.jsx`) use module-scoped caches outside React components (`CACHE_DURATION = 5 * 60 * 1000`, 5-minute TTL) to avoid redundant fetches when switching tabs.
  - Admin views use `frontend/src/utils/adminCache.js` (`ADMIN_CACHE_TTL = 2 * 60 * 1000`, 2-minute TTL) via `fetchWithAdminCache`, `invalidateAdminCache`, and `subscribeAdminCache`.

### UI / Design System Conventions
- **Color Tokens** (defined in `frontend/src/index.css`):
  - Primary Maroon: `#550000` (`var(--maroon)`)
  - Hover Dark Maroon: `#3a0000` (`var(--maroon-dark)`)
  - Light Maroon: `#a12f2f` (`var(--maroon-light)`)
  - Deepest / Norm Maroon: `#2a0003` (`var(--maroon-deepest)`), `#350003` (`var(--maroon-norm)`)
  - Page Off-White Canvas: `#f7f3f3` (`var(--bg-light)`)
  - Card Surface: `#ffffff` (`var(--white)`)
  - Border: `#d3d3d3` (`var(--off-white)`)
  - Dark Text: `#222222` (`var(--text-dark)`)
  - Muted Text: `#666666` (`var(--text-muted)`)
  - Font Family: `"Google Sans", sans-serif` (`var(--font-main)`).
- **Admin Visual Blueprint**: `frontend/src/pages/admin/EditCatalog.jsx` is the canonical visual reference for Admin pages (sidebar shell via `AdminSidebar`, header card, maroon `<thead>` with `bg-[#550000] text-white uppercase text-xs font-bold tracking-wider`, and the red capsule Backend Offline Indicator).
- **Skeleton Loading Blueprint**: `frontend/src/pages/request/SelectItem.jsx` (`ResourcesTableSkeleton`, mirrored in `frontend/src/components/admin/AdminTableSkeleton.jsx`) is the canonical table skeleton blueprint. Use soft all-gray tones (`#f0eded`, `#e8e4e4`, `#d8d4d4`) with `animate-pulse` — **never** render a maroon `<thead>` while loading.
- **Offline Handling**: When the backend is unreachable (`isBackendOff === true`), never crash or fall back to stale mock data. Hide table headers/empty states and render the red capsule indicator (`AdminOfflineIndicator.jsx` or equivalent):
  `⚠️ Cannot retrieve ... Server connection offline.`
- **Equipment Catalog Display Order**: Strictly ordered by `EQUIPMENT_ORDER` (grouped by `equipment_name` with nested models):
  1. `Interactive Board`
  2. `Smart TV`
  3. `Projector`
  4. `Chair`
  5. `Table`
  6. `HDMI Cable`
  7. `Extension Cord`
  8. `Electric Fan`
- **Resource Category Taxonomy**: Defined centrally in `frontend/src/constants/categories.js`. Always use the 5 official categories and their short pill badges:
  1. `MIS & Automation`
  2. `AI / ML & Vision`
  3. `E-Commerce & POS`
  4. `IoT & Robotics`
  5. `Media & AR/VR`
- **Resource Code Column & Modals**: The first table column header for learning resources is `CODE` (`resource_code`), never `ID`. In `AddResourceModal.jsx` and `EditResourceModal.jsx`, `resource_code` is read-only / auto-assigned on save.

### Database & Domain Conventions
- **Core Supabase Tables**:
  - `profiles`
  - `request_form_tbl`
  - `equipment_list_tbl`
  - `resource_list_tbl`
  - `equipment_request_tbl`
  - `resource_request_tbl`
  - `admin_audit_log`
- **Dual-Track Requests**: `request_form_tbl.type` splits requests into two tracks:
  - `'equipment'` → child rows in `equipment_request_tbl` (one or more equipment items with `quantity_requested`).
  - `'resource'` → child row in `resource_request_tbl` (**strictly 1 learning resource per request**).
- **Dropped Columns on `request_form_tbl`**: `address`, `course`, `year`, and `block` were dropped from `request_form_tbl` and live on `public.profiles`.
  - **NEVER** select or insert `address`, `course`, `year`, or `block` directly on `request_form_tbl`.
  - Always join `profiles!request_form_tbl_user_id_fkey(...)` (and `reviewer:profiles!request_form_tbl_reviewed_by_fkey(...)` for reviewer metadata).
- **State Machine, Status Mapping & Security Policies**: Always use the backend policy utilities rather than ad-hoc strings or transitions:
  - `backend/utils/requestTransitions.js` (`isAllowedRequestTransition`)
  - `backend/utils/statusMap.js` (`ARCHIVED`, `toDbStatus`, `toUiStatus`)
  - `backend/utils/archivePolicy.js` (`canArchiveStatus` — only `'returned'`, `'cancelled'`, `'rejected'`)
  - `backend/utils/adminAudit.js` (`recordAdminAudit`)
  - `backend/utils/passwordPolicy.js`, `backend/utils/securityBounds.js`, `backend/utils/securityLog.js`

---

## 4. Strict "Do Not Touch / Modify" Rules

1. **No Unrequested Cross-Module Edits**: Never modify `frontend/src/pages/user/*` or `frontend/src/pages/request/*` when working on Admin tasks (`frontend/src/pages/admin/*`), and vice versa, unless explicitly requested by the user.
2. **Blueprint Files Are Read-Only References by Default**:
   - Do **NOT** modify `frontend/src/pages/admin/EditCatalog.jsx` (or `AddResourceModal.jsx` / `EditResourceModal.jsx` / `AddEquipmentModal.jsx` / `EditEquipmentModal.jsx`) unless a task specifically targets Edit Catalog.
   - Do **NOT** modify `frontend/src/pages/request/SelectItem.jsx` or `frontend/src/pages/request/TermsAndConditions.jsx` unless explicitly instructed.
3. **No Static Mock Data**: Do not reintroduce hardcoded mock arrays (`mockResources`, `initialResources`, `mockEquipments`) into pages already wired to live `/api` / Supabase endpoints.
4. **No Unsolicited Database Mutations or Seeds**: Never generate or execute SQL `DROP`, `TRUNCATE`, schema-altering DDL, or mock-data `INSERT` seed scripts against Supabase unless explicitly requested.
5. **No Secret Exposure**: Never expose `SUPABASE_SERVICE_ROLE_KEY`, Brevo SMTP credentials (`BREVO_SMTP_USER`, `BREVO_SMTP_KEY`), or `.env` values in `frontend/` code, console logs, error responses, or documentation.
6. **No Unapproved Git Merges or Branch Switches**: Never run `git merge`, `git rebase`, `git reset --hard`, or switch branches (`git checkout` / `git switch`) without explicit user confirmation.
7. **Workflow Plan Requirement**: Before making multi-file edits, state a concise plan listing the exact target files and confirm scope boundaries.
