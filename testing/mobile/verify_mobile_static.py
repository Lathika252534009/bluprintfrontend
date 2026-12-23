#!/usr/bin/env python3
"""
Executable offline verification suite for Blueprint Android (com.example.blueprint).
Runs without requiring an emulator, device, or Gradle rebuild, and modifies zero app files.

Verifies:
  1. Exactly 300 unique mobile test cases (IDs, titles, all 21 required categories).
  2. AndroidManifest.xml integrity (package, MainActivity LAUNCHER, permissions, FileProvider).
  3. Static detection of real known defects/security risks in app/ (reported clearly, non-destructive).
  4. Resource ID verification: every R.id.* used in our Appium Page Objects & Espresso templates
     exists in app/src/main/res/layout/*.xml or app/src/main/res/menu/*.xml.
"""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MOBILE_DIR = Path(__file__).resolve().parent
MANIFEST_PATH = ROOT / "app" / "src" / "main" / "AndroidManifest.xml"
RES_DIR = ROOT / "app" / "src" / "main" / "res"
JAVA_DIR = ROOT / "app" / "src" / "main" / "java" / "com" / "example" / "blueprint"
JSON_PATH = MOBILE_DIR / "test_cases_mobile_300.json"

REQUIRED_CATEGORIES = {
    "Application Installation and Launch",
    "Registration and Authentication",
    "Login and Logout",
    "Session Management",
    "User Profiles",
    "User Roles and Permissions",
    "Main Navigation",
    "Core Application Features",
    "Forms and Input Validation",
    "API Integration",
    "Notifications",
    "Location and Device Permissions",
    "File Uploads and Downloads",
    "Network Failures",
    "Offline Behavior",
    "Error Handling",
    "Application Lifecycle",
    "UI Consistency",
    "Device Compatibility",
    "Accessibility",
    "Stability and Recovery",
}

EXPECTED_PAGE_OBJECT_IDS = [
    "email_edittext",
    "password_edittext",
    "login_button",
    "signup_prompt",
    "forgot_password",
    "username_edittext",
    "phone_edittext",
    "institution_edittext",
    "class_department_edittext",
    "academic_year_edittext",
    "signup_button",
    "syllabus_scanner_button",
    "analyze_past_papers_button",
    "generate_blueprint_button",
    "settings_icon",
    "bottom_navigation",
    "nav_blueprint",
    "nav_forum",
    "nav_saved",
    "nav_splan",
    "nav_profile",
    "user_name",
    "user_email",
    "edit_profile_row",
    "subscription_card",
    "change_password_button",
    "data_management_button",
    "privacy_policy_button",
    "help_center_button",
    "about_us_button",
    "logout_button_settings",
    "frequency_tab",
    "important_tab",
    "predicted_tab",
    "frequency_content",
    "important_content",
    "predicted_content",
    "download_button",
]


def collect_resource_ids() -> set[str]:
    ids: set[str] = set()
    pattern = re.compile(r'android:id="@\+?id/([^"]+)"')
    for sub in ("layout", "menu"):
        folder = RES_DIR / sub
        if not folder.exists():
            continue
        for xml_file in folder.glob("*.xml"):
            text = xml_file.read_text(encoding="utf-8", errors="ignore")
            ids.update(pattern.findall(text))
    return ids


