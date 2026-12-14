# AGENT.md — ERAMS Repository Guide & Guardrails

Single source of truth for AI agents and developers working in `erams_framework`. Read before planning or editing code.

---

## 1. Overview & Architecture

- **System**: **ERAMS** (Equipment and Learning Resources Request and Management System) — TUP Manila Computer Studies Department.
- **Frontend (`frontend/`)**: React 19 + Vite 8 + Tailwind CSS v4 + React Router DOM v7 SPA on `:5173`; `/api` proxies to `http://localhost:5000` (`frontend/vite.config.js`).
- **Backend (`backend/`)**: Node.js ESM (`"type": "module"`) + Express 5 REST API on `:5000` (`index.js` entry; `app.js` wires security headers, rate limiting, `64kb` JSON limit, audit middleware).
- **Data & Auth**: Supabase PostgreSQL via `supabaseAdmin` (service-role) & `createAuthClient` in `backend/config/supabase.js`; frontend anon client in `frontend/src/config/supabaseClient.js`.
- **Email**: Brevo SMTP (`smtp-relay.brevo.com:587`) via `nodemailer` in `backend/services/emailService.js` & `backend/templates/statusEmailTemplates.js` for OTP and request status emails.
- **API Format**: Standardized JSON envelopes — `{ success: true, data }` (`200`/`201`) and `{ success: false, error }` (`4xx`/`5xx`).

### Directory Summary
```text
.
├── AGENT.md
├── frontend/                   # Vite SPA (test/*.test.mjs)
│   └── src/{pages,components,routes,services,constants,utils,css,config}
└── backend/                    # Express API (index.js, app.js, tests/*.test.js)
    └── {config,controllers,routes,middleware,services,templates,utils}
```

---

## 2. Commands

Run inside `frontend/` or `backend/` (run git checks from repo root):

### Frontend (`cd frontend`)
```bash
npm install          # Install dependencies
npm run dev          # Vite dev server on :5173 (proxies /api -> :5000)
npm run build        # Production Vite build
npm run lint         # ESLint across frontend/
npm test             # Node tests (test/*.test.mjs)
```

### Backend (`cd backend`)
```bash
npm install          # Install dependencies
npm run dev          # Express API with nodemon (nodemon index.js, :5000)
npm start            # Express API (node index.js, :5000)
npm test             # Backend Node tests (node --test)
```

---

## 3. Conventions

### Code & Caching
- **ESM Imports**: `backend/` uses `"type": "module"`; always include explicit `.js` extensions on relative imports.
- **Backend Layering**: `routes/` → `middleware/` → `controllers/` → `utils/` + `services/` + `config/supabase.js`.
- **TTL Caching**: Borrower views (`SelectItem.jsx`, `Catalog.jsx`) use a 5-min module cache; Admin views use `frontend/src/utils/adminCache.js` (2-min TTL via `fetchWithAdminCache`, `invalidateAdminCache`, `subscribeAdminCache`).

### UI & Design System
- **`:root` Tokens (`frontend/src/index.css`)**:
  - `--maroon`: `#550000` (primary), `--maroon-dark`: `#3a0000` (hover), `--maroon-light`: `#a12f2f`, `--maroon-deepest`: `#2a0003`, `--maroon-norm`: `#350003`
  - `--bg-light`: `#f7f3f3` (canvas), `--white`: `#ffffff` (card), `--off-white`: `#d3d3d3` (border)
  - `--text-dark`: `#222222` (text), `--text-muted`: `#666666` (muted), `--font-main`: `"Google Sans", sans-serif`
- **UI Blueprints**:
  - `frontend/src/pages/admin/EditCatalog.jsx`: Canonical admin layout (`AdminSidebar`, maroon `<thead>`, and red capsule offline alert via `AdminOfflineIndicator.jsx`).
  - `frontend/src/pages/request/SelectItem.jsx`: Canonical all-gray `animate-pulse` table skeleton (`AdminTableSkeleton.jsx` mirrors this). **Never** render a maroon `<thead>` while loading.
