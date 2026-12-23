#!/usr/bin/env python3
"""
Deterministic generator for the Blueprint React Web App Test Suite.
Produces EXACTLY 300 unique test cases (WEB-001 through WEB-300) grounded in
actual routes, pages, components, and services inside web-app/.

Outputs:
  - testing/web/test_cases_web_300.json
  - testing/web/test_cases_web_300.csv
"""

import csv
import json
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def make_case(
    idx: int,
    category: str,
    route: str,
    title: str,
    priority: str,
    test_type: str,
    preconditions: str,
    steps: str,
    expected: str,
    script_ref: str,
    status: str = "Automated - Ready",
) -> dict:
    return {
        "id": f"WEB-{idx:03d}",
        "category": category,
        "route": route,
        "title": title,
        "priority": priority,
        "test_type": test_type,
        "application": "Blueprint React Web App (web-app)",
        "preconditions": preconditions,
        "steps": steps,
        "expected_result": expected,
        "automation_framework": "Playwright (@playwright/test)",
        "script_ref": script_ref,
        "execution_status": status,
    }


def build_raw_specs() -> list[tuple]:
    specs: list[tuple] = []

    def add(cat, route, prio, ttype, ref, rows):
        for title, pre, steps, exp in rows:
            specs.append((cat, route, title, prio, ttype, pre, steps, exp, ref))

    # 1. Website Launch (12)
    add(
        "Website Launch", "/", "Critical", "Smoke", "testing/web/tests/auth.spec.ts",
        [
            ("Root URL redirects unauthenticated user to /login", "Fresh browser context", "Navigate to /", "Redirected to /login with Login heading visible"),
            ("Document title matches Blueprint — Scan. Analyze. Predict.", "On /login", "Inspect document.title", "Title equals Blueprint — Scan. Analyze. Predict."),
            ("Favicon logo.jpeg loads without 404", "On /login", "Check network response for /logo.jpeg", "HTTP 200 image response"),
            ("HTML lang attribute set to en", "On /login", "Inspect html[lang]", "lang equals en"),
            ("Meta description present in index.html", "On /login", "Inspect meta[name='description']", "Non-empty Blueprint description"),
            ("Zero uncaught console errors on initial load", "Fresh browser context", "Listen to pageerror/console.error on /login", "Zero uncaught JS errors"),
            ("Zero failed initial bundle requests", "Fresh browser context", "Inspect script/style responses", "All JS/CSS assets return HTTP 200"),
            ("BrandLogo renders inside AuthLayout", "On /login", "Check visible brand logo element", "Logo renders with alt text and crisp aspect ratio"),
            ("Viewport meta tag enables mobile scaling", "On /login", "Inspect meta[name='viewport']", "width=device-width, initial-scale=1.0"),
            ("Google Fonts stylesheets referenced in head", "On /login", "Inspect link tags", "Plus Jakarta Sans, Inter, JetBrains Mono links present"),
            ("Root ErrorBoundary catches render faults without raw stack", "Inject render error in test", "Trigger child throw", "Fallback UI shown cleanly"),
            ("Root URL redirects authenticated user to /dashboard", "Valid blueprint_user_id set", "Navigate to /", "Redirected to /dashboard"),
        ],
    )

    # 2. Registration and Login (20)
    add(
        "Registration and Login", "/login & /signup", "Critical", "Functional", "testing/web/tests/auth.spec.ts",
        [
            ("Successful login stores user_id and navigates to /dashboard", "Mock POST /login.php success", "Fill valid email & password; submit", "localStorage blueprint_user_id set and /dashboard shown"),
            ("Login form validates empty email", "On /login", "Submit with blank email", "Inline error: Valid email address is required."),
            ("Login form validates malformed email", "On /login", "Enter bad-email and submit", "Inline email format error displayed"),
            ("Login form validates empty password", "On /login", "Enter valid email, blank password", "Inline error: Password is required."),
            ("Login displays server error when credentials invalid", "Mock {status:error,message:Incorrect password}", "Submit login form", "Alert displays Incorrect password"),
            ("Login displays toast on successful sign-in", "Mock login success", "Submit login form", "Toast confirms Welcome back! Signed in successfully."),
            ("Login disables/shows loading state during submit", "Slow login response", "Click Login", "Button shows loading spinner until resolved"),
            ("Login trims whitespace from email before POST", "Mock login", "Enter '  test@example.com  '", "Payload email trimmed to test@example.com"),
            ("Login link navigates to /signup", "On /login", "Click Sign Up link", "URL changes to /signup"),
            ("Login link navigates to /forgot-password", "On /login", "Click Forgot Password? link", "URL changes to /forgot-password"),
            ("Successful signup creates account and opens /dashboard", "Mock POST /signup.php 201", "Fill all 7 valid fields; submit", "Session created and redirected to /dashboard"),
            ("Signup validates empty username", "On /signup", "Submit with blank username", "Error: Username is required."),
            ("Signup validates password minimum 8 chars", "On /signup", "Enter Ab1!xy", "Error: Password must be at least 8 characters."),
            ("Signup validates password uppercase requirement", "On /signup", "Enter abcd123!@", "Error: Include at least 1 uppercase letter."),
            ("Signup validates password number requirement", "On /signup", "Enter Abcdefg!@", "Error: Include at least 1 number."),
            ("Signup validates password special character requirement", "On /signup", "Enter Abcdefg12", "Error: Include at least 1 symbol."),
            ("Signup restricts phone to 10 digits", "On /signup", "Type letters and 12 digits into phone", "Non-digits stripped and capped at 10 digits"),
            ("Signup validates empty institution, department, year", "On /signup", "Submit with those fields blank", "Inline errors shown for each required field"),
            ("Signup displays 409 conflict message for duplicate email", "Mock HTTP 409", "Submit duplicate email", "Error toast displays Email already registered."),
            ("Signup Login link returns to /login", "On /signup", "Click Login link", "URL changes to /login"),
        ],
    )

    # 3. Authentication and Session Handling (16)
    add(
        "Authentication and Session Handling", "/dashboard & AuthContext", "Critical", "Security", "testing/web/tests/auth.spec.ts",
        [
            ("ProtectedRoute blocks /dashboard without session", "No localStorage user_id", "Visit /dashboard", "Redirected to /login preserving state.from"),
            ("ProtectedRoute blocks /scan, /analyze, /blueprints", "Unauthenticated", "Visit each protected route", "Each redirects to /login"),
            ("ProtectedRoute blocks /forum, /splan, /saved, /profile, /settings", "Unauthenticated", "Visit each protected route", "Each redirects to /login"),
            ("PublicOnlyRoute redirects logged-in user away from /login", "Valid session", "Visit /login", "Redirected to /dashboard"),
            ("PublicOnlyRoute redirects logged-in user away from /signup", "Valid session", "Visit /signup", "Redirected to /dashboard"),
            ("AuthContext verifies stored user_id via GET /api/profile.php", "user_id=10 in localStorage", "Reload /dashboard", "Profile request fired with User-Id: 10 header"),
            ("HTTP 401 on protected endpoint triggers logout & redirect", "Mock 401 on /api/saved.php", "Load /saved", "Session cleared and redirected to /login"),
            ("HTTP 401 on /login does NOT trigger session expired banner", "Mock 401 on /login.php", "Submit wrong credentials", "Shows auth error without Session Expired notice"),
            ("HTTP 401 on /api/change_password.php keeps user signed in", "Mock 401 on change_password", "Submit wrong current password", "User stays logged in on /settings/change-password"),
            ("HTTP 404 on session check clears invalid stored user_id", "Mock 404 on profile.php", "Reload app", "Invalid session cleared and redirected to /login"),
            ("Logout dialog clears blueprint_user_id from localStorage", "On /settings", "Click Logout -> confirm", "localStorage blueprint_user_id removed"),
            ("Post-login redirects back to originally requested route", "Visit /saved while logged out", "Complete login", "Lands on /saved instead of default /dashboard"),
            ("Expired session notice displays once on /login", "Redirected from 401", "Inspect /login alert banner", "Warning banner shown and cleared from context"),
            ("apiClient injects User-Id header on Axios requests", "user_id=10 stored", "Trigger /api/forums.php", "Request headers contain User-Id: 10"),
            ("apiClient omits User-Id header when logged out", "No session", "Trigger /login.php", "Request headers omit User-Id"),
            ("Invalid non-numeric blueprint_user_id treated as logged out", "Set localStorage to 'abc'", "Visit /dashboard", "Redirects to /login safely"),
        ],
    )

    # 4. Navigation and Routing (20)
    add(
        "Navigation and Routing", "Sidebar / Navbar / AppRoutes", "High", "Functional", "testing/web/tests/navigation_dashboard.spec.ts",
        [
            ("Sidebar navigates to Dashboard (/dashboard)", "Authenticated", "Click Dashboard link", "URL is /dashboard and heading rendered"),
            ("Sidebar navigates to Syllabus Scanner (/scan)", "Authenticated", "Click Syllabus Scanner", "URL is /scan"),
            ("Sidebar navigates to Past Papers (/analyze)", "Authenticated", "Click Past Papers", "URL is /analyze"),
            ("Sidebar navigates to Generate Blueprint (/blueprint/generate)", "Authenticated", "Click Generate Blueprint", "URL is /blueprint/generate"),
            ("Sidebar navigates to My Blueprints (/blueprints)", "Authenticated", "Click My Blueprints", "URL is /blueprints"),
            ("Sidebar navigates to ML Bridge (/ml-insights)", "Authenticated", "Click ML Bridge", "URL is /ml-insights"),
            ("Sidebar navigates to Forum (/forum)", "Authenticated", "Click Forum", "URL is /forum"),
            ("Sidebar navigates to Study Plan (/splan)", "Authenticated", "Click Study Plan", "URL is /splan"),
            ("Sidebar navigates to Saved Library (/saved)", "Authenticated", "Click Saved Library", "URL is /saved"),
            ("Sidebar navigates to Profile (/profile)", "Authenticated", "Click Profile", "URL is /profile"),
            ("Sidebar navigates to Settings (/settings)", "Authenticated", "Click Settings", "URL is /settings"),
            ("Sidebar collapse toggle shrinks and expands rail", "Desktop viewport", "Click collapse button", "Sidebar toggles collapsed state cleanly"),
            ("Unknown protected route renders NotFoundPage (404)", "Authenticated", "Visit /nonexistent-xyz", "404 Not Found page with recovery link shown"),
            ("Dynamic route /blueprint/:id renders BlueprintViewerPage", "Mock blueprint #42", "Visit /blueprint/42", "Viewer loads blueprint #42"),
            ("Dynamic route /forum/:id renders DiscussionDetailPage", "Mock forum #53", "Visit /forum/53", "Detail page loads post #53"),
            ("Dynamic route /splan/:day loads Monday through Sunday", "Authenticated", "Visit /splan/monday .. /splan/sunday", "Each day renders matching schedule title"),
            ("Vite proxy does not intercept /blueprints SPA route", "Dev server running", "Open /blueprints directly", "Serves index.html (React SPA), not PHP"),
            ("Vite proxy does not intercept /blueprint/generate SPA route", "Dev server running", "Open /blueprint/generate directly", "Serves React SPA route"),
            ("Browser back/forward buttons navigate cleanly", "Visit /dashboard -> /forum -> /saved", "Use browser Back and Forward", "Correct pages render for history entries"),
            ("Mobile drawer closes on Escape key press", "Mobile viewport", "Open nav drawer and press Escape", "Drawer closes cleanly"),
        ],
    )

    # 5. Dashboards (16)
    add(
        "Dashboards", "/dashboard", "High", "Functional", "testing/web/tests/navigation_dashboard.spec.ts",
        [
            ("Dashboard greets user by real profile username", "Mock profile username=lathi", "Open /dashboard", "Heading shows Welcome back, lathi"),
            ("Dashboard displays 4 live KPI cards with real counts", "Mock 2 syllabi, 3 scans, 2 papers, 1 saved, 4 forums", "Open /dashboard", "Cards display 5, 2, 1, 4 accurately"),
            ("Dashboard displays student academic identity strip", "Profile has institution/dept/year", "Open /dashboard", "Strip displays joined academic metadata"),
            ("Dashboard Edit Profile button links to /profile/edit", "On /dashboard", "Click Edit Profile", "Navigates to /profile/edit"),
            ("Dashboard My Blueprints button links to /blueprints", "On /dashboard", "Click My Blueprints", "Navigates to /blueprints"),
            ("Dashboard renders 3 workflow step cards (01, 02, 03)", "On /dashboard", "Inspect workflow section", "Scanner, Analyze Papers, Generate Blueprint cards visible"),
            ("Dashboard Step 01 card links to /scan", "On /dashboard", "Click Step 01", "Navigates to /scan"),
            ("Dashboard Step 02 card links to /analyze", "On /dashboard", "Click Step 02", "Navigates to /analyze"),
            ("Dashboard Step 03 card links to /blueprint/generate", "On /dashboard", "Click Step 03", "Navigates to /blueprint/generate"),
            ("Dashboard renders Workspace Content Breakdown bar chart", "Data loaded", "Inspect charts section", "All 5 live categories rendered"),
            ("Dashboard renders Weekly Study Plan Progress chart", "On /dashboard", "Inspect weekly chart", "Mon–Sun bars displayed accurately"),
            ("Dashboard Recent Activity table sorts newest first", "Multiple timestamps", "Inspect activity rows", "Newest timestamp appears at row 1"),
            ("Dashboard Recent Activity shows EmptyState when 0 records", "Mock all empty arrays", "Open /dashboard", "EmptyState displays No activity yet"),
            ("Dashboard Latest Discussions panel shows up to 4 posts", "Mock 6 forum posts", "Inspect Latest Discussions", "Displays top 4 posts with likes/replies/views"),
            ("Dashboard Refresh Data button re-fetches all 6 sources", "On /dashboard", "Click Refresh Data", "Re-issues profile, scans, syllabi, papers, saved, forums"),
            ("Dashboard shows partial error banner if 1 API fails", "Mock saved.php 500, others 200", "Open /dashboard", "Alert lists Saved Items error while other cards still render"),
        ],
    )

    # 6. User Profiles (16)
    add(
        "User Profiles", "/profile, /profile/edit, /subscription", "High", "Functional", "testing/web/tests/core_workflows.spec.ts",
        [
            ("ProfilePage displays username, email, bio, Student badge", "Mock profile", "Visit /profile", "All fields displayed accurately"),
            ("ProfilePage displays academic info cards", "Profile has phone/institution/dept/year", "Visit /profile", "All 4 academic fields rendered"),
            ("ProfilePage displays local stat counters", "Local stats seeded", "Visit /profile", "Blueprints, Scans, Days Active shown"),
            ("ProfilePage falls back to Not provided for null fields", "Null phone/institution", "Visit /profile", "Graceful fallback labels shown"),
            ("ProfilePage Refresh button busts avatar cache", "Click Refresh", "Inspect avatar img src", "Query param ?v= increments"),
            ("ProfilePage Edit Profile button opens /profile/edit", "On /profile", "Click Edit Profile", "Navigates to /profile/edit"),
            ("ProfilePage Subscription card links to /subscription", "On /profile", "Click Subscription Premium", "Navigates to /subscription"),
            ("EditProfilePage pre-populates current profile values", "Mock profile", "Visit /profile/edit", "Inputs match current user profile"),
            ("EditProfilePage saves updated fields via PUT /api/profile.php", "Modify bio & institution", "Click Save", "PUT request sent with updated values"),
            ("EditProfilePage preserves existing avatar_path on text-only save", "Existing avatar_path set", "Edit bio only and save", "PUT payload includes existing avatar_path"),
            ("EditProfilePage uploads new avatar and chains PUT profile", "Select PNG image", "Submit avatar upload", "POST upload_profile_image.php then PUT profile.php"),
            ("EditProfilePage rejects invalid non-image avatar files", "Select .pdf file", "Choose invalid file", "Validation error shown, upload blocked"),
            ("EditProfilePage rejects oversized avatar (>5 MB)", "6 MB image blob", "Select oversized image", "Size validation message shown"),
            ("SubscriptionPage displays ₹100/month preview notice", "Visit /subscription", "Inspect info alert", "Clearly states online payment is not connected yet"),
            ("SubscriptionPage Start Premium button shows preview toast", "On /subscription", "Click Start Premium", "Toast displays Preview Only message"),
            ("SubscriptionPage Privacy Policy link opens /settings/privacy-policy", "On /subscription", "Click Privacy Policy", "Navigates to /settings/privacy-policy"),
        ],
    )

    # 7. Core Business Functionality (24)
    add(
        "Core Business Functionality", "Scanner / Blueprint / ML / Forum / SPlan / Saved", "Critical", "Functional", "testing/web/tests/core_workflows.spec.ts",
        [
            ("ScanHubPage lists existing uploaded syllabi and OCR scans", "Mock syllabi + scans", "Visit /scan", "Both tables/lists display real records"),
            ("ScanHubPage links to /scan/camera and /scan/upload", "On /scan", "Click Camera Scan and Upload links", "Routes open matching pages"),
            ("CameraScanPage handles missing webcam gracefully", "No camera device", "Visit /scan/camera", "Shows friendly camera permission/device error"),
            ("CameraScanPage allows saving manual/edited OCR text", "Text entered", "Save scan", "POST /api/scan.php succeeds"),
            ("UploadSyllabusPage uploads syllabus text and file", "Select .txt syllabus", "Extract & upload", "POST /api/syllabus_upload.php returns 201"),
            ("AnalyzePastPapersPage enforces minimum 2 selected files", "Select 1 file", "Inspect badge & button", "Extract button disabled; badge says Need at least 2 files"),
            ("AnalyzePastPapersPage enables extraction with 2+ files", "Select 2 .txt papers", "Click Extract & Review Text", "Review dialog opens with combined text"),
            ("AnalyzePastPapersPage validates English & min length", "Short text <50 chars", "Click Proceed Upload", "Warning toast prevents upload"),
            ("AnalyzePastPapersPage lists existing papers with preview", "Mock past papers", "Click Preview button", "Dialog displays stored ocr_text"),
            ("GenerateBlueprintPage runs single POST on mount (StrictMode safe)", "Mock generate_blueprint", "Visit /blueprint/generate", "POST called exactly once"),
            ("GenerateBlueprintPage switches Frequency, Important, Predicted tabs", "Blueprint generated", "Click each tab", "Corresponding preformatted analysis displays"),
            ("GenerateBlueprintPage Copy button copies active tab text", "Grant clipboard", "Click Copy", "Button shows Copied and clipboard updated"),
            ("GenerateBlueprintPage Export & Save PDF button triggers jsPDF upload", "Blueprint loaded", "Click Export & Save PDF", "PDF created and POST upload_generated_pdf.php sent"),
            ("BlueprintsPage lists user blueprints with create/edit/delete", "Mock blueprints list", "Visit /blueprints", "List renders user-filtered blueprints"),
            ("BlueprintsPage creates new manual blueprint", "On /blueprints", "Fill title/desc and submit", "POST /api/blueprints.php returns 201"),
            ("BlueprintViewerPage renders single blueprint detail", "Mock blueprint #42", "Visit /blueprint/42", "Title, frequency, important, predicted rendered"),
            ("MlInsightsPage switches Predict, Frequent, Important modes", "On /ml-insights", "Click each mode tab", "Endpoint subtitle updates accordingly"),
            ("MlInsightsPage displays honest offline ML status notice", "On /ml-insights", "Inspect banner", "States port 8000 service status and no RAG/chat"),
            ("MlInsightsPage persists query history in localStorage", "Submit query", "Reload /ml-insights", "Query entry remains in Local Query History"),
            ("ForumPage displays discussions and toggles like state", "Mock forums", "Click like button", "POST /api/forums.php?id= updates count"),
            ("NewDiscussionPage creates new discussion", "Fill title & content", "Submit form", "POST /api/forums.php returns 201"),
            ("DiscussionDetailPage adds reply and toggles reply like", "Mock forum detail", "Submit reply", "POST /api/replies.php?forum_id= succeeds"),
            ("SplanPage & DaySchedulePage toggle study slot completion", "Visit /splan/monday", "Toggle task checkbox", "Progress updates and persists via schedules/localStorage"),
            ("SavedPage displays saved_at timestamp and removes item", "Mock saved item", "Click unsave & confirm", "DELETE /api/saved.php?id= removes row"),
        ],
    )

    # 8. Forms and Validation (20)
    add(
        "Forms and Validation", "Auth / Settings / Forum / DataManagement", "High", "Negative", "testing/web/tests/auth.spec.ts",
        [
            ("ForgotPasswordPage validates blank email", "On /forgot-password", "Submit empty", "Inline error: Please enter a valid email address."),
            ("ForgotPasswordPage passes valid email to /reset-password", "On /forgot-password", "Submit student@example.com", "Navigates to /reset-password with email in state"),
            ("ResetPasswordPage displays preview-only server notice", "On /reset-password", "Inspect banner", "Explains email verification is not enabled"),
            ("ResetPasswordPage validates complexity and confirm mismatch", "On /reset-password", "Enter weak & mismatched passwords", "Inline errors shown for both fields"),
            ("ChangePasswordPage validates empty current password", "On /settings/change-password", "Submit blank", "Validation blocks POST"),
            ("ChangePasswordPage validates mismatched new/confirm password", "On /settings/change-password", "Enter differing passwords", "Validation error displayed"),
            ("ChangePasswordPage submits valid password update", "Mock 200", "Submit matching valid passwords", "Success toast displayed"),
            ("NewDiscussionPage validates empty title", "On /forum/new", "Submit empty title", "Validation blocks submission"),
            ("NewDiscussionPage validates empty content", "On /forum/new", "Submit empty content", "Validation blocks submission"),
            ("DiscussionDetailPage rejects empty reply", "On /forum/53", "Click reply submit blank", "Validation warns user"),
            ("MlInsightsPage warns when submitting blank question", "On /ml-insights", "Click Submit Query empty", "Toast: Please enter a question."),
            ("MlInsightsPage warns when submitting blank subject", "Frequent mode", "Click Submit Query empty", "Toast: Please enter a subject name."),
            ("DataManagementPage lists scans, syllabi, and papers", "Mock 3 sources", "Visit /settings/data-management", "All 3 sections rendered"),
            ("DataManagementPage edits scanned text via PUT /api/scan.php", "Open edit dialog", "Modify content and save", "PUT /api/scan.php persists change"),
            ("DataManagementPage handles save error without losing draft", "Mock PUT 500", "Save scan edit", "Error toast shown, draft stays in textarea"),
            ("EditProfilePage strips spaces/validates email format", "On /profile/edit", "Enter invalid email", "Validation blocks save"),
            ("BlueprintsPage create modal requires title", "Open create modal", "Submit empty title", "Validation blocks POST"),
            ("BlueprintsPage edit modal updates title & description", "Click edit", "Change title & save", "PUT /api/blueprints.php?id= succeeds"),
            ("Form inputs clear inline error immediately on edit", "Trigger email error on /login", "Type valid character", "Error message disappears immediately"),
            ("Submitting login via Enter key works", "Focus password input", "Press Enter", "Form submits without clicking button"),
        ],
    )

    # 9. Search and Filters (14)
    add(
        "Search and Filters", "/forum, /blueprints, /saved", "Medium", "Functional", "testing/web/tests/core_workflows.spec.ts",
        [
            ("ForumPage debounced search filters discussions by title", "Mock 5 posts", "Type keyword in search", "Only matching posts remain after debounce"),
            ("ForumPage search matches discussion content/author", "Mock 5 posts", "Type author username", "Author's posts shown"),
            ("ForumPage search with no matches displays empty state", "On /forum", "Type zzznohitzzz", "Empty state displayed cleanly"),
            ("ForumPage clearing search restores full list", "Active search filter", "Clear search input", "All posts reappear"),
            ("BlueprintsPage search filters blueprints by title", "Mock 6 blueprints", "Type search query", "Matching rows displayed"),
            ("BlueprintsPage filter shows only current user blueprints", "Mock user 10 & user 99 rows", "Open /blueprints", "Only user 10 blueprints shown by default"),
            ("BlueprintsPage search debounce prevents per-keystroke flicker", "Rapid typing", "Type 6 chars quickly", "Filtered list updates cleanly after debounce"),
            ("SavedPage filter tabs filter by All / Blueprint / Paper / PDF", "Mock mixed saved items", "Click each filter tab", "Only matching item_type shown"),
            ("SavedPage displays count per type accurately", "Mock 2 PDF, 1 blueprint", "Inspect filter counts", "Matches actual array lengths"),
            ("SavedPage shows empty state when selected filter has 0 items", "0 paper items saved", "Click Paper filter", "Empty state displayed"),
            ("HelpCenterPage FAQ accordion expands/collapses items", "On /settings/help-center", "Click FAQ row", "Answer expands; clicking again collapses"),
            ("HelpCenterPage lists accurate supported file formats (no DOCX)", "On /settings/help-center", "Expand file formats FAQ", "Lists PDF, images, TXT/MD/CSV"),
            ("MlInsightsPage Clear button clears local history list", "History has 2 items", "Click Clear", "History count drops to 0"),
            ("Dashboard Recent Activity displays max 8 sorted items", "Mock 15 records", "Inspect table row count", "Shows exactly 8 newest rows"),
        ],
    )

    # 10. API Integration (20)
    add(
        "API Integration", "src/services/*", "Critical", "Contract", "testing/web/tests/core_workflows.spec.ts",
        [
            ("authService.login sends JSON POST /blueprint/login.php", "Intercept request", "Submit login", "Method POST, body {email,password}"),
            ("authService.signup sends JSON POST /blueprint/signup.php", "Intercept request", "Submit signup", "Method POST with 7 fields"),
            ("authService.changePassword sends POST /blueprint/api/change_password.php", "Intercept", "Submit change pwd", "Includes user_id, current, new, confirm"),
            ("profileService.getProfile sends GET with user_id & User-Id header", "Intercept", "Load /profile", "Query user_id matches header User-Id"),
            ("profileService.updateProfile sends PUT with avatar_path preserved", "Intercept", "Save profile", "Method PUT with JSON body"),
            ("profileService.uploadProfileImage sends FormData multipart", "Intercept", "Upload avatar", "Content-Type multipart/form-data with boundary"),
            ("scanService.getScannedTexts sends GET /api/scan.php?user_id=", "Intercept", "Load /scan", "Returns scanned array"),
            ("scanService.uploadScannedText sends POST JSON {user_id,content}", "Intercept", "Save scan", "Returns success"),
            ("scanService.editScannedText sends PUT JSON {id,user_id,content}", "Intercept", "Edit scan", "Returns success"),
            ("uploadService.getSyllabi & uploadSyllabus hit /api/syllabus_upload.php", "Intercept", "Upload syllabus", "Multipart fields user_id, syllabus_text, file"),
            ("uploadService.getPastPapers & uploadPastPaper hit /api/past_papers.php", "Intercept", "Upload papers", "Multipart fields user_id, ocr_text, file"),
            ("blueprintService.generateBlueprint hits POST /api/generate_blueprint.php", "Intercept", "Open generator", "JSON {user_id} sent"),
            ("blueprintService.getBlueprints hits GET /api/blueprints.php", "Intercept", "Open /blueprints", "Filters by user_id client-side"),
            ("blueprintService.create/update/delete hit /api/blueprints.php", "Intercept", "Run CRUD", "Correct HTTP methods & ?id= param"),
            ("blueprintService.uploadGeneratedPdf sends 6 FormData fields", "Intercept", "Export PDF", "user_id, title, frequency, important, predicted, file"),
            ("savedService normalizes duplicated generated_pdfs path", "Mock ../uploads/generated_pdfs URL", "Load /saved", "Resolved URL has single /uploads/generated_pdfs/ segment"),
            ("savedService strips hardcoded LAN/localhost origins", "Mock http://10.91.214.6/blueprint/uploads/x.pdf", "Load /saved", "Rewritten to /blueprint/uploads/x.pdf"),
            ("forumService hits /api/forums.php and /api/replies.php", "Intercept", "Load/post/like", "Matches exact backend query params"),
            ("scheduleService hits /api/schedules.php (not 404 schedules.php)", "Intercept", "Open /splan/monday", "Calls /blueprint/api/schedules.php"),
            ("mlService hits predict/frequent/important PHP bridge endpoints", "Intercept", "Submit each mode", "Calls correct PHP bridge endpoint with query param"),
        ],
    )

    # 11. Data Consistency (14)
    add(
        "Data Consistency", "Cross-page state", "High", "Integration", "testing/web/tests/core_workflows.spec.ts",
        [
            ("Profile update reflects immediately in Top Navbar", "Edit username on /profile/edit", "Navigate to /dashboard", "Navbar shows updated username"),
            ("Profile update reflects immediately in Dashboard greeting", "Edit username", "Return to /dashboard", "Welcome back greeting uses new name"),
            ("Avatar upload updates avatar in Navbar, Dashboard, Profile", "Upload new avatar", "Check all 3 views", "Same resolved avatar URL displayed"),
            ("Dashboard KPI matches exact length of scans + syllabi", "Mock 3 scans + 2 syllabi", "Load /dashboard", "KPI shows 5"),
            ("Dashboard Forum KPI shows total and user-created counts", "Mock 4 total, 2 mine", "Load /dashboard", "Shows 4 and '2 created by you'"),
            ("SavedPage count matches Dashboard Saved Items KPI", "Mock 3 saved items", "Compare /dashboard & /saved", "Both display 3"),
            ("Study plan completion updates Dashboard weekly chart", "Complete Monday slot", "Return to /dashboard", "Monday bar percentage increases"),
            ("Edited scan text persists after page reload", "Edit scan in DataManagement", "Reload page", "New content displayed from backend"),
            ("Newly created forum post appears at top of /forum", "Create discussion", "Navigate to /forum", "New post visible in list"),
            ("Forum like toggle keeps consistent count across list & detail", "Like post #53", "Open /forum/53", "Liked state and count match"),
            ("Reply count increments after adding reply", "Add reply on /forum/53", "Return to /forum", "replies_count incremented by 1"),
            ("Theme toggle (light/dark) persists across reload", "Switch to dark mode", "Reload page", "Dark class remains on documentElement"),
            ("Theme choice survives logout and re-login", "Set dark mode, log out", "Inspect /login", "Dark theme preserved"),
            ("MlInsights local history capped at 20 entries", "Submit/seed 25 queries", "Inspect localStorage", "Stores max 20 most recent entries"),
        ],
    )

    # 12. File Uploads (16)
    add(
        "File Uploads", "/scan/upload, /analyze, /profile/edit, /blueprint/generate", "High", "Functional", "testing/web/tests/core_workflows.spec.ts",
        [
            ("Syllabus drag-and-drop zone highlights on dragover", "On /scan/upload", "Dispatch dragover event", "Border switches to active brand highlight"),
            ("Syllabus file input accepts PDF, images, and .txt", "On /scan/upload", "Inspect accept attribute", "Matches supported browser formats"),
            ("Syllabus .txt file extracts text immediately without Tesseract", "Select sample .txt", "Run extract", "Text populates review editor quickly"),
            ("Syllabus upload progress state displays during POST", "Slow upload mock", "Click upload", "Progress/loading indicator visible"),
            ("Past paper multi-file picker allows adding multiple files", "On /analyze", "Upload 2 files", "Both files appear in selected list"),
            ("Past paper duplicate file (same name+size) is deduplicated", "Select same file twice", "Inspect selected list", "Appears only once"),
            ("Past paper remove icon deletes individual selected file", "2 files selected", "Click Trash icon on file 1", "Count drops to 1 and Extract disables"),
            ("Past paper Clear All removes all queued files", "3 files selected", "Click Clear All", "Selected list emptied"),
            ("Past paper file size formatted in KB", "Select 2048-byte file", "Inspect file card", "Displays 2.0 KB"),
            ("Past paper upload calls uploadPastPaper for each file", "2 files queued", "Click Proceed Upload", "POST /api/past_papers.php called twice"),
            ("Avatar file input restricts to image types", "On /profile/edit", "Inspect file input accept", "image/* configured"),
            ("Avatar preview updates immediately after valid file pick", "Pick PNG", "Inspect preview img", "Object URL preview shown"),
            ("Generated PDF triggers browser download", "Blueprint generated", "Click Export & Save PDF", "Download event fires with .pdf filename"),
            ("Generated PDF also uploads to backend library", "Blueprint generated", "Click Export & Save PDF", "POST upload_generated_pdf.php invoked"),
            ("DataManagement opens original syllabus/paper file in new tab", "Mock file_path", "Click external link icon", "Anchor uses target=_blank rel=noreferrer"),
            ("Zero-byte text file handled gracefully on upload", "Select 0B .txt", "Attempt extraction/upload", "Shows validation warning, no crash"),
        ],
    )

    # 13. Error Handling (18)
    add(
        "Error Handling", "apiClient / ErrorBoundary / Pages", "High", "Resilience", "testing/web/tests/core_workflows.spec.ts",
        [
            ("HTTP 200 HTML DB connection refused triggers clear ApiError", "Mock 200 text/html 'target machine actively refused'", "Open /dashboard", "Shows Database connection failed message"),
            ("HTTP 200 HTML 'not allowed to connect' triggers DB error", "Mock 200 text/html MariaDB 1130", "Open /blueprint/generate", "Shows Database connection failed message"),
            ("HTTP 200 unexpected HTML error rejects with generic message", "Mock 200 text/html <b>Fatal error</b>", "Call profile API", "Rejects cleanly without dumping raw HTML"),
            ("HTTP 200 JSON {status:'error'} rejected by Axios interceptor", "Mock 200 {status:'error',message:'Oops'}", "Trigger call", "Rejected with message Oops"),
            ("Network disconnection shows XAMPP Apache/MySQL hint", "Abort request", "Load /dashboard", "Alert shows Unable to reach the backend server"),
            ("Request timeout shows timeout error message", "Simulate ECONNABORTED", "Submit login", "Shows Request timed out message"),
            ("HTTP 500 JSON error displays backend message cleanly", "Mock 500 {message:'Boom'}", "Trigger call", "Displays Boom"),
            ("HTTP 405 displays method not allowed message", "Mock 405", "Trigger call", "Shows normalized 405 error"),
            ("HTTP 404 on /blueprint/:id shows not found state", "Mock 404", "Visit /blueprint/99999", "Error/not-found UI displayed"),
            ("HTTP 404 on /forum/:id shows not found state", "Mock 404", "Visit /forum/99999", "Graceful error card displayed"),
            ("GenerateBlueprintPage displays error + Upload/Analyze buttons", "Mock {status:'error',message:'No syllabus'}", "Open /blueprint/generate", "Shows error and links to /scan & /analyze"),
            ("GenerateBlueprintPage Retry/Regenerate recovers after error", "Fail first, succeed second", "Click Regenerate", "Displays generated blueprint cleanly"),
            ("Dashboard Retry button re-triggers failed requests", "Fail first, succeed second", "Click Retry", "Error banner clears and data renders"),
            ("MlInsightsPage Retry button re-runs failed query", "Mock Django offline", "Click Retry", "Re-submits query to PHP bridge"),
            ("Toast error auto-dismisses and supports manual close", "Trigger error toast", "Click X button", "Toast removed cleanly"),
            ("Toast timer cleaned up on unmount (no leak)", "Trigger toast then unmount", "Inspect console warnings", "Zero React state-update-after-unmount warnings"),
            ("DataManagement partial failure uses Promise.allSettled", "Fail past_papers, succeed scans", "Visit /settings/data-management", "Scans still render alongside error alert"),
            ("Clipboard API rejection handled with warning toast", "Deny clipboard", "Click Copy on generator", "Shows Could not copy automatically."),
        ],
    )

    # 14. Browser Compatibility (14)
    add(
        "Browser Compatibility", "Chromium / Firefox / WebKit", "Medium", "Compatibility", "testing/web/tests/responsive_a11y_perf.spec.ts",
        [
            ("Desktop Chromium login & dashboard render cleanly", "Project: chromium", "Run smoke flow", "Layout and navigation pass"),
            ("Desktop Firefox login & dashboard render cleanly", "Project: firefox", "Run smoke flow", "Layout and navigation pass"),
            ("Desktop WebKit (Safari) login & dashboard render cleanly", "Project: webkit", "Run smoke flow", "Layout and navigation pass"),
            ("CSS backdrop blur/shadows degrade cleanly in WebKit", "Project: webkit", "Inspect Navbar & Cards", "Readable solid/translucent backgrounds"),
            ("Flex/Grid layouts align consistently across engines", "All 3 browsers", "Inspect KPI & workflow grids", "No horizontal overflow"),
            ("Custom scrollbar and pre wrapping work in Firefox", "Project: firefox", "Open /blueprint/generate", "Content wraps and scrolls cleanly"),
            ("File input accept dialog triggers in Chromium/Firefox/WebKit", "All 3 browsers", "Inspect input[type=file]", "Element interactive and enabled"),
            ("SVG Lucide icons render crisp in all browsers", "All 3 browsers", "Check icon bounding boxes", "No collapsed 0x0 icons"),
            ("Dark mode CSS variables/classes work in all browsers", "All 3 browsers", "Toggle dark mode", "Dark palette applies consistently"),
            ("Tabular numerals align KPI counters cleanly", "Chromium/Firefox/WebKit", "Inspect KPI card values", "Numbers render cleanly"),
            ("Sticky Navbar remains fixed during scroll", "All 3 browsers", "Scroll long dashboard", "Navbar stays pinned at top"),
            ("Date parsing handles MySQL space-separated timestamps", "WebKit/Safari strict Date.parse", "Load dashboard activity", "parseTimestamp replaces space with T"),
            ("ES module lazy imports load in modern engines", "All 3 browsers", "Navigate across 5 lazy routes", "Chunks resolve without syntax errors"),
            ("Dialog modal overlay covers viewport in all browsers", "All 3 browsers", "Open Logout confirm dialog", "Centered modal with backdrop visible"),
        ],
    )

    # 15. Responsive Design (16)
    add(
        "Responsive Design", "Mobile / Tablet / Desktop Viewports", "Medium", "Visual", "testing/web/tests/responsive_a11y_perf.spec.ts",
        [
            ("375x812 (iPhone) login page has no horizontal overflow", "375x812 viewport", "Open /login", "scrollWidth <= innerWidth"),
            ("375x812 signup page stacks cleanly with usable inputs", "375x812 viewport", "Open /signup", "No clipped inputs or buttons"),
            ("375x812 dashboard shows mobile bottom navigation bar", "375x812 viewport", "Open /dashboard", "Mobile bottom nav visible; desktop sidebar hidden"),
            ("375x812 mobile hamburger opens slide-out Sidebar drawer", "375x812 viewport", "Click menu button", "Drawer overlays screen with all nav links"),
            ("375x812 KPI cards stack vertically cleanly", "375x812 viewport", "Inspect KPI section", "Single column readable layout"),
            ("375x812 tables scroll horizontally inside container", "375x812 viewport", "Inspect Recent Activity table", "Page itself has zero horizontal overflow"),
            ("768x1024 (Tablet) login page centered nicely", "768x1024 viewport", "Open /login", "Balanced card width and margins"),
            ("768x1024 dashboard shows 2-column KPI grid", "768x1024 viewport", "Inspect KPI grid", "2 columns balanced"),
            ("768x1024 workflow cards wrap cleanly without clipping", "768x1024 viewport", "Inspect workflow section", "Clean spacing across rows"),
            ("1280x720 (Laptop) shows persistent desktop sidebar", "1280x720 viewport", "Open /dashboard", "Sidebar visible; mobile bottom nav hidden"),
            ("1280x720 dashboard charts render side by side", "1280x720 viewport", "Inspect analytics row", "2-column chart grid"),
            ("1440x900 (Desktop) KPI grid renders 4 columns", "1440x900 viewport", "Inspect KPI row", "All 4 KPI cards on one row"),
            ("1920x1080 (Full HD) content stays readable max-width", "1920x1080 viewport", "Open /blueprint/generate", "Centered container without extreme line lengths"),
            ("320x568 (Small phone) auth CTA remains fully clickable", "320x568 viewport", "Open /login", "Login button fully visible & tappable"),
            ("Mobile drawer closes automatically after route navigation", "375x812 viewport", "Open drawer -> tap Forum", "Navigates to /forum and closes drawer"),
            ("GenerateBlueprintPage header buttons wrap gracefully on mobile", "375x812 viewport", "Open /blueprint/generate", "Regenerate & Export PDF do not overflow"),
        ],
    )

    # 16. Accessibility (16)
    add(
        "Accessibility", "WCAG / ARIA / Keyboard", "Medium", "Accessibility", "testing/web/tests/responsive_a11y_perf.spec.ts",
        [
            ("MainLayout provides skip-to-content link", "Authenticated", "Inspect first focusable link", "Skip link jumps to main content"),
            ("Single h1 heading per page on Login, Signup, Dashboard", "Visit all 3 pages", "Count h1 elements", "Exactly 1 visible h1 per page"),
            ("All form inputs have associated label elements", "On /login and /signup", "Inspect label/input associations", "Every input has accessible name"),
            ("Password inputs declare proper type and autocomplete", "On /login and /signup", "Check attributes", "type=password and current-password/new-password"),
            ("Icon-only buttons expose aria-label", "Inspect Navbar & Analyze trash", "Check aria-label attributes", "All icon buttons labeled"),
            ("Error alerts use role='alert'", "Trigger login error & dashboard error", "Inspect DOM role", "role='alert' announced to screen readers"),
            ("RouteFallback loading skeleton uses role='status'", "Inspect Suspense fallback", "Check aria-label", "role='status' aria-label='Loading page'"),
            ("FAQ accordion buttons toggle aria-expanded", "On /settings/help-center", "Click question button", "aria-expanded flips false <-> true"),
            ("Sidebar mobile drawer exposes aria-label & Escape close", "375px viewport", "Open drawer", "Accessible label set; Escape closes"),
            ("Keyboard Tab traversal reaches all interactive controls on /login", "On /login", "Press Tab sequentially", "Reaches Email, Password, Forgot, Login, Sign Up"),
            ("Focus ring visible on keyboard-focused buttons/inputs", "Tab through /login", "Inspect computed outline/ring", "Clear visible focus styling"),
            ("Dialog modals trap focus / close on Escape", "Open Logout ConfirmDialog", "Press Escape", "Dialog closes cleanly"),
            ("Avatar images provide alt text fallback", "Profile loaded", "Inspect img alt", "Descriptive alt attribute present"),
            ("Dark mode maintains readable foreground/background contrast", "Toggle dark mode", "Inspect body/card text", "High contrast maintained"),
            ("DataManagement edit textarea has accessible label", "Open edit scan dialog", "Inspect textarea", "Label or aria-label present"),
            ("Charts expose descriptive text labels for screen readers", "On /dashboard", "Inspect chart markup", "Category labels and percentages in DOM"),
        ],
    )

    # 17. Security-Related Browser Behavior (14)
    add(
        "Security-Related Browser Behavior", "XSS / Storage / Links / Hygiene", "High", "Security", "testing/web/tests/responsive_a11y_perf.spec.ts",
        [
            ("Forum post title with HTML tags renders escaped (no XSS)", "Mock title '<img src=x onerror=alert(1)>'", "Open /forum", "Renders literal string; zero script execution"),
            ("Forum reply content with script tag renders escaped", "Mock reply with script tag", "Open /forum/53", "Escaped text only; no dialog triggered"),
            ("Blueprint viewer renders text inside <pre> safely", "Mock HTML string in predicted", "Open /blueprint/42", "Rendered as plain text"),
            ("External uploaded file links use rel='noreferrer'", "On /analyze & /saved", "Inspect target=_blank anchors", "rel contains noreferrer"),
            ("Zero dangerouslySetInnerHTML/innerHTML usage in src", "Static audit", "Scan web-app/src/**/*.{ts,tsx}", "0 matches"),
            ("Zero eval() or document.write() usage in src", "Static audit", "Scan web-app/src/**/*.{ts,tsx}", "0 matches"),
            ("Password is never stored in localStorage or sessionStorage", "Complete login", "Inspect web storage keys", "Only blueprint_user_id stored, never password"),
            ("Logout removes session key from localStorage", "Log out", "Inspect localStorage", "blueprint_user_id is null"),
            ("No sensitive secrets bundled in dist/ JS chunks", "Inspect .env & dist/", "Scan for DB passwords/private keys", "Only public non-secret VITE_* URLs"),
            ("API error messages sanitize raw HTML responses", "Mock HTML fatal error", "Trigger error", "Generic safe message shown, no stack trace"),
            ("ErrorBoundary hides raw JS stack trace from end users", "Trigger error", "Inspect fallback UI", "User-friendly recovery UI only"),
            ("Auth inputs do not log passwords to browser console", "Submit login", "Capture console messages", "Password value never logged"),
            ("Protected routes redirect before rendering private data", "Clear storage, visit /profile", "Capture DOM", "No profile data exposed while unauthenticated"),
            ("Cross-origin URLs pass through unchanged without open-redirect", "Inspect url.ts", "Check login redirect handling", "Uses relative pathname from router state"),
        ],
    )

    # 18. Performance-Related User Experience (14)
    add(
        "Performance-Related User Experience", "Bundle / Lazy Loading / Caching", "Medium", "Performance", "testing/web/tests/responsive_a11y_perf.spec.ts",
        [
            ("Initial JS bundle remains gzipped under 150 KB", "Inspect dist/index.html chunks", "Sum initial script gzip sizes", "Initial JS ~95.92 kB gzipped (<150 kB)"),
            ("All 24+ route pages load lazily via React.lazy", "Inspect AppRoutes.tsx", "Verify lazy imports", "Separate route chunks generated in dist/assets/"),
            ("Heavy libs (tesseract, pdfjs, jspdf) NOT loaded on /login", "Visit /login", "Inspect network requests", "Zero tesseract/pdfjs/jspdf downloads on login"),
            ("CSS bundle stays compact (<20 KB gzipped)", "Inspect dist/assets/*.css", "Measure gzip size", "index CSS ~8.61 kB gzipped"),
            ("Login page DOMContentLoaded under 2000ms on local server", "Fresh browser", "Measure navigation timing", "DCL < 2000ms"),
            ("Dashboard displays skeleton loaders while fetching data", "Slow API mock (800ms)", "Visit /dashboard", "Skeleton placeholders render immediately"),
            ("BlueprintsPage displays loading skeleton during large fetch", "Slow blueprints mock", "Visit /blueprints", "Skeleton shown, no frozen blank screen"),
            ("Forum search uses debounce to prevent UI lag", "Type rapidly", "Check filtered update cadence", "Debounced via useDebounce"),
            ("HomePage avoids duplicate profile fetch when hydrated", "Profile already loaded in AuthContext", "Navigate to /dashboard", "Skips redundant GET /api/profile.php"),
            ("ProfilePage skips redundant API call when profile cached", "Profile loaded", "Open /profile without Refresh", "Uses cached context profile"),
            ("Vendor chunks separated for long-term browser caching", "Inspect vite.config.ts", "Check manualChunks", "vendor-react, vendor-http, vendor-icons split"),
            ("No memory leak from Toast timers across rapid toasts", "Trigger 5 toasts quickly", "Wait and unmount", "All timers cleared cleanly"),
            ("GenerateBlueprintPage prevents duplicate StrictMode POST", "React StrictMode enabled", "Mount /blueprint/generate", "Only 1 POST /api/generate_blueprint.php fired"),
            ("No layout shift on dashboard KPI cards after load", "Observe loading->loaded transition", "Compare card heights", "Consistent card dimensions"),
        ],
    )

    return specs


def main() -> None:
    specs = build_raw_specs()
    assert len(specs) == 300, f"Expected exactly 300 web test cases, got {len(specs)}"

    cases = [make_case(i + 1, *spec) for i, spec in enumerate(specs)]
    assert len({c["id"] for c in cases}) == 300, "Duplicate web IDs!"
    assert len({c["title"] for c in cases}) == 300, "Duplicate web titles!"

    json_path = OUT_DIR / "test_cases_web_300.json"
    csv_path = OUT_DIR / "test_cases_web_300.csv"

    with json_path.open("w", encoding="utf-8") as f:
        json.dump(
            {
                "suite": "Blueprint React Web Application Test Suite",
                "application": "web-app (React 18 + Vite 5 + TypeScript)",
                "total_cases": len(cases),
                "cases": cases,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )

    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(cases[0].keys()))
        writer.writeheader()
        writer.writerows(cases)

    counts: dict[str, int] = {}
    for c in cases:
        counts[c["category"]] = counts.get(c["category"], 0) + 1
    print(f"Generated {len(cases)} unique web test cases -> {json_path.name}, {csv_path.name}")
    for cat, cnt in counts.items():
        print(f"  - {cat}: {cnt}")


if __name__ == "__main__":
    main()
