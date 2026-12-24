# Blueprint — React Web Application

A responsive React + Vite + TypeScript web application mirroring the completed **Blueprint** Android application (`Blueprint2/app`) and sharing the exact same **PHP backend** (`C:\xampp\htdocs\blueprint`) and **MySQL database** (`lathika`) with zero duplicate backend logic.

---

## 1. Project Overview

**Blueprint** helps students scan or upload syllabi, analyze past exam papers, generate structured exam blueprints (frequency analysis, important topics, and predicted questions), export blueprints as PDFs, collaborate in a student discussion forum, follow daily/hourly study plans, and manage saved resources.

This web client brings the full active Android workflow to desktop, tablet, and mobile browsers using the existing PHP API contracts unchanged.

- **Workspace apps preserved untouched:**
  - Android client: `Blueprint2/app` (Java / Retrofit / ML Kit)
  - Existing web prototype: `Blueprint2/web`
  - Starter React folder: `Blueprint2/web-react`
  - PHP backend: `C:\xampp\htdocs\blueprint` (PHP 8.0.30 / Apache 2.4.58)
  - MySQL database: `lathika` (single role: `student`)
- **Active web app:** `Blueprint2/web-app`

---

## 2. Technology Stack

| Layer | Technology | Version / Details |
|---|---|---|
| Framework | React | `^18.3.1` |
| Build Tool | Vite | `^5.4.8` (resolved `5.4.21`) |
| Language | TypeScript | `^5.6.3` (strict checks via `tsc -b` & `tsc --noEmit`) |
| Styling | Tailwind CSS | `^3.4.14` (light & dark theme, custom design tokens) |
| Routing | React Router DOM | `^6.26.2` (lazy-loaded route chunks) |
| HTTP Client | Axios | `^1.7.7` (centralized client, `User-Id` header, error normalization) |
| Icons | Lucide React | `^0.453.0` |
| Browser OCR | Tesseract.js | `^7.0.0` (dynamically imported) |
| PDF Text Extraction | `pdfjs-dist` | `^6.5.438` (dynamically imported + bundled worker) |
| PDF Export | jsPDF | `^4.2.1` (dynamically imported) |
| Typography | Google Fonts | `Plus Jakarta Sans`, `Inter`, `JetBrains Mono` |
| Backend (existing) | PHP + Apache (XAMPP) | `C:\xampp\htdocs\blueprint` |
| Database (existing) | MySQL (`lathika`) | Shared live with Android app |

---

## 3. System Architecture

```mermaid
flowchart LR
    Android["Android App (Retrofit / ML Kit)"] --> PHP["PHP Backend (C:\\xampp\\htdocs\\blueprint)"]
    Web["React + Vite Web App (web-app)"] -->|Dev: Vite Proxy /blueprint/*| PHP
    PHP --> MySQL[("MySQL Database: lathika")]
    PHP -->|Optional cURL Bridge| ML["External Django ML API (127.0.0.1:8000)"]
    Web -->|Browser-side OCR| OCR["Tesseract.js + pdf.js"]
    Web -->|Browser-side PDF| PDF["jsPDF"]
```

- **Centralized API Proxy (Development):** `vite.config.ts` proxies only actual backend paths matching `^/blueprint/(login\.php|signup\.php|api/|uploads/)` to `VITE_BACKEND_ORIGIN` (`http://localhost`). React Router routes such as `/blueprints`, `/blueprint/generate`, and `/blueprint/:id` never collide with the PHP proxy.
- **Shared Auth Mechanism:** Mirrors Android's `RetrofitClient.java` by sending the authenticated user's numeric ID via the `User-Id` HTTP header on every Axios request (`apiClient.ts`).
- **On-Demand Heavy Modules:** All 24 page components are lazy-loaded via `React.lazy`. `tesseract.js`, `pdfjs-dist`, and `jspdf` are dynamically imported only when a user runs OCR, reads a PDF, or exports a blueprint.
- **Error Resilience:** Root `ErrorBoundary` catches rendering errors without exposing stack traces; Axios normalizes network, timeout, HTML, and `{ status: "error" }` responses into typed `ApiError` instances.

