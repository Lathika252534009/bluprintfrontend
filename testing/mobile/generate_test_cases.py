#!/usr/bin/env python3
"""
Deterministic generator for the Blueprint Android Mobile Test Suite.
Produces EXACTLY 300 unique test cases (MOB-001 through MOB-300) grounded in
the actual Blueprint Android application (com.example.blueprint).

Outputs:
  - testing/mobile/test_cases_mobile_300.json
  - testing/mobile/test_cases_mobile_300.csv

Zero modifications to app/, web-app/, or PHP backend files.
"""

import csv
import json
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def make_case(
    idx: int,
    category: str,
    module: str,
    title: str,
    priority: str,
    test_type: str,
    preconditions: str,
    steps: str,
    expected: str,
    automation_framework: str,
    script_ref: str,
    status: str = "Automated - Ready",
    defect_ref: str = "",
) -> dict:
    return {
        "id": f"MOB-{idx:03d}",
        "category": category,
        "module": module,
        "title": title,
        "priority": priority,
        "test_type": test_type,
        "platform": "Android (minSdk 24 / targetSdk 35)",
        "app_package": "com.example.blueprint",
        "preconditions": preconditions,
        "steps": steps,
        "expected_result": expected,
        "automation_framework": automation_framework,
        "script_ref": script_ref,
        "execution_status": status,
        "defect_ref": defect_ref,
    }