- **Offline Handling**: On `isBackendOff === true`, hide table headers/empty states and show the red capsule offline alert—never fall back to mock data.

### Domain & Catalog Rules
- **Equipment Order (`EQUIPMENT_ORDER`)**: Strictly ordered as:
  1. `Interactive Board`  2. `Smart TV`  3. `Projector`  4. `Chair`
  5. `Table`  6. `HDMI Cable`  7. `Extension Cord`  8. `Electric Fan`
- **Resource Category Badges (`frontend/src/constants/categories.js`)**: Use only the 5 official short badges:
  `MIS & Automation`, `AI / ML & Vision`, `E-Commerce & POS`, `IoT & Robotics`, `Media & AR/VR`.
- **Resource `CODE` Column**: First table column for learning resources is `CODE` (`resource_code`), never `ID`; it is read-only / auto-assigned in `AddResourceModal.jsx` and `EditResourceModal.jsx`.

### Database & Backend Rules
- **Core Tables**: `profiles`, `request_form_tbl`, `equipment_list_tbl`, `resource_list_tbl`, `equipment_request_tbl`, `resource_request_tbl`, `admin_audit_log`.
- **Dual-Track Requests (`request_form_tbl.type`)**:
  - `'equipment'` → `equipment_request_tbl` (supports multiple items and `quantity_requested`).
  - `'resource'` → `resource_request_tbl` (**strictly 1 learning resource per request**).
- **Dropped Columns on `request_form_tbl`**: `address`, `course`, `year`, and `block` live on `profiles`. **Never** query/insert them on `request_form_tbl`; always join `profiles!request_form_tbl_user_id_fkey` (and `reviewer:profiles!request_form_tbl_reviewed_by_fkey`).
- **Policy Utilities**: Always use `backend/utils/` helpers rather than ad-hoc logic:
  - `requestTransitions.js` (`isAllowedRequestTransition`), `statusMap.js` (`ARCHIVED`, `toDbStatus`, `toUiStatus`), `archivePolicy.js` (`canArchiveStatus`: `'returned'`, `'cancelled'`, `'rejected'`), `adminAudit.js` (`recordAdminAudit`), `passwordPolicy.js`, `securityBounds.js`, `securityLog.js`.
- **Return Grace Period**: Returning `> 30` minutes past due increments `profiles.warnings` by `1` (2 warnings triggers a 7-day `suspended_until`; `>= 3` sets `verification_status = 'suspended'`).

---

## 4. Do Not Touch / Modify

1. **Module Scope**: Do not edit `frontend/src/pages/user/*` or `frontend/src/pages/request/*` during Admin tasks (`frontend/src/pages/admin/*`), and vice versa, unless explicitly requested.
2. **Blueprint Files**: Leave `EditCatalog.jsx` (and catalog modals unless specifically targeted), `SelectItem.jsx`, and `TermsAndConditions.jsx` untouched unless explicitly requested.
3. **No Static Mock Arrays**: Never reintroduce hardcoded mock data (`mockResources`, `initialResources`, `mockEquipments`) into live API-backed pages.
4. **No Destructive / Seed SQL**: Never run or generate `DROP`, `TRUNCATE`, schema-altering DDL, or mock `INSERT` seed scripts against Supabase without explicit approval.
5. **No Secret Exposure**: Never expose `.env` secrets (`SUPABASE_SERVICE_ROLE_KEY`, `BREVO_SMTP_USER`, `BREVO_SMTP_KEY`) in frontend code, logs, or responses.
6. **Git & Staging**: Never run `git branch`, `git checkout`, `git switch`, `git worktree`, `git add`, `git commit`, `git push`, `git pull`, `git merge`, `git rebase`, or `git reset --hard` without explicit permission. Always stay on the current branch and leave changes **unstaged**.