---

## 4. Folder Structure

```text
Blueprint2/web-app/
├── .env                    # Local environment configuration (non-secret URLs)
├── .env.example            # Template for environment variables
├── index.html              # App entry HTML & font links
├── package.json            # Dependencies & scripts
├── tailwind.config.js      # Custom brand palette, dark mode, shadows
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Proxy regex & Rollup manualChunks
├── public/                 # Static assets (logo.jpeg)
└── src/
    ├── App.tsx             # Root providers & ErrorBoundary
    ├── main.tsx            # React 18 mount (StrictMode)
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── Navbar.tsx      # Breadcrumbs, theme toggle, mobile bottom nav
    │   ├── Sidebar.tsx     # Collapsible desktop sidebar + mobile drawer
    │   ├── SimpleCharts.tsx
    │   ├── navigation.ts   # Shared nav config
    │   └── ui/             # Avatar, Badge, BrandLogo, Button, Card, Dialog,
    │                       # EmptyState, Input/Textarea/Select, PageHeader,
    │                       # Skeleton, Table, Tabs, Toast
    ├── data/
    │   └── schedules.ts    # Static Monday–Sunday & Hourly templates + local helper
    ├── hooks/              # useAuth, useTheme, useToast, useDebounce
    ├── layouts/            # AuthLayout, MainLayout (skip-to-content link)
    ├── pages/
    │   ├── HomePage.tsx            # Dashboard
    │   ├── NotFoundPage.tsx        # 404 fallback
    │   ├── auth/                   # Login, Signup, ForgotPassword*, ResetPassword*
    │   ├── scanner/                # ScanHub, CameraScan, UploadSyllabus, AnalyzePastPapers
    │   ├── blueprint/              # Blueprints, GenerateBlueprint, BlueprintViewer
    │   ├── ml/                     # MlInsightsPage (existing PHP → port 8000 bridge)
    │   ├── forum/                  # Forum, NewDiscussion, DiscussionDetail
    │   ├── splan/                  # SplanPage, DaySchedulePage
    │   ├── saved/                  # SavedPage
    │   ├── profile/                # Profile, EditProfile, Subscription*
    │   └── settings/               # Settings, ChangePassword, DataManagement,
    │                               # PrivacyPolicy, HelpCenter, About
    ├── routes/             # AppRoutes (React.lazy), ProtectedRoute, PublicOnlyRoute
    ├── services/           # apiClient, endpoints, auth/profile/scan/upload/
    │                       # blueprint/saved/forum/schedule/ml services
    ├── store/              # AuthContext, ThemeContext, ToastContext
    ├── types/              # Shared TypeScript API/domain interfaces
    └── utils/              # cn, ocr, pdf, stats, storage, syllabusState, url
```

`*` UI-only preview screens because no corresponding PHP backend endpoint exists.

---

## 5. Android & Web Feature Comparison