def build_raw_specs() -> list[tuple]:
    """Return exactly 300 unique mobile test case tuples."""
    specs: list[tuple] = []

    def add(cat, mod, prio, ttype, fw, ref, status, defect, rows):
        for title, pre, steps, exp in rows:
            specs.append((cat, mod, title, prio, ttype, pre, steps, exp, fw, ref, status, defect))

    # 1. Application installation and launch (14)
    add(
        "Application Installation and Launch", "Installer / MainActivity", "Critical", "Smoke",
        "Appium + ADB", "testing/mobile/appium/test_auth_session.py", "Automated - Ready", "",
        [
            ("Clean APK install via ADB on Android 14 emulator", "No prior build installed", "Run adb install app-debug.apk", "Install returns Success and com.example.blueprint appears in launcher"),
            ("Fresh launch displays MainActivity splash screen", "App freshly installed", "Tap Blueprint launcher icon", "MainActivity renders activity_main with brand splash"),
            ("Splash transitions to WelcomeActivity after ~1500ms", "App launched cold", "Wait 2000ms after MainActivity start", "WelcomeActivity becomes foreground and MainActivity finishes"),
            ("Cold launch finishes within 3 seconds on mid-tier emulator", "App force-stopped", "Measure launch with am start -W com.example.blueprint/.MainActivity", "TotalTime is under 3000ms with zero ANR"),
            ("Warm launch resumes foreground activity without splash replay", "App backgrounded on LoginActivity", "Press Home then reopen from Recents", "LoginActivity resumes directly without restarting splash"),
            ("Reinstall over existing APK preserves SharedPreferences", "User logged in on v1.0", "Run adb install -r app-debug.apk", "user_session SharedPreferences remain intact"),
            ("Uninstall removes app package and private app data", "App installed", "Run adb uninstall com.example.blueprint", "Package removed and app data directory deleted"),
            ("Launcher icon and round icon render correctly in drawer", "App installed", "Inspect app drawer adaptive icon", "ic_launcher and ic_launcher_round display without clipping"),
            ("Launcher label matches string resource Blueprint", "App installed", "Inspect launcher icon label", "App name matches @string/app_name"),
            ("Install rejected cleanly on SDK below minSdk 24", "API 23 image available", "Attempt adb install app-debug.apk", "Installer rejects with INSTALL_FAILED_OLDER_SDK"),
            ("MainActivity is the sole LAUNCHER exported activity", "Manifest present", "Inspect AndroidManifest.xml intent filters", "Only MainActivity declares MAIN/LAUNCHER intent filter"),
            ("ML Kit OCR dependency metadata declared in manifest", "Manifest present", "Verify com.google.mlkit.vision.DEPENDENCIES", "Value equals ocr for Vision model download"),
            ("FileProvider authority matches applicationId.fileprovider", "Manifest present", "Inspect provider element in manifest", "exported=false and grantUriPermissions=true"),
            ("RetrofitClient initialized in MainActivity.onCreate", "Cold launch", "Launch MainActivity and inspect RetrofitClient state", "RetrofitClient.init(this) executes before first API call"),
        ],
    )

    # 2. Registration and authentication (20)
    add(
        "Registration and Authentication", "SignupActivity / Auth", "High", "Functional",
        "Appium / Espresso", "testing/mobile/appium/test_auth_session.py", "Automated - Ready", "",
        [
            ("Successful student signup with all valid fields", "Unique email not in DB", "Fill username, email, strong password, 10-digit phone, institution, dept, year; tap signup_button", "POST signup.php returns 201 and user proceeds to workspace"),
            ("Signup rejects empty username", "On SignupActivity", "Leave username_edittext blank and tap signup_button", "Error set: Username is required"),
            ("Signup rejects empty email", "On SignupActivity", "Leave email_edittext blank and tap signup_button", "Error set: Valid email address is required"),
            ("Signup rejects malformed email without @", "On SignupActivity", "Enter student.example.com in email_edittext", "Validation blocks submit with email error"),
            ("Signup rejects malformed email without domain", "On SignupActivity", "Enter student@ in email_edittext", "Validation blocks submit with email error"),
            ("Signup rejects password shorter than 8 characters", "On SignupActivity", "Enter Ab1!xyz (7 chars)", "Error: Password must be at least 8 characters"),
            ("Signup rejects password without uppercase letter", "On SignupActivity", "Enter abcd123!@", "Error: Password must contain at least 1 uppercase letter"),
            ("Signup rejects password without numeric digit", "On SignupActivity", "Enter Abcdefg!@", "Error: Password must contain at least 1 number"),
            ("Signup rejects password without special character", "On SignupActivity", "Enter Abcdefg12", "Error: Password must contain at least 1 special character"),
            ("Signup rejects phone shorter than 10 digits", "On SignupActivity", "Enter 987654321", "Error: Valid 10-digit phone number is required"),
            ("Signup rejects phone containing alphabetic characters", "On SignupActivity", "Enter 98765abcde", "Validation rejects non-10-digit phone"),
            ("Signup rejects phone longer than 10 digits", "On SignupActivity", "Enter 98765432101", "Validation rejects phone exceeding 10 digits"),
            ("Signup rejects empty institution field", "On SignupActivity", "Leave institution_edittext empty", "Error: Institution is required"),
            ("Signup rejects empty class or department field", "On SignupActivity", "Leave class_department_edittext empty", "Error: Class or Department is required"),
            ("Signup rejects empty academic year field", "On SignupActivity", "Leave academic_year_edittext empty", "Error: Academic year is required"),
            ("Signup handles duplicate email HTTP 409 response", "Email already registered", "Submit signup with existing email", "Toast shows Email already registered and stays on screen"),
            ("Signup trims leading and trailing spaces in inputs", "On SignupActivity", "Enter spaces around valid email and username", "Trimmed values pass validation and persist cleanly"),
            ("Signup password field masks input characters", "On SignupActivity", "Type password in password_edittext", "Characters appear masked by password transformation"),
            ("Signup login prompt navigates to LoginActivity", "On SignupActivity", "Tap login_prompt TextView", "LoginActivity opens and SignupActivity finishes"),
            ("Signup validation toast matches Android message on failure", "On SignupActivity", "Tap signup_button with empty fields", "Toast displays please fill all required field"),
        ],
    )

    # 3. Login and logout (18)
    add(
        "Login and Logout", "LoginActivity / SettingsActivity", "Critical", "Functional",
        "Appium / Espresso", "testing/mobile/appium/test_auth_session.py", "Automated - Ready", "DEF-MOB-001",
        [
            ("Valid student login stores user_id and opens BlueprintActivity", "Active hashed account exists", "Enter valid email/password and tap login_button", "POST login.php returns success, user_id saved in user_session, BlueprintActivity launches"),
            ("Login rejects empty email field", "On LoginActivity", "Leave email_edittext blank and tap login_button", "Error set on email_edittext and toast shown"),
            ("Login rejects invalid email format", "On LoginActivity", "Enter invalid-email and tap login_button", "Error set: Valid email address is required"),
            ("Login rejects empty password field", "On LoginActivity", "Enter valid email, blank password", "Error set: Password is required"),
            ("Login handles incorrect password gracefully", "Existing account", "Enter wrong password and tap login_button", "API returns error Incorrect password; stays on LoginActivity"),
            ("Login handles unregistered email gracefully", "Non-existent email", "Enter unknown@example.com and password", "API returns Email not found; user stays on LoginActivity"),
            ("Login handles legacy plaintext DB password failure cleanly", "Seed user id=2 plaintext pwd", "Attempt login with vmlathika@gmail.com / 12345678", "Server password_verify rejects login; error displayed without crash"),
            ("Login button remains enabled for retry after error", "Previous failed login", "Correct password and tap login_button again", "Second login attempt succeeds"),
            ("Login password field masks typed characters", "On LoginActivity", "Type secret password", "Text is masked and not readable in UI hierarchy text"),
            ("Login forgot password link opens ForgotPasswordActivity", "On LoginActivity", "Tap forgot_password link", "ForgotPasswordActivity opens"),
            ("Login signup prompt opens SignupActivity and finishes Login", "On LoginActivity", "Tap signup_prompt link", "SignupActivity opens and Back does not return to Login"),
            ("Login trims whitespace around email address", "Valid account", "Enter '  user@domain.com  ' with valid password", "Login succeeds without format error"),
            ("Login ignores rapid double-tap on login button", "Valid credentials", "Double-tap login_button rapidly", "No crash or duplicate BlueprintActivity stack"),
            ("Settings logout button clears task stack and opens LoginActivity", "Logged in on SettingsActivity", "Tap logout_button_settings", "LoginActivity opens with NEW_TASK | CLEAR_TASK"),
            ("Settings logout clears SharedPreferences user_id (Known Defect Check)", "Logged in on SettingsActivity", "Tap logout_button_settings and inspect user_session prefs", "Expected user_id cleared; DEF-MOB-001 documents it is NOT currently cleared"),
            ("Back press after logout does not reopen protected dashboard", "Just tapped logout", "Press system Back on LoginActivity", "App exits instead of returning to SettingsActivity"),
            ("ChangePasswordActivity rejects wrong current password (401)", "Logged in", "Submit wrong current password", "Shows Current password is incorrect without app crash"),
            ("ChangePasswordActivity updates password with valid input", "Logged in with test account", "Submit valid current, new, confirm password", "POST api/change_password.php returns 200 and success toast"),
        ],
    )

    # 4. Session management (14)
    add(
        "Session Management", "RetrofitClient / SharedPreferences", "High", "Integration",
        "Appium / Static", "testing/mobile/appium/test_auth_session.py", "Automated - Ready", "DEF-MOB-002",
        [
            ("RetrofitClient attaches User-Id header when session user_id > 0", "user_session.user_id = 10", "Trigger any protected Retrofit call", "OkHttp interceptor adds User-Id: 10 header"),
            ("RetrofitClient omits User-Id header when user_id == 0", "No user logged in", "Trigger API call before login", "No User-Id header added to outgoing request"),
            ("Session user_id persists across app process kill and relaunch", "Logged in", "Force-stop app and relaunch", "SharedPreferences user_session retains user_id"),
            ("MainActivity splash skips Welcome when session exists (Gap Check)", "user_id stored", "Relaunch MainActivity", "DEF-MOB-002: MainActivity always opens WelcomeActivity without checking user_session"),
            ("Protected endpoints reject missing User-Id header with HTTP 401", "Header omitted", "Call GET api/saved.php or GET api/schedules.php", "Server responds HTTP 401 Auth Error"),
            ("Local profile stats keys scoped per user session", "Logged in as user 10", "Open ProfileActivity", "blueprint_count, scan_count, days_active loaded from prefs"),
            ("Switching accounts updates stored user_id cleanly", "Log out user A, log in user B", "Inspect user_session user_id", "Value equals user B ID"),
            ("Corrupted SharedPreferences numeric value handled safely", "Invalid pref state", "Read user_id with default 0", "App defaults to unauthenticated without ClassCastException"),
            ("Session timeout or invalid user_id returns 404 on profile load", "user_id = 999999", "Open ProfileActivity", "GET api/profile.php returns 404 handled cleanly"),
            ("Concurrent requests share same RetrofitClient OkHttp interceptor", "Logged in", "Open screen triggering parallel API calls", "All requests include identical User-Id header"),
            ("Forum POST endpoints receive User-Id header from interceptor", "Logged in", "Submit new discussion or reply", "Request authenticates with stored User-Id"),
            ("SavedActivity sends explicit User-Id header on GET saved.php", "Logged in", "Open SavedActivity", "List returns only authenticated user's saved items"),
            ("Clearing app data resets session to logged-out state", "Logged in", "Run pm clear com.example.blueprint", "All prefs cleared and WelcomeActivity launches"),
            ("No JWT/refresh token leakage in Logcat logs", "Logged in", "Inspect logcat during login and navigation", "Passwords and sensitive payloads not logged in plain text"),
        ],
    )

    # 5. User profiles (16)
    add(
        "User Profiles", "ProfileActivity / EditProfileActivity", "High", "Functional",
        "Appium / Espresso", "testing/mobile/appium/test_navigation_profile.py", "Automated - Ready", "DEF-MOB-003",
        [
            ("ProfileActivity loads username and email from GET api/profile.php", "Logged in", "Open ProfileActivity", "user_name and user_email display MySQL values"),
            ("ProfileActivity initializes stat counters to 0 before load", "First render", "Open ProfileActivity", "blueprint_count, scan_count, days_active default to 0"),
            ("ProfileActivity displays avatar image via Glide from backend path", "User has avatar_path", "Open ProfileActivity", "ImageView renders uploaded profile picture"),
            ("ProfileActivity avatar long-click triggers manual profile refresh", "On ProfileActivity", "Long-press avatar ImageView", "Toast Refreshing profile... appears and API re-fetched"),
            ("ProfileActivity edit_profile_row opens EditProfileActivity", "On ProfileActivity", "Tap edit_profile_row", "EditProfileActivity opens with existing user details"),
            ("ProfileActivity subscription_card opens SubscriptionActivity", "On ProfileActivity", "Tap subscription_card", "SubscriptionActivity launches"),
            ("ProfileActivity subscription_option opens SubscriptionActivity", "On ProfileActivity", "Tap subscription_option TextView", "SubscriptionActivity launches"),
            ("EditProfileActivity pre-fills existing profile fields", "Profile exists", "Open EditProfileActivity", "Username, email, phone, institution, dept, year, bio populated"),
            ("EditProfileActivity saves updated bio via PUT api/profile.php", "On EditProfileActivity", "Modify bio and tap Save", "PUT succeeds and ProfileActivity reflects updated bio"),
            ("EditProfileActivity preserves avatar_path when image unchanged", "Existing avatar_path set", "Update bio only and save", "Backend does not wipe avatar_path to NULL"),
            ("EditProfileActivity uploads new avatar via upload_profile_image.php", "Image selected from gallery", "Choose image and save profile", "Multipart POST succeeds and avatar_path updated"),
            ("EditProfileActivity rejects invalid email format on edit", "On EditProfileActivity", "Clear or corrupt email and save", "Validation blocks invalid update"),
            ("EditProfileActivity handles missing bio/phone nulls cleanly", "Backend returns null fields", "Open EditProfileActivity", "No NullPointerException; fields show empty strings"),
            ("ProfileActivity BASE_URL consistency check (Known Defect)", "Inspect ProfileActivity.java", "Compare BASE_URL with RetrofitClient.java", "DEF-MOB-003: ProfileActivity duplicates hardcoded LAN IP constant"),
            ("ProfileActivity handles deleted/missing avatar URL gracefully", "404 image URL", "Open ProfileActivity", "Fallback avatar placeholder displayed without crash"),
            ("EditProfileActivity back navigation returns to ProfileActivity", "On EditProfileActivity", "Tap back button without saving", "No unintended PUT request and ProfileActivity visible"),
        ],
    )

    # 6. User roles and permissions (12)
    add(
        "User Roles and Permissions", "AuthZ / AndroidManifest", "High", "Security",
        "Static / API / Appium", "testing/mobile/verify_mobile_static.py", "Automated - Ready", "DEF-MOB-004",
        [
            ("Single student role model verified across app and backend", "Inspect users schema & code", "Check role checks in app and PHP", "No admin/moderator role exists; student-only app"),
            ("EditProfileActivity exported=true exposure check", "Inspect AndroidManifest.xml", "Check exported attribute on EditProfileActivity", "DEF-MOB-004: EditProfileActivity exported=true without permission"),
            ("Unauthenticated launch of exported EditProfileActivity via ADB", "No user logged in", "Run am start com.example.blueprint/.EditProfileActivity", "Activity should guard missing session without crash"),
            ("User A cannot delete User B saved item via api/saved.php", "Two test users", "Send DELETE api/saved.php with User A header and User B id", "Backend responds 404 (scoped by user_id)"),
            ("User A blueprints isolation check (Known Backend IDOR)", "Two test users", "Call DELETE api/blueprints.php?id=<userB_id> as User A", "Documents backend IDOR: PUT/DELETE lack user_id check"),
            ("User A cannot edit User B scanned text via PUT api/scan.php", "Two test users", "Send PUT with User A id and User B scan id", "Backend returns 404 not owned by user"),
            ("No sensitive admin debug activities exported in manifest", "Inspect manifest", "Enumerate all exported=true activities", "Only MainActivity (intended) and EditProfileActivity (flagged)"),
            ("Billing premium flag stored locally cannot bypass backend APIs", "Inspect app_prefs.is_premium", "Toggle is_premium preference", "Core backend APIs remain student-scoped"),
            ("SubscriptionActivity billing initializes Google Play client safely", "Emulator without Play billing", "Open SubscriptionActivity", "Graceful handling when Billing service unavailable"),
            ("SubscriptionActivity payment back button returns safely", "On payment_methods_layout", "Tap btnPaymentBack", "Recreates SubscriptionActivity without crash"),
            ("SubscriptionActivity skip button navigates to home cleanly", "On SubscriptionActivity", "Tap btnSkipForNow", "Navigates back to BlueprintActivity"),
            ("No hardcoded admin credentials or API keys in Java source", "Source audit", "Scan app/src/main/java for secret tokens", "Zero hardcoded third-party secret keys found"),
        ],
    )

    # 7. Main navigation (16)
    add(
        "Main Navigation", "BlueprintActivity / BottomNav", "High", "Functional",
        "Appium / Espresso", "testing/mobile/appium/test_navigation_profile.py", "Automated - Ready", "",
        [
            ("BlueprintActivity renders all 3 primary workflow cards", "Logged in", "Inspect BlueprintActivity", "syllabus_scanner_button, analyze_past_papers_button, generate_blueprint_button visible"),
            ("Settings gear icon navigates to SettingsActivity", "On BlueprintActivity", "Tap settings_icon", "SettingsActivity opens"),
            ("Syllabus Scanner button navigates to ScanActivity", "On BlueprintActivity", "Tap syllabus_scanner_button", "ScanActivity opens"),
            ("Analyze Past Papers button navigates to AnalyzePastPapersActivity", "On BlueprintActivity", "Tap analyze_past_papers_button", "AnalyzePastPapersActivity opens"),
            ("Generate Blueprint button navigates to GenerateBlueprintActivity", "On BlueprintActivity", "Tap generate_blueprint_button", "GenerateBlueprintActivity opens"),
            ("Bottom nav Blueprint tab stays on BlueprintActivity", "On BlueprintActivity", "Tap nav_blueprint", "Returns true without relaunch flicker"),
            ("Bottom nav Forum tab opens ForumActivity", "On BlueprintActivity", "Tap nav_forum", "ForumActivity opens with zero transition flicker"),
            ("Bottom nav Saved tab opens SavedActivity", "On BlueprintActivity", "Tap nav_saved", "SavedActivity opens"),
            ("Bottom nav S.Plan tab opens SplanActivity", "On BlueprintActivity", "Tap nav_splan", "SplanActivity opens"),
            ("Bottom nav Profile tab opens ProfileActivity", "On BlueprintActivity", "Tap nav_profile", "ProfileActivity opens"),
            ("Settings Change Password row opens ChangePasswordActivity", "On SettingsActivity", "Tap change_password_button", "ChangePasswordActivity opens"),
            ("Settings Data Management row opens DataManagementActivity", "On SettingsActivity", "Tap data_management_button", "DataManagementActivity opens"),
            ("Settings Privacy Policy row opens PrivacyPolicyActivity", "On SettingsActivity", "Tap privacy_policy_button", "PrivacyPolicyActivity opens"),
            ("Settings Help Center row opens HelpCenterActivity", "On SettingsActivity", "Tap help_center_button", "HelpCenterActivity opens"),
            ("Settings About Us row opens AboutActivity", "On SettingsActivity", "Tap about_us_button", "AboutActivity opens"),
            ("Settings back button finishes activity cleanly", "On SettingsActivity", "Tap back_button", "Returns to previous screen"),
        ],
    )

    # 8. Core application features (24)
    add(
        "Core Application Features", "Scanner / Blueprint / Forum / SPlan / Saved", "Critical", "Functional",
        "Appium / Espresso", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "DEF-MOB-005",
        [
            ("ScanActivity opens CameraActivity on camera scan action", "On ScanActivity", "Tap camera scan option", "CameraActivity opens"),
            ("ScanActivity opens UploadActivity on upload option", "On ScanActivity", "Tap upload syllabus option", "UploadActivity opens"),
            ("CameraActivity captures frame and runs ML Kit OCR", "Camera permission granted", "Tap capture_button on text page", "TextRecognizer extracts Latin text and opens dialog"),
            ("CameraActivity recognized text dialog allows editing before save", "OCR completed", "Edit text in dialog_recognized_text and save", "POST api/scan.php persists edited content"),
            ("UploadActivity extracts text from selected PDF syllabus", "PDF syllabus selected", "Pick PDF and run extraction", "Text extracted and previewed"),
            ("UploadActivity uploads syllabus file and text to backend", "Valid syllabus text", "Tap upload button", "POST api/syllabus_upload.php returns 201"),
            ("AnalyzePastPapersActivity requires minimum 2 papers", "1 paper selected", "Tap analyze button", "User notified at least 2 past papers required"),
            ("AnalyzePastPapersActivity accepts 2+ past papers and uploads", "2+ valid papers selected", "Extract and confirm upload", "POST api/past_papers.php succeeds for selected files"),
            ("GenerateBlueprintActivity loads frequency, important, predicted tabs", "Syllabus and paper uploaded", "Open GenerateBlueprintActivity", "POST api/generate_blueprint.php populates 3 tabs"),
            ("GenerateBlueprintActivity tab switch toggles visible content", "Blueprint generated", "Tap frequency_tab, important_tab, predicted_tab", "Corresponding content container visible exclusively"),
            ("GenerateBlueprintActivity toolbar back finishes activity", "On GenerateBlueprintActivity", "Tap toolbar navigation icon", "Returns cleanly to BlueprintActivity"),
            ("BlueprintsActivity lists saved blueprints from backend", "Blueprints exist", "Open BlueprintsActivity", "RecyclerView displays blueprint items"),
            ("BlueprintViewerActivity displays full blueprint details", "Select blueprint item", "Tap blueprint row", "BlueprintViewerActivity renders frequency, important, predicted"),
            ("ForumActivity lists discussions with author, likes, replies, views", "Forum posts exist", "Open ForumActivity", "RecyclerView binds forum rows correctly"),
            ("ForumActivity like button toggles forum post like count", "Logged in", "Tap like icon on a forum post", "POST api/forums.php?id= updates liked state and count"),
            ("NewDiscussionActivity creates new forum post", "Logged in", "Enter title and content; submit", "POST api/forums.php returns 201 and appears in list"),
            ("DiscussionDetailActivity shows post details and replies", "Existing post", "Tap forum post row", "DiscussionDetailActivity loads full body and replies"),
            ("NewReplyActivity posts reply to discussion", "On DiscussionDetailActivity", "Tap reply, enter text, submit", "POST api/replies.php?forum_id= adds reply"),
            ("SplanActivity navigates to MondayScheduleActivity", "On SplanActivity", "Tap Monday card", "MondayScheduleActivity opens"),
            ("SplanActivity navigates to Tuesday through Sunday schedules", "On SplanActivity", "Tap each weekday card", "Correct day schedule Activity opens for all 7 days"),
            ("SplanActivity navigates to HourlyPlanActivity", "On SplanActivity", "Tap Hourly Plan option", "HourlyPlanActivity opens with time slots"),
            ("SavedActivity loads saved items from GET api/saved.php", "Saved items exist", "Open SavedActivity", "RecyclerView lists blueprints, papers, and PDFs"),
            ("SavedItem timestamp mapping check (Known Defect)", "Inspect SavedItem.java vs saved.php", "Compare JSON key saved_at vs created_at", "DEF-MOB-005: SavedItem expects created_at while PHP returns saved_at"),
            ("DataManagementActivity lists and edits user OCR scanned texts", "Scans exist", "Open DataManagementActivity, edit scan, save", "PUT api/scan.php persists updated content"),
        ],
    )

    # 9. Forms and input validation (18)
    add(
        "Forms and Input Validation", "Auth / Forum / Profile / Scanner", "High", "Negative",
        "Appium / Espresso", "testing/mobile/appium/test_auth_session.py", "Automated - Ready", "",
        [
            ("ForgotPasswordActivity validates empty email input", "On ForgotPasswordActivity", "Tap continue with blank email", "Inline error shown and navigation blocked"),
            ("ForgotPasswordActivity validates invalid email syntax", "On ForgotPasswordActivity", "Enter abc@def without TLD", "Email format error shown"),
            ("ResetPasswordActivity validates password minimum length", "On ResetPasswordActivity", "Enter short password", "Length validation error shown"),
            ("ResetPasswordActivity validates uppercase, digit, special char", "On ResetPasswordActivity", "Enter lowercase only password", "Complexity validation error shown"),
            ("ResetPasswordActivity validates password confirmation mismatch", "On ResetPasswordActivity", "Enter differing passwords", "Mismatch error displayed"),
            ("ChangePasswordActivity rejects empty current password", "On ChangePasswordActivity", "Submit blank current password", "Validation blocks API call"),
            ("ChangePasswordActivity rejects short new password (<6/8 chars)", "On ChangePasswordActivity", "Enter 12345 as new password", "Validation error shown"),
            ("NewDiscussionActivity rejects empty title", "On NewDiscussionActivity", "Leave title blank and submit", "Validation error prevents POST"),
            ("NewDiscussionActivity rejects empty content", "On NewDiscussionActivity", "Leave content blank and submit", "Validation error prevents POST"),
            ("NewReplyActivity rejects whitespace-only reply", "On NewReplyActivity", "Enter spaces only and submit", "Validation error prevents empty reply"),
            ("Signup handles special Unicode characters in username", "On SignupActivity", "Enter accented/Tamil characters in username", "No crash; UTF-8 handled safely"),
            ("Signup handles very long institution name (200 chars)", "On SignupActivity", "Paste 200-char string", "Layout wraps/scrolls without crash"),
            ("Login handles SQL injection string in email field safely", "On LoginActivity", "Enter ' OR 1=1 --", "Email validator rejects input client-side"),
            ("Forum title handles XSS-like HTML tags as literal text", "Create post", "Enter <script>alert(1)</script> in title", "Rendered as plain TextView text, never executed"),
            ("DataManagement scan editor rejects empty content save", "Editing scan", "Clear text completely and tap save", "Error shown or save blocked"),
            ("EditProfileActivity handles 10-digit numeric phone keyboard", "On EditProfileActivity", "Focus phone input", "Numeric/phone soft keyboard opens"),
            ("Keyboard Done/Next IME actions move focus across Signup fields", "On SignupActivity", "Tap Next through all 7 fields", "Focus progresses top-to-bottom smoothly"),
            ("Soft keyboard does not obscure active Submit button on scroll", "Small viewport", "Focus bottom field inside ScrollView", "ScrollView scrolls submit button into view"),
        ],
    )

    # 10. API integration (18)
    add(
        "API Integration", "ApiService / ScheduleApiService / PHP", "Critical", "Contract",
        "Static / API / Appium", "testing/mobile/verify_mobile_static.py", "Automated - Ready", "DEF-MOB-006",
        [
            ("POST login.php contract matches LoginRequest JSON fields", "Inspect ApiService & login.php", "Compare email/password fields", "Fields match login.php contract"),
            ("POST signup.php contract matches SignupRequest JSON fields", "Inspect ApiService & signup.php", "Compare 7 fields", "All 7 fields match signup.php contract"),
            ("POST api/change_password.php matches ChangePasswordRequest", "Inspect ApiService", "Verify JSON field names", "user_id, current_password, new_password, confirm_password match"),
            ("GET api/profile.php sends user_id query parameter", "Inspect ApiService", "Verify @GET path and @Query", "Path api/profile.php and query user_id match"),
            ("PUT api/profile.php sends user_id query and JSON body", "Inspect ApiService", "Verify @PUT path and body", "Path and UpdateProfileRequest match"),
            ("POST api/upload_profile_image.php uses multipart parts", "Inspect ApiService", "Verify user_id and file parts", "Matches upload_profile_image.php contract"),
            ("GET/POST/PUT api/scan.php paths and payloads match backend", "Inspect ApiService", "Verify scan methods", "All 3 methods match api/scan.php"),
            ("POST api/syllabus_upload.php multipart fields match backend", "Inspect ApiService", "Verify user_id, syllabus_text, file", "Matches api/syllabus_upload.php"),
            ("POST api/past_papers.php multipart fields match backend", "Inspect ApiService", "Verify user_id, ocr_text, file", "Matches api/past_papers.php"),
            ("POST api/generate_blueprint.php sends user_id JSON", "Inspect ApiService", "Verify GenerateBlueprintRequest", "Matches api/generate_blueprint.php"),
            ("GET/POST/DELETE api/blueprints.php paths match backend", "Inspect ApiService", "Verify blueprint CRUD paths", "Paths match api/blueprints.php"),
            ("POST api/upload_generated_pdf.php multipart fields match", "Inspect ApiService", "Verify 6 multipart fields", "Matches api/upload_generated_pdf.php"),
            ("GET api/saved.php path and User-Id header match", "Inspect ApiService", "Verify @GET and @Header", "Matches api/saved.php"),
            ("GET/POST api/forums.php and POST api/replies.php match", "Inspect ApiService", "Verify forum and reply endpoints", "Paths and query params match"),
            ("ScheduleApiService path mismatch check (Known Defect)", "Inspect ScheduleApiService.java", "Check schedules.php vs api/schedules.php", "DEF-MOB-006: Calls schedules.php instead of api/schedules.php (404)"),
            ("ApiService schedule endpoint mismatch check (Known Defect)", "Inspect ApiService.java", "Check api/schedule.php & update_schedule_status.php", "DEF-MOB-006: Neither endpoint exists on PHP backend"),
            ("Retrofit lenient Gson parser prevents crash on HTML error", "Inspect RetrofitClient.java", "Check GsonBuilder().setLenient()", "Lenient mode configured, though hides malformed JSON bugs"),
            ("SavedFileAdapter hardcoded stale LAN IP check (Known Defect)", "Inspect SavedFileAdapter.java", "Check URL rewrite strings", "DEF-MOB-003: Hardcoded LAN IPs fail on different Wi-Fi networks"),
        ],
    )

    # 11. Notifications (10)
    add(
        "Notifications", "Toasts / Dialogs / System Notifications", "Medium", "Functional",
        "Appium / Static", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("AndroidManifest POST_NOTIFICATIONS audit (Android 13+)", "Inspect manifest", "Search for POST_NOTIFICATIONS permission", "Not declared; app uses in-app Toasts/Dialogs rather than push"),
            ("Login failure displays clear Toast notification", "Invalid password", "Submit wrong credentials", "Toast appears with server error message"),
            ("Login success transitions smoothly without stuck Toast", "Valid credentials", "Log in", "BlueprintActivity opens cleanly"),
            ("Signup validation failure displays Toast feedback", "Blank signup form", "Tap signup_button", "Toast shows please fill all required field"),
            ("Profile avatar long-press displays Refreshing profile Toast", "On ProfileActivity", "Long-press avatar", "Toast visible immediately"),
            ("Blueprint navigation failure shows fallback Toast", "Simulated ActivityNotFound", "Check catch blocks in BlueprintActivity", "Shows user-friendly Toast instead of crashing"),
            ("PDF export completion displays confirmation feedback", "Blueprint generated", "Tap download_button", "Shows saved/exported Toast or opens chooser"),
            ("Upload success shows confirmation Toast", "Valid syllabus uploaded", "Complete upload", "Success message displayed"),
            ("Billing loading state shows Toast when product null", "No Play Store billing", "Tap Google Play option", "Shows Loading Google Play subscription... Toast"),
            ("No duplicate overlapping Toasts during rapid navigation taps", "Logged in", "Tap Profile bottom nav twice", "App remains responsive without UI freeze"),
        ],
    )

    # 12. Location and device permissions (12)
    add(
        "Location and Device Permissions", "Camera / Storage / Manifest", "High", "Security",
        "Appium / Static", "testing/mobile/verify_mobile_static.py", "Automated - Ready", "",
        [
            ("Manifest requests only expected permissions (no location)", "Inspect manifest", "Verify no ACCESS_FINE_LOCATION/COARSE_LOCATION", "Location permissions are NOT requested (least privilege)"),
            ("CAMERA permission declared with optional camera hardware feature", "Inspect manifest", "Verify uses-permission CAMERA & uses-feature required=false", "Device without camera can still install app"),
            ("CameraActivity prompts runtime CAMERA permission when denied", "Permission revoked", "Open CameraActivity", "ActivityResultLauncher launches CAMERA permission dialog"),
            ("CameraActivity shows permission UI when user denies CAMERA", "User taps Deny", "Reject runtime permission prompt", "Permission UI shown with try_again_button"),
            ("CameraActivity try_again_button re-requests CAMERA permission", "Permission denied", "Tap try_again_button", "Runtime permission prompt launches again"),
            ("CameraActivity starts PreviewView immediately when granted", "User taps Allow", "Grant CAMERA permission", "permission UI hidden and CameraX Preview starts"),
            ("CameraActivity handles Permanently Denied (Don't ask again)", "Denied twice", "Tap try_again_button", "Does not crash or infinite-loop"),
            ("READ_MEDIA_IMAGES declared for Android 13+ gallery access", "Inspect manifest", "Check uses-permission tags", "READ_MEDIA_IMAGES present"),
            ("READ_EXTERNAL_STORAGE declared for legacy API <= 32", "Inspect manifest", "Check uses-permission tags", "READ_EXTERNAL_STORAGE present"),
            ("WRITE_EXTERNAL_STORAGE declared with ScopedStorage lint ignore", "Inspect manifest", "Check uses-permission tags", "Present with tools:ignore=ScopedStorage"),
            ("INTERNET permission declared for Retrofit API calls", "Inspect manifest", "Check uses-permission INTERNET", "INTERNET permission present"),
            ("Revoking CAMERA permission while backgrounded recovers safely", "Camera open", "Background app, revoke CAMERA in Settings, resume", "App does not crash on resume"),
        ],
    )

    # 13. File uploads and downloads (14)
    add(
        "File Uploads and Downloads", "Upload / PastPapers / PDF / Avatar", "High", "Functional",
        "Appium / API", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("Syllabus PDF upload sends multipart file and syllabus_text", "Valid PDF file", "Select PDF in UploadActivity and upload", "POST api/syllabus_upload.php returns 201"),
            ("Syllabus image upload (JPG/PNG) completes OCR and uploads", "Valid image file", "Select JPG in UploadActivity", "OCR text extracted and uploaded"),
            ("Past paper multi-file upload sends 2+ files", "2 valid PDFs", "Select 2 papers in AnalyzePastPapersActivity", "All files uploaded to api/past_papers.php"),
            ("Canceling system file picker returns safely without crash", "On UploadActivity", "Open picker and press Back", "Activity remains stable with no null URI crash"),
            ("Unsupported file extension upload handled gracefully", "Select .exe or .zip", "Pick invalid file", "Rejected or handled cleanly without crash"),
            ("Large PDF (>10 MB) upload shows progress and avoids OOM", "Large PDF on device", "Select large PDF", "App avoids OutOfMemoryError"),
            ("Zero-byte empty file handled cleanly", "Empty 0B file", "Select empty file", "Upload or OCR reports clear error"),
            ("Profile avatar image upload saves file to uploads/profile_images", "Valid PNG < 2MB", "Pick image in EditProfileActivity and save", "POST api/upload_profile_image.php returns 201"),
            ("GenerateBlueprintActivity exports valid PdfDocument locally", "Blueprint generated", "Tap download_button", "Creates non-empty PDF file via PdfDocument"),
            ("GenerateBlueprintActivity uploads generated PDF to backend", "PDF created", "Complete download flow", "POST api/upload_generated_pdf.php saves record & saved_item"),
            ("FileProvider generates content:// URI for PDF viewing", "PDF saved", "Open PDF in external viewer", "No FileUriExposedException thrown on API 24+"),
            ("Opening PDF when no viewer installed shows friendly error", "No PDF app on emulator", "Tap open PDF", "ActivityNotFoundException caught with Toast"),
            ("File name with spaces and special chars uploads safely", "File 'My Exam Paper (2026).pdf'", "Upload via past papers", "basename() stores file safely without crash"),
            ("Saved PDF download path normalized for playback/view", "Item saved from upload_generated_pdf", "Open SavedActivity PDF item", "App handles ../uploads/generated_pdfs path cleanly"),
        ],
    )

    # 14. Network failures (12)
    add(
        "Network Failures", "OkHttp / Retrofit / Error UX", "High", "Resilience",
        "Appium / MockWebServer", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("Login handles server unreachable (connection refused)", "Backend stopped", "Submit valid login", "Retrofit onFailure displays error Toast without crash"),
            ("Signup handles HTTP 500 internal server error", "Mock 500", "Submit signup", "Shows server error message cleanly"),
            ("Profile load handles HTTP timeout cleanly", "Slow network 30s+", "Open ProfileActivity", "No ANR; shows fallback state and error Toast"),
            ("Forum list handles 503 service unavailable gracefully", "Mock 503", "Open ForumActivity", "Empty/error feedback shown without crash"),
            ("Blueprint generation handles dropped connection mid-request", "Toggle airplane mode on POST", "Tap Generate Blueprint", "Graceful failure message and retry possible"),
            ("PDF upload handles network reset during multipart transfer", "Cut Wi-Fi mid-upload", "Tap download_button", "Error caught; local PDF remains intact"),
            ("Avatar upload handles network failure without clearing old avatar", "Cut Wi-Fi on save", "Save new avatar", "Existing profile avatar preserved"),
            ("Slow 2G/3G profile load keeps UI responsive", "Throttle emulator network", "Open ProfileActivity", "Main thread stays responsive with no ANR"),
            ("DNS resolution failure on unreachable LAN IP handled", "Wrong network", "Launch login against 10.106.203.6", "UnknownHost/ConnectException caught gracefully"),
            ("HTTP 404 on missing blueprint viewer item handled", "Invalid blueprint ID", "Open BlueprintViewerActivity", "Shows not found feedback without crash"),
            ("Malformed HTML PHP fatal error does not crash app", "PHP returns HTML fatal error", "Call profile endpoint", "Lenient Gson/onFailure catches parse error cleanly"),
            ("Retry after transient network failure succeeds", "Restore Wi-Fi", "Retry failed operation", "Fresh API call succeeds normally"),
        ],
    )

    # 15. Offline behavior (10)
    add(
        "Offline Behavior", "Offline UX / Local Persistence", "Medium", "Resilience",
        "Appium", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("Cold launch offline still completes splash and Welcome", "Airplane mode ON", "Launch Blueprint", "WelcomeActivity and LoginActivity render cleanly"),
            ("Offline login shows clear connectivity failure Toast", "Airplane mode ON", "Tap login_button", "No crash; error feedback displayed"),
            ("Offline ProfileActivity displays cached local stat counters", "Airplane mode ON, prior login", "Open ProfileActivity", "Counts load from SharedPreferences without crash"),
            ("Offline Settings static screens (About, Privacy, Help) work", "Airplane mode ON", "Open About, Privacy Policy, Help Center", "All 3 render complete local content"),
            ("Offline CameraActivity captures photo and runs on-device OCR", "Airplane mode ON, model cached", "Capture text photo", "ML Kit on-device recognizer extracts text offline"),
            ("Offline CameraActivity queues/fails save gracefully", "Airplane mode ON", "Tap Save on recognized text", "Error shown; text stays editable for retry"),
            ("Offline SplanActivity weekday screens remain browsable", "Airplane mode ON", "Open Monday–Sunday screens", "UI opens without crash even if sync fails"),
            ("Offline ForumActivity opens without crash when unreachable", "Airplane mode ON", "Tap nav_forum", "Graceful empty/error message shown"),
            ("Offline SavedActivity opens without crash when unreachable", "Airplane mode ON", "Tap nav_saved", "Graceful error feedback without crash"),
            ("Restoring connectivity allows immediate refresh without restart", "Disable airplane mode", "Long-press avatar or reopen screen", "Live data loads from PHP backend"),
        ],
    )

    # 16. Error handling (14)
    add(
        "Error Handling", "Exception Safety / Edge Cases", "High", "Negative",
        "Appium / Espresso", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("Null Intent extras in BlueprintViewerActivity handled safely", "Launch with empty Intent", "Start BlueprintViewerActivity without extras", "Does not crash with NullPointerException"),
            ("Null Intent extras in DiscussionDetailActivity handled safely", "Launch with empty Intent", "Start DiscussionDetailActivity without forum_id", "Handles missing ID cleanly"),
            ("Null SavedItem.itemType in SavedFileAdapter handled", "item_type = null", "Bind and tap item", "Shows Toast Item type is null without crash"),
            ("Empty syllabus error from generate_blueprint.php displayed", "New user with 0 syllabi", "Open GenerateBlueprintActivity", "Shows backend message prompting syllabus upload"),
            ("Empty past papers error from generate_blueprint.php displayed", "User has syllabus only", "Open GenerateBlueprintActivity", "Shows backend message prompting past papers upload"),
            ("JSONSyntaxException in CameraActivity upload caught cleanly", "Non-JSON server response", "Save OCR scan", "Caught and surfaced via Toast"),
            ("IOException in PDF generation caught without crash", "Unwritable storage simulation", "Tap download_button", "IOException logged and Toast shown"),
            ("Null profile fields in ProfileData render safely", "phone/bio/avatar_path = null", "Open ProfileActivity", "No NPE; graceful fallback text displayed"),
            ("Zero forum posts returns clean empty state", "Empty forums table", "Open ForumActivity", "RecyclerView displays 0 items without crash"),
            ("Zero saved items returns clean empty state", "New user with 0 saved items", "Open SavedActivity", "No crash or index-out-of-bounds"),
            ("Empty reply list on new discussion renders cleanly", "Post with 0 replies", "Open DiscussionDetailActivity", "Post renders cleanly with 0 replies"),
            ("Activity navigation catch blocks prevent crash in BlueprintActivity", "Inject failure", "Verify try/catch around bottom nav intents", "Friendly Toast shown if activity launch fails"),
            ("Invalid user_id=0 in DataManagementActivity handled safely", "No active user", "Open DataManagementActivity", "Shows error or empty state cleanly"),
            ("Rapid tab switching in GenerateBlueprintActivity has no crash", "Blueprint loaded", "Rapidly tap all 3 tabs 20 times", "UI state stays consistent with final tap"),
        ],
    )

    # 17. Application lifecycle (12)
    add(
        "Application Lifecycle", "Activity Lifecycle / State", "Medium", "Reliability",
        "Appium", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("Screen rotation on LoginActivity preserves typed email", "On LoginActivity", "Type email, rotate landscape and back", "Input survives or screen re-renders without crash"),
            ("Screen rotation on SignupActivity preserves form usability", "On SignupActivity", "Rotate to landscape", "All fields scrollable and accessible"),
            ("Backgrounding during CameraActivity releases camera safely", "Camera preview active", "Press Home then return", "CameraX rebinds preview without CameraAccessException"),
            ("Backgrounding during GenerateBlueprintActivity resumes cleanly", "On GenerateBlueprintActivity", "Switch apps and return", "Content or error state preserved cleanly"),
            ("Process death recovery on BlueprintActivity", "Backgrounded + Don't keep activities ON", "Return to app", "Activity recreates without NPE"),
            ("Process death recovery on ProfileActivity", "Don't keep activities ON", "Navigate to EditProfile and Back", "ProfileActivity reloads cleanly"),
            ("Activity finish() cleans up Splash Handler callbacks", "Exit MainActivity before 1500ms", "Press Back immediately on splash", "No leaked WelcomeActivity launch after exit"),
            ("Incoming phone call interruption during OCR scan", "On CameraActivity", "Simulate call/focus loss", "App pauses and resumes safely"),
            ("Recents screen thumbnail hides/shows app cleanly", "On BlueprintActivity", "Open Recents switcher", "App resumes to same screen on tap"),
            ("Multi-window split-screen resizing does not crash", "Android 12+ split screen", "Resize Blueprint to half height", "Layouts remain usable and scrollable"),
            ("Dark/Night system theme toggle does not crash app", "Toggle OS dark mode", "Reopen active screen", "Views remain readable with proper contrast"),
            ("Font scale change via OS settings handled on resume", "Increase system font to 1.3x", "Reopen Dashboard and Profile", "No crash or completely clipped buttons"),
        ],
    )

    # 18. UI consistency (12)
    add(
        "UI Consistency", "Layouts / Styling / Resources", "Medium", "Visual",
        "Appium / Static", "testing/mobile/appium/test_navigation_profile.py", "Automated - Ready", "",
        [
            ("Bottom navigation highlights active tab consistently", "Navigate across 5 tabs", "Inspect selected tab state", "Active tab matches current Activity"),
            ("Consistent brand colors applied across Auth and Dashboard", "Compare XML layouts", "Inspect color/theme tokens", "Theme.Blueprint applies uniformly"),
            ("Typography hierarchy clear across headers and body text", "Inspect BlueprintActivity & ProfileActivity", "Check textSize and weights", "Titles clearly distinguished from captions"),
            ("No overlapping text on LoginActivity and SignupActivity", "Portrait phone", "Inspect all bounds", "Zero overlapping widgets"),
            ("No truncated primary CTA button labels", "All primary screens", "Verify button text bounds", "Full labels readable on 360dp width"),
            ("Toolbar navigation back arrow consistent across sub-screens", "Check sub-activities", "Inspect GenerateBlueprint, Settings, Help", "Consistent back icon position and action"),
            ("Card elevation and corner radius consistent across dashboard", "On BlueprintActivity", "Inspect 3 workflow cards", "Uniform padding and card radius"),
            ("RecyclerView item spacing uniform in Forum and Saved lists", "Lists populated", "Inspect item dividers/margins", "Consistent vertical spacing"),
            ("Progress/loading feedback shown during long async operations", "Generating blueprint / uploading", "Observe async state", "No frozen blank screen without indicator"),
            ("RTL layout support enabled cleanly in manifest", "supportsRtl=true", "Switch locale/layout direction to RTL", "No severe overlap or broken alignment"),
            ("Status bar color matches SubscriptionActivity dark header", "Open SubscriptionActivity", "Inspect window status bar", "Dark status bar applied without flicker"),
            ("All XML layout files referenced by Activities exist", "Static check", "Verify setContentView layout refs", "Every referenced R.layout.* exists in res/layout"),
        ],
    )

    # 19. Device compatibility (12)
    add(
        "Device Compatibility", "OS Matrix / Form Factors", "Medium", "Compatibility",
        "Appium / Static", "testing/mobile/verify_mobile_static.py", "Automated - Ready", "",
        [
            ("Android 7.0 (API 24 minSdk) manifest compatibility verified", "minSdk = 24", "Check Build.VERSION guards in Java", "No unguarded API 25+ calls in core launch"),
            ("Android 10 (API 29) scoped storage compatibility check", "API 29 emulator", "Run file upload and PDF save", "FileProvider & app-scoped dirs work"),
            ("Android 12 (API 31) exported attribute compliance", "Inspect manifest", "Verify all intent-filter components declare android:exported", "MainActivity has exported=true"),
            ("Android 13 (API 33) READ_MEDIA_IMAGES support", "API 33 emulator", "Pick profile avatar image", "Photo picker / media permission succeeds"),
            ("Android 14 (API 34) targetSdk 35 edge-to-edge check", "API 34 emulator", "Launch app and inspect top/bottom bars", "Bars do not overlap interactive buttons"),
            ("Android 15 (API 35) 16KB page size jniLibs packaging flag", "Inspect build.gradle.kts", "Check useLegacyPackaging=false and noCompress so", "Configured for modern native libraries"),
            ("Compact screen (320dp x 640dp) login & signup scrollable", "Small AVD", "Open Login and Signup", "All inputs and buttons reachable via scroll"),
            ("Standard phone (1080x2400, 420dpi) dashboard rendering", "Pixel emulator", "Open all primary tabs", "Crisp scaling with zero overflow"),
            ("Large tablet (1280x800) layout stretches gracefully", "Tablet AVD", "Open BlueprintActivity and ProfileActivity", "Content usable without distortion"),
            ("Device without rear camera installs and runs app", "uses-feature required=false", "Verify install and CameraActivity error UI", "Install succeeds; upload path works"),
            ("Low RAM device (2 GB AVD) handles PDF/OCR without crash", "2 GB emulator", "Upload single-page PDF and generate blueprint", "App completes workflow within memory budget"),
            ("Emulator vs physical LAN IP configuration documented", "Inspect RetrofitClient.java", "Verify BASE_URL note for 10.0.2.2 vs LAN IP", "Clear configuration requirement documented"),
        ],
    )

    # 20. Accessibility (12)
    add(
        "Accessibility", "TalkBack / Contrast / Touch Targets", "Medium", "Accessibility",
        "Appium / Espresso / Static", "testing/mobile/verify_mobile_static.py", "Automated - Ready", "",
        [
            ("All ImageButtons/ImageViews have contentDescription audit", "Static XML scan", "Inspect res/layout/*.xml for interactive ImageButtons", "Flag missing contentDescription items for TalkBack"),
            ("Minimum 48dp x 48dp touch target on primary buttons", "Core layouts", "Measure button widths and heights", "Login, Signup, Capture, Back meet >= 48dp"),
            ("Bottom navigation items expose accessible labels", "On BlueprintActivity", "Inspect nav item text/contentDescription", "All 5 tabs announce clear names in TalkBack"),
            ("Input fields provide descriptive hints/labels", "Login and Signup XML", "Inspect EditText hint attributes", "Every input announces purpose to screen reader"),
            ("Color contrast >= 4.5:1 on body text and buttons", "Primary screens", "Audit foreground/background color pairs", "Readable contrast in light theme"),
            ("Password visibility toggle has clear accessible description", "Auth screens", "Inspect password input container", "Clear announcement if toggle present"),
            ("Logical TalkBack swipe traversal order on LoginActivity", "Enable TalkBack", "Swipe right through LoginActivity", "Email -> Password -> Forgot -> Login -> Signup"),
            ("Error messages readable by screen reader (EditText.setError)", "Trigger blank login", "Inspect accessibility error node", "Error text exposed to accessibility tree"),
            ("Large text (1.3x–1.5x font scale) keeps CTA buttons usable", "Set font_scale=1.3", "Open BlueprintActivity and SettingsActivity", "No unreadable cutoff of buttons"),
            ("No reliance on color alone to convey validation errors", "Trigger form errors", "Inspect error UI", "Text error message accompanies visual error"),
            ("Focus indicator visible during external keyboard/D-pad nav", "Navigate via Tab/Arrow keys", "Move focus on LoginActivity", "Focused control visually distinguishable"),
            ("RecyclerView list items announce full row summary", "On ForumActivity & SavedActivity", "Inspect TalkBack focus on row", "Title and metadata announced cleanly"),
        ],
    )

    # 21. Stability and recovery (10)
    add(
        "Stability and Recovery", "Monkey / Memory / Cold-Start Loop", "Medium", "Reliability",
        "ADB / Appium", "testing/mobile/appium/test_workflows_and_resilience.py", "Automated - Ready", "",
        [
            ("ADB Monkey 500-event smoke test causes zero crashes/ANRs", "Logged in on test build", "Run adb shell monkey -p com.example.blueprint 500", "Zero Fatal Exception or ANR logged"),
            ("Repeated open/close of ProfileActivity (10x) no memory leak", "Logged in", "Cycle ProfileActivity 10 times and check dumpsys meminfo", "PSS memory stabilizes without unbounded growth"),
            ("Repeated navigation across all 5 bottom nav tabs (20 cycles)", "Logged in", "Tap all 5 tabs sequentially 20 times", "Zero crash and responsive UI frame time"),
            ("Rapid capture button taps in CameraActivity guarded", "Camera open", "Tap capture_button 5 times quickly", "No IllegalStateException from CameraX"),
            ("Force-stop during file upload leaves app recoverable", "Mid-upload", "Force-stop then relaunch app", "App starts cleanly with no corrupt local state"),
            ("Re-opening GenerateBlueprintActivity after failure recovers", "Backend restored", "Tap Generate Blueprint again", "Generates and displays blueprint successfully"),
            ("Strict cleartext HTTP audit logged in security findings", "Inspect AndroidManifest.xml", "Check android:usesCleartextTraffic", "Flagged in mobile_defects.md (DEF-MOB-007)"),
            ("android:allowBackup=true audit logged in security findings", "Inspect AndroidManifest.xml", "Check android:allowBackup", "Flagged in mobile_defects.md (DEF-MOB-008)"),
            ("Logcat error scan during full smoke flow shows zero FATAL", "Full smoke run", "Filter logcat *:E for AndroidRuntime", "Zero uncaught exceptions"),
            ("Fresh cold launch after 10-minute idle succeeds cleanly", "App idle in background", "Bring app to foreground or cold launch", "App recovers cleanly with valid state"),
        ],
    )

    return specs