def run_checks() -> int:
    passed = 0
    failed = 0
    findings: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        nonlocal passed, failed
        if ok:
            passed += 1
            print(f"[PASS] {name}" + (f" — {detail}" if detail else ""))
        else:
            failed += 1
            print(f"[FAIL] {name}" + (f" — {detail}" if detail else ""))

    # 1. Test Case Registry Validation
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    cases = data["cases"]
    check("Registry contains exactly 300 cases", len(cases) == 300, f"found {len(cases)}")
    check("All 300 test IDs are unique", len({c["id"] for c in cases}) == 300)
    check("All 300 test titles are unique", len({c["title"] for c in cases}) == 300)
    present_cats = {c["category"] for c in cases}
    missing_cats = REQUIRED_CATEGORIES - present_cats
    check(
        "All 21 required mobile categories covered",
        len(missing_cats) == 0,
        f"covered {len(present_cats)}/{len(REQUIRED_CATEGORIES)}"
        + (f", missing={sorted(missing_cats)}" if missing_cats else ""),
    )

    # 2. AndroidManifest.xml Checks
    ns = "{http://schemas.android.com/apk/res/android}"
    tree = ET.parse(MANIFEST_PATH)
    root = tree.getroot()
    perms = {el.get(f"{ns}name") for el in root.findall("uses-permission")}
    check("INTERNET permission declared", "android.permission.INTERNET" in perms)
    check("CAMERA permission declared", "android.permission.CAMERA" in perms)
    check(
        "Least-privilege: no location permission requested",
        "android.permission.ACCESS_FINE_LOCATION" not in perms
        and "android.permission.ACCESS_COARSE_LOCATION" not in perms,
    )

    app_el = root.find("application")
    activities = app_el.findall("activity") if app_el is not None else []
    check("AndroidManifest declares >= 30 activities", len(activities) >= 30, f"found {len(activities)}")

    exported_acts = [
        el.get(f"{ns}name") for el in activities if el.get(f"{ns}exported") == "true"
    ]
    check("MainActivity is exported LAUNCHER", ".MainActivity" in exported_acts)

    providers = app_el.findall("provider") if app_el is not None else []
    fp = [p for p in providers if "FileProvider" in (p.get(f"{ns}name") or "")]
    check(
        "FileProvider configured non-exported",
        len(fp) == 1 and fp[0].get(f"{ns}exported") == "false",
    )

    # 3. Known Security / Defect Observations (informational, non-failing)
    if app_el is not None and app_el.get(f"{ns}usesCleartextTraffic") == "true":
        findings.append("DEF-MOB-007: android:usesCleartextTraffic=true in AndroidManifest.xml")
    if app_el is not None and app_el.get(f"{ns}allowBackup") == "true":
        findings.append("DEF-MOB-008: android:allowBackup=true in AndroidManifest.xml")
    if ".EditProfileActivity" in exported_acts:
        findings.append("DEF-MOB-004: .EditProfileActivity exported=true without permission")

    settings_src = (JAVA_DIR / "SettingsActivity.java").read_text(encoding="utf-8", errors="ignore")
    if "getSharedPreferences" not in settings_src:
        findings.append("DEF-MOB-001: SettingsActivity.java logout does not clear user_session prefs")

    sched_src = (JAVA_DIR / "api" / "ScheduleApiService.java").read_text(encoding="utf-8", errors="ignore")
    if '"schedules.php"' in sched_src:
        findings.append("DEF-MOB-006: ScheduleApiService.java targets schedules.php instead of api/schedules.php")

    retrofit_src = (JAVA_DIR / "api" / "RetrofitClient.java").read_text(encoding="utf-8", errors="ignore")
    if "10.106.203.6" in retrofit_src:
        findings.append("DEF-MOB-003: Hardcoded LAN IP 10.106.203.6 in RetrofitClient.java")

    # 4. Resource ID verification for Appium & Espresso selectors
    all_ids = collect_resource_ids()
    missing_ids = [rid for rid in EXPECTED_PAGE_OBJECT_IDS if rid not in all_ids]
    check(
        "All Appium/Espresso resource IDs exist in res/layout|menu",
        len(missing_ids) == 0,
        f"verified {len(EXPECTED_PAGE_OBJECT_IDS) - len(missing_ids)}/{len(EXPECTED_PAGE_OBJECT_IDS)}"
        + (f", missing={missing_ids}" if missing_ids else ""),
    )

    # 5. Missing layout references in setContentView
    layout_files = {p.stem for p in (RES_DIR / "layout").glob("*.xml")}
    missing_layouts: list[str] = []
    for java_file in JAVA_DIR.glob("*.java"):
        src = java_file.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"setContentView\(R\.layout\.([a-zA-Z0-9_]+)\)", src):
            if m.group(1) not in layout_files:
                missing_layouts.append(f"{java_file.name}:{m.group(1)}")
    check("All Activity setContentView layouts exist", len(missing_layouts) == 0, str(missing_layouts))

    print("\n--- Documented Application Defects Verified (app/ untouched) ---")
    for item in findings:
        print(f"[DEFECT] {item}")

    print(f"\nSummary: {passed} passed, {failed} failed, {len(findings)} defects documented.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(run_checks())