| Feature / Flow | Android App (`Blueprint2/app`) | Web App (`web-app`) | Integration Status |
|---|---|---|---|
| Splash / Entry | `MainActivity`, `WelcomeActivity` | Redirect to `/login` or `/dashboard` | Live (ProtectedRoute) |
| Login | `LoginActivity` (`POST /login.php`) | `/login` | Live |
| Signup | `SignupActivity` (`POST /signup.php`) | `/signup` | Live (same validation rules) |
| Forgot Password | `ForgotPasswordActivity` (UI only) | `/forgot-password` | UI-only (no PHP endpoint) |
| Reset Password | `ResetPasswordActivity` (UI only) | `/reset-password` | UI-only (no PHP endpoint) |
| Dashboard / Home | `BlueprintActivity` | `/dashboard` | Live (profile, scans, syllabi, papers, saved, forum stats & charts) |
| Syllabus Scanner Hub | `ScanActivity` | `/scan` | Live (`GET /api/syllabus_upload.php`, `GET /api/scan.php`) |
| Camera OCR Scan | `CameraActivity` (ML Kit OCR) | `/scan/camera` (WebRTC + Tesseract.js) | Live (`POST /api/scan.php`) |
| Upload Syllabus | `UploadActivity` | `/scan/upload` (`pdf.js` + Tesseract.js) | Live (`POST /api/syllabus_upload.php`) |
| Analyze Past Papers | `AnalyzePastPapersActivity` | `/analyze` (multi-file upload, min 2) | Live (`POST/GET /api/past_papers.php`) |
| Generate Blueprint | `GenerateBlueprintActivity` | `/blueprint/generate` | Live (`POST /api/generate_blueprint.php`, `POST /api/upload_generated_pdf.php`) |
| Blueprints Manager | `BlueprintsActivity` (CRUD APIs) | `/blueprints` | Live (`GET/POST/PUT/DELETE /api/blueprints.php`) |
| Blueprint Viewer & PDF | `BlueprintViewerActivity` | `/blueprint/:id` | Live + client-side jsPDF export |
| Saved Library | `SavedActivity` | `/saved` | Live (`GET/POST/DELETE /api/saved.php`, handles `saved_at` & path quirk) |
| Community Forum List | `ForumActivity` | `/forum` | Live (`GET/POST /api/forums.php`, debounced search & likes) |
| New Discussion | `NewDiscussionActivity` | `/forum/new` | Live (`POST /api/forums.php`) |
| Discussion & Replies | `DiscussionDetailActivity`, `NewReplyActivity` | `/forum/:id` | Live (`GET /api/forums.php?id=`, `POST /api/replies.php`) |
| Weekly Study Plan | `SplanActivity` + 7 Day Activities + `HourlyPlanActivity` | `/splan`, `/splan/:day` | Live (`GET/POST /api/schedules.php` + localStorage fallback) |
| Profile & Avatar | `ProfileActivity`, `EditProfileActivity` | `/profile`, `/profile/edit` | Live (`GET/PUT /api/profile.php`, `POST /api/upload_profile_image.php`) |
| Subscription / Premium | `SubscriptionActivity` (UI only) | `/subscription` | UI-only (no billing backend) |
| Settings Hub | `SettingsActivity` | `/settings` | Live |
| Change Password | `ChangePasswordActivity` | `/settings/change-password` | Live (`POST /api/change_password.php`) |
| Data Management | `DataManagementActivity` | `/settings/data-management` | Live (`scan.php`, `syllabus_upload.php`, `past_papers.php`) |
| Privacy Policy | `PrivacyPolicyActivity` | `/settings/privacy-policy` | Static informational page |
| Help Center | `HelpCenterActivity` | `/settings/help-center` | Static FAQ (updated to match actual browser formats) |
| About | `AboutActivity` | `/settings/about` | Static informational page |
| ML Bridge Queries | PHP bridge exists (`predict.php`, etc.) | `/ml-insights` | Wired to PHP bridge; external port `8000` service offline |

### Android Quirks Avoided in Web App (without changing PHP/Android)
- Android `ScheduleApiService.java` calls `/schedules.php` and `ApiService.java` calls `/api/schedule.php` (404); the web app calls the real `/api/schedules.php`.
- Android `SavedItem.java` expects `created_at`, whereas `api/saved.php` returns `saved_at`; the web app reads `saved_at`.
- `api/upload_generated_pdf.php` stores `../uploads/generated_pdfs/...`, which `api/saved.php` concatenates into a duplicated path; `src/utils/url.ts` normalizes it automatically.
- Android `SavedFileAdapter.java` rewrites `localhost` to a stale LAN IP (`10.91.214.6`); the web app strips local/LAN origins and routes through `API_BASE_URL`.