def main() -> None:
    specs = build_raw_specs()
    assert len(specs) == 300, f"Expected exactly 300 test cases, got {len(specs)}"

    cases = [make_case(i + 1, *spec) for i, spec in enumerate(specs)]

    ids = [c["id"] for c in cases]
    titles = [c["title"] for c in cases]
    assert len(set(ids)) == 300, "Duplicate IDs detected!"
    assert len(set(titles)) == 300, "Duplicate titles detected!"

    json_path = OUT_DIR / "test_cases_mobile_300.json"
    csv_path = OUT_DIR / "test_cases_mobile_300.csv"

    with json_path.open("w", encoding="utf-8") as f:
        json.dump(
            {
                "suite": "Blueprint Android Mobile Test Suite",
                "app_package": "com.example.blueprint",
                "total_cases": len(cases),
                "cases": cases,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )

    fieldnames = list(cases[0].keys())
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(cases)

    # Category summary
    counts: dict[str, int] = {}
    for c in cases:
        counts[c["category"]] = counts.get(c["category"], 0) + 1

    print(f"Generated {len(cases)} unique mobile test cases -> {json_path.name}, {csv_path.name}")
    for cat, cnt in counts.items():
        print(f"  - {cat}: {cnt}")


if __name__ == "__main__":
    main()
