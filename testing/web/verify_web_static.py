#!/usr/bin/env python3
"""
Executable offline validator for Blueprint Web Application testing suite.
Verifies:
  1. Exactly 300 unique web test cases (IDs, titles, all 18 categories).
  2. Every concrete route referenced exists in web-app/src/routes/AppRoutes.tsx.
  3. Zero dangerous DOM sinks (dangerouslySetInnerHTML, innerHTML, eval, document.write).
  4. Initial bundle size budget check against web-app/dist/index.html if built.
"""

import gzip
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB_DIR = Path(__file__).resolve().parent
WEB_APP_DIR = ROOT / "web-app"
APP_ROUTES = WEB_APP_DIR / "src" / "routes" / "AppRoutes.tsx"
JSON_PATH = WEB_DIR / "test_cases_web_300.json"

REQUIRED_CATEGORIES = {
    "Website Launch",
    "Registration and Login",
    "Authentication and Session Handling",
    "Navigation and Routing",
    "Dashboards",
    "User Profiles",
    "Core Business Functionality",
    "Forms and Validation",
    "Search and Filters",
    "API Integration",
    "Data Consistency",
    "File Uploads",
    "Error Handling",
    "Browser Compatibility",
    "Responsive Design",
    "Accessibility",
    "Security-Related Browser Behavior",
    "Performance-Related User Experience",
}

REQUIRED_ROUTES = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/dashboard",
    "/scan",
    "/scan/camera",
    "/scan/upload",
    "/analyze",
    "/blueprints",
    "/blueprint/generate",
    "/blueprint/:id",
    "/ml-insights",
    "/forum",
    "/forum/new",
    "/forum/:id",
    "/splan",
    "/splan/:day",
    "/saved",
    "/profile",
    "/profile/edit",
    "/subscription",
    "/settings",
    "/settings/change-password",
    "/settings/data-management",
    "/settings/privacy-policy",
    "/settings/help-center",
    "/settings/about",
]


def main() -> int:
    passed = 0
    failed = 0

    def check(name: str, ok: bool, detail: str = "") -> None:
        nonlocal passed, failed
        if ok:
            passed += 1
            print(f"[PASS] {name}" + (f" — {detail}" if detail else ""))
        else:
            failed += 1
            print(f"[FAIL] {name}" + (f" — {detail}" if detail else ""))

    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    cases = data["cases"]
    check("Registry contains exactly 300 web cases", len(cases) == 300, f"found {len(cases)}")
    check("All 300 web test IDs are unique", len({c["id"] for c in cases}) == 300)
    check("All 300 web test titles are unique", len({c["title"] for c in cases}) == 300)
    present_cats = {c["category"] for c in cases}
    missing_cats = REQUIRED_CATEGORIES - present_cats
    check(
        "All 18 required web categories covered",
        len(missing_cats) == 0,
        f"covered {len(present_cats)}/{len(REQUIRED_CATEGORIES)}",
    )

    if APP_ROUTES.exists():
        routes_src = APP_ROUTES.read_text(encoding="utf-8")
        defined_routes = set(re.findall(r'path="([^"]+)"', routes_src))
        missing_routes = [r for r in REQUIRED_ROUTES if r not in defined_routes]
        check(
            "All 28 application routes exist in AppRoutes.tsx",
            len(missing_routes) == 0,
            f"verified {len(REQUIRED_ROUTES) - len(missing_routes)}/{len(REQUIRED_ROUTES)}",
        )
    else:
        print("[SKIP] web-app/src/routes/AppRoutes.tsx not present in this checkout; route verification skipped.")

    # Hygiene check across web-app/src
    web_src = WEB_APP_DIR / "src"
    if web_src.exists():
        bad_hits = []
        sink_re = re.compile(r"dangerouslySetInnerHTML|\.innerHTML\s*=|\.outerHTML\s*=|\beval\(|document\.write\(")
        for src_file in web_src.rglob("*"):
            if src_file.suffix in {".ts", ".tsx"}:
                txt = src_file.read_text(encoding="utf-8", errors="ignore")
                if sink_re.search(txt):
                    bad_hits.append(src_file.name)
        check("Zero dangerous DOM sinks in web-app/src", len(bad_hits) == 0, str(bad_hits))
    else:
        print("[SKIP] web-app/src not present in this checkout; DOM sink scan skipped.")

    # Performance budget check against built dist/
    dist_html = WEB_APP_DIR / "dist" / "index.html"
    if dist_html.exists():
        html = dist_html.read_text(encoding="utf-8")
        js_refs = re.findall(r'src="(/assets/[^"]+\.js)"|href="(/assets/[^"]+\.js)"', html)
        files = {a or b for a, b in js_refs if (a or b)}
        total_gz = 0
        for rel in files:
            p = WEB_APP_DIR / "dist" / rel.lstrip("/")
            if p.exists():
                total_gz += len(gzip.compress(p.read_bytes()))
        kb_gz = total_gz / 1024
        check("Initial JS bundle gzipped <= 150 KB", kb_gz <= 150.0, f"{kb_gz:.2f} KB gz")
    else:
        print("[SKIP] dist/index.html not built yet")

    print(f"\nSummary: {passed} passed, {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