---

## 6. API Integration Documentation

All endpoints are defined in `src/services/endpoints.ts` and verified in `C:\xampp\htdocs\blueprint`:

| Service Module | Method & Endpoint | Auth / Params |
|---|---|---|
| `authService.ts` | `POST /login.php` | `{ email, password }` |
| `authService.ts` | `POST /signup.php` | `{ username, email, password, phone, institution, class_department, academic_year }` |
| `authService.ts` | `POST /api/change_password.php` | `{ user_id, current_password, new_password, confirm_password }` |
| `profileService.ts` | `GET /api/profile.php?user_id=` | `User-Id` header |
| `profileService.ts` | `PUT /api/profile.php?user_id=` | Profile JSON (preserves existing `avatar_path`) |
| `profileService.ts` | `POST /api/upload_profile_image.php` | `FormData`: `user_id`, image `file` |
| `scanService.ts` | `GET /api/scan.php?user_id=` | List OCR scanned texts |
| `scanService.ts` | `POST /api/scan.php` | Save OCR scanned text |
| `scanService.ts` | `PUT /api/scan.php` | Edit OCR scanned text |
| `uploadService.ts` | `GET/POST /api/syllabus_upload.php` | `FormData`: `user_id`, `syllabus_text`, `file` |
| `uploadService.ts` | `GET/POST /api/past_papers.php` | `FormData`: `user_id`, `ocr_text`, `file` |
| `blueprintService.ts` | `POST /api/generate_blueprint.php` | Generate & persist blueprint |
| `blueprintService.ts` | `GET/POST/PUT/DELETE /api/blueprints.php` | Full CRUD (note: `GET` returns all rows unfiltered) |
| `blueprintService.ts` | `POST /api/upload_generated_pdf.php` | `FormData` PDF upload |
| `savedService.ts` | `GET/POST/DELETE /api/saved.php` | Requires `User-Id` header |
| `forumService.ts` | `GET/POST /api/forums.php` | List, detail (`?id=`), create, toggle like (`?id=`) |
| `forumService.ts` | `POST /api/replies.php` | Add reply (`?forum_id=`), toggle reply like (`?id=`) |
| `scheduleService.ts` | `GET/POST /api/schedules.php?type=` | Requires `User-Id` header |
| `mlService.ts` | `GET /api/predict.php?question=` | Proxies to `127.0.0.1:8000/api/predict/` |
| `mlService.ts` | `GET /api/frequent_questions.php?subject=` | Proxies to `127.0.0.1:8000/api/frequent/` |
| `mlService.ts` | `GET /api/important_questions.php?subject=` | Proxies to `127.0.0.1:8000/api/important/` |

Note: `api/past_paper_upload.php` exists in `C:\xampp\htdocs\blueprint\api\` as a legacy/alternate script; both Android and React use `api/past_papers.php`.

---

## 7. Database Integration Overview

The web app connects exclusively through the existing PHP backend to the MySQL database **`lathika`** (never directly from the browser). Key tables shared live with Android:

- `users` (no `role` column — single `student` role)
- `user_profiles`
- `syllabus`
- `past_papers`
- `scanned_texts`
- `blueprints`
- `generated_pdfs`
- `saved_items`
- `forums`, `replies`, `forum_likes`, `reply_likes`
- `user_schedules`

No database tables, columns, or seed records were altered during web-app development.

---

## 8. AI, SLM and RAG Integration Details

An audit of the complete workspace confirmed:

- **No SLM (Small Language Model), LLM, RAG pipeline, vector database, embeddings store, or conversational chatbot exists** in the repository or XAMPP backend.
- **What actually exists:**
  - An offline Python training script at `C:\xampp\htdocs\blueprint_ml\train_model.py` (with `requirements.txt`; `scikit-learn` `TfidfVectorizer` + `MultinomialNB` trained on `data/MCA_23_Subjects_Blueprint_Dataset.xlsx`, saved to `blueprint_question_model.pkl`).
  - A Python 3.12 virtual environment at `C:\xampp\htdocs\blueprint\blueprint\` containing Django, NLTK, NumPy, and related packages.
  - Three PHP cURL bridge endpoints (`api/predict.php`, `api/frequent_questions.php`, `api/important_questions.php`) pointing to `http://127.0.0.1:8000`.
- **Web app handling (`/ml-insights`):** Calls only the 3 existing PHP bridge endpoints, displays honest service status messaging when port `8000` is offline, supports retry, and stores query history locally in `localStorage` (no MySQL history table exists). No fake AI responses or fabricated RAG/SLM features were added.

---

## 9. Installation & Execution Instructions

### Prerequisites
- **XAMPP** with **Apache** and **MySQL** running (`C:\xampp\htdocs\blueprint` deployed, `lathika` database imported)
- **Node.js LTS** (verified on `v26.15.1`) and **npm** (verified on `11.21.3`)

### Setup & Development Server

```powershell
cd "c:\Users\SUBASH V\AndroidStudioProjects\Blueprint2\web-app"
npm install
npm run dev
```

Open **http://localhost:5173/** in a browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts Vite dev server on port `5173` with PHP proxy |
| `npm run lint` | Runs TypeScript type-check (`tsc --noEmit`) |
| `npm run build` | Type-checks (`tsc -b`) and builds production assets to `dist/` |
| `npm run preview` | Serves the built `dist/` bundle locally |

---

## 10. Environment Variable Configuration

Copy `.env.example` to `.env` if setting up a fresh machine:

```env
# Local PHP backend origin (used by Vite dev proxy)
VITE_BACKEND_ORIGIN=http://localhost

# Base path/URL for API calls (use full URL e.g. https://example.com/blueprint in cross-origin prod builds)
VITE_API_BASE_URL=/blueprint

# App metadata
VITE_APP_NAME=Blueprint
```

No secrets, database passwords, or private API keys are stored in frontend environment variables.

---

## 11. Production Deployment Instructions

Because the existing PHP backend does **not** send CORS headers, **same-origin hosting** is recommended:

1. Build the production bundle:
   ```powershell
   npm run build
   ```
2. Deploy the contents of `dist/` under your web server alongside `/blueprint` (for example, `http(s)://<host>/` serving `dist/` and `http(s)://<host>/blueprint/` serving the PHP backend).
3. Configure SPA fallback routing so non-file routes (`/dashboard`, `/blueprints`, `/forum/1`, etc.) serve `index.html`:
   - **Apache (`.htaccess`) example:**
     ```apache
     RewriteEngine On
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule ^ index.html [QSA,L]
     ```
4. **HTTPS:** Serve both frontend and PHP backend over HTTPS in production so credentials, `User-Id` headers, and uploads are encrypted in transit.
5. **Cross-origin alternative:** If hosted on a separate origin, set `VITE_API_BASE_URL` to the full backend URL before running `npm run build`, and add appropriate CORS headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Headers: Content-Type, User-Id`) on the PHP backend.

---

## 12. Testing & Verification Report

Only checks actually executed and observed are listed below.

### Static, TypeScript & Build Verification (Latest Pass — 2026-12-22)
- `npm run lint` (`tsc --noEmit`): Passed (`exit code 0`).
- `npm run build` (`tsc -b && vite build`): Passed (`✓ built in 19.45s`, `exit code 0`, `2,169` modules transformed).
- Security/hygiene scan across `src/**/*.{ts,tsx}`: **0 matches** for `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `\beval(`, `document.write`, `console.log(`, `TODO`, `FIXME`, `mock`, `dummy`, `lorem`, `10.91.214`, `coming soon`, `not implemented`.
- Initial production bundle (`dist/index.html`):
  - `index-XhXYa2YX.js`: `50.97 kB` (gzip `14.53 kB`)
  - `vendor-react-BJfTYizu.js`: `164.00 kB` (gzip `53.49 kB`)
  - `vendor-http-mTMjVKRY.js`: `60.08 kB` (gzip `22.57 kB`)
  - `vendor-icons-z0hl47zb.js`: `26.77 kB` (gzip `5.33 kB`)
  - **Total initial JS:** `301.82 kB` raw / **`95.92 kB` gzipped**
  - `index-Cu3d522r.css`: `46.88 kB` (gzip `8.61 kB`)
  - Async chunks: `jspdf.es.min` (`390.60 kB`), `html2canvas.esm` (`201.42 kB`), `pdf` (`501.34 kB`), `pdf.worker.min.mjs` (`1,271.92 kB`), `tesseract.js` (`index-C2BXNto2.js` / `index.es`).

### Live Service & API Verification (Verified 2026-12-22)
- Services observed: `PORT_80=True` (Apache), `PORT_443=True` (Apache SSL), `PORT_3306=True` (MariaDB), `PORT_5173=True` (Vite dev server), `PORT_8000=False` (external Django ML server offline).
- Direct PHP backend probes (read-only):
  - `/blueprint/api/forums.php` → `HTTP 200` (`application/json; charset=utf-8`, `2,389 B`)
  - `/blueprint/api/profile.php?user_id=10` → `HTTP 200` (`application/json; charset=utf-8`, `221 B`)
  - `/blueprint/api/blueprints.php` → `HTTP 200` (`application/json; charset=utf-8`, **`11,145,917 B`**)
  - `/blueprint/api/profile.php` → `HTTP 400` (expected without `user_id`)
  - `/blueprint/api/past_papers.php` → `HTTP 400` (expected without `user_id`)
  - `/blueprint/api/scan.php` → `HTTP 400` (expected without `user_id`)
  - `/blueprint/api/syllabus_upload.php` → `HTTP 400` (expected without `user_id`)
  - `/blueprint/api/saved.php` → `HTTP 401` (expected without `User-Id` header)
  - `/blueprint/api/schedules.php` → `HTTP 401` (expected without `User-Id` header)
  - `/blueprint/api/replies.php` → `HTTP 405` (expected for `GET`)
  - `/blueprint/api/predict.php?question=test` → `HTTP 200` (`application/json`, `126 B`; Django port `8000` offline)
  - `/blueprint/api/frequent_questions.php` → `HTTP 200` (`application/json`, `59 B`; Django port `8000` offline)
  - `/blueprint/api/important_questions.php` → `HTTP 200` (`application/json`, `59 B`; Django port `8000` offline)
- Earlier in this session (same day):
  - `POST /blueprint/api/generate_blueprint.php` with `{"user_id":10}` verified `HTTP 200 application/json` both directly (`id=1844`) and via the Vite proxy (`id=1845`); both temporary test rows were deleted afterward.
  - `GET /phpmyadmin/` verified `HTTP 200`.

### Fixes Applied (Frontend & Local XAMPP Environment)
- **Frontend (`src/services/apiClient.ts`):** Added response interceptor guard to reject HTTP `200` `text/html` / non-JSON responses with clear `ApiError` messages (specifically flagging MySQL/MariaDB connection failures) instead of letting services silently return `[]` (`0` counts) or `"No blueprint data returned by server."`.
- **Documentation (`README.md`):** Corrected the Android class name for `/blueprints` (`BlueprintsActivity`), documented the `C:\xampp\htdocs\blueprint\blueprint\` Python virtualenv, and updated build/verification metrics.
- **Local XAMPP MariaDB repair:** Backed up `C:\xampp\mysql\data` to `C:\xampp\mysql\data_backup_20261222` (`189` files, `139.25 MB`) and restored corrupted Aria grant tables (`global_priv`, `db`, `proxies_priv`, `roles_mapping`, `columns_priv`, `procs_priv`) from `C:\xampp\mysql\backup\mysql\`. Re-verified all 6 with `aria_chk.exe -c` (`exit code 0`) and confirmed all 16 `lathika` tables passed `CHECK TABLE ... QUICK`.
- Previously completed fixes retained: removed unused `PlaceholderPage.tsx`, aligned `HelpCenterPage.tsx` file formats and `PrivacyPolicyPage.tsx` security text, fixed stale closure in `MlInsightsPage.tsx`, added `ToastContext` cleanup, `GenerateBlueprintPage` StrictMode double-POST guard, deduplicated `GET /api/profile.php`, `HomePage` `profileRef`, `ProfilePage` avatar cache-busting, `Sidebar` drawer Escape/ARIA, `DataManagementPage` `Promise.allSettled`, and `useDebounce` search.

### Items Not Re-run in This Final Audit Pass
- End-to-end authenticated write/delete round-trips for signup, profile edit, avatar upload, syllabus/past-paper upload, PDF export upload, forum create/like/reply, and saved library toggle were **not** re-run in this final audit pass (only `generate_blueprint.php` was live-tested and cleaned up earlier today).
- Browser UI visual/accessibility inspection (e.g., clicking every button interactively in Chrome) and physical Android device testing were not executed in this pass.
- Django ML predictions on port `8000` were not live-tested because the external ML server is offline.

---

## 13. Known Limitations

1. **`GET /api/blueprints.php` unfiltered payload (~10.6 MB):** Returns all blueprint rows (`11,145,917` bytes observed) without server-side `user_id` filtering or pagination. Frontend fetches once and filters/searches client-side with debounce.
2. **External ML server offline:** Port `8000` is not running; `/ml-insights` shows the PHP bridge error cleanly with retry.
3. **No SLM / RAG / Chatbot:** None exist in the codebase or backend.
4. **UI-only screens:** Forgot Password, Reset Password, OTP verification, and Subscription billing have no PHP backend endpoints.
5. **No CORS headers on PHP backend:** Standalone cross-origin hosting requires either same-origin deployment or adding CORS headers server-side.
6. **`vite preview` has no API proxy:** `vite.config.ts` configures the `/blueprint/*` proxy under `server` only, not `preview`; use `npm run dev` for local proxied API calls or serve `dist/` behind Apache alongside `/blueprint/`.
7. **Local-only profile counters:** `daysActive`, `scanCount`, and `blueprintCount` are tracked in `localStorage` (mirroring Android).
8. **Seed user `id=2` password:** In the existing `lathika` database, `vmlathika@gmail.com` stores a plain-text password (`'12345678'`) that fails `password_verify()` in `login.php`.
9. **Single user role:** The `users` table has no `role` column (`student` only).
10. **Vite chunk warning:** `pdf-CfZJMOwX.js` (`501.34 kB`) triggers Vite's default 500 kB warning, though it is already dynamically imported and only loaded on PDF uploads.
11. **Header-based session auth:** Authentication uses the `User-Id` header stored in `localStorage` to match the existing PHP/Android contract (no JWT/server session cookie exists).
12. **Pre-existing XAMPP MariaDB InnoDB warnings:** `mysql_error.log` logs `mysql.gtid_slave_pos` tablespace mismatch and missing `print.users` tablespace; an earlier crash dump (`mysqld.dmp` at `17:22:44`) also logged an InnoDB read error at `offset 65536` (five `.ibd` files across `app`, `college`, `colleges`, and `lathika` are `65,536` bytes).
13. **Empty past paper row for user `10`:** In `lathika.past_papers`, row `296` has `ocr_len = 0` with the same `uploaded_at` timestamp (`2026-03-30 19:44:26`) as row `295` (`2,948` chars). `generate_blueprint.php` currently returns row `295`, so generation succeeds, but filtering `LENGTH(TRIM(ocr_text)) > 0` or removing row `296` would prevent ambiguity.
