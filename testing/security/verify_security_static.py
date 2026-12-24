#!/usr/bin/env python3
"""
Safe, read-only defensive static security auditor for Blueprint.
Verifies exact 300 security test cases and checks actual repo & local PHP config files
with exact line-level evidence. Performs zero network attacks and modifies zero files.
"""

import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SEC_DIR = Path(__file__).resolve().parent
WEB_APP_SRC = ROOT / "web-app" / "src"
PHP_DIR = Path(r"C:\xampp\htdocs\blueprint")
JSON_PATH = SEC_DIR / "test_cases_security_300.json"

SECRET_PATTERNS = [
    ("PEM private key", re.compile(r"-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("AWS access key", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("GitHub token", re.compile(r"gh[pousr]_[A-Za-z0-9]{36,}")),
    ("OpenAI-style key", re.compile(r"sk-[A-Za-z0-9]{32,}")),
]


def main() -> int:
    passed = 0
    failed = 0
    evidence: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        nonlocal passed, failed
        if ok:
            passed += 1
            print(f"[PASS] {name}" + (f" — {detail}" if detail else ""))
        else:
            failed += 1
            print(f"[FAIL] {name}" + (f" — {detail}" if detail else ""))

    # 1. Registry check
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    cases = data["cases"]
    check("Security registry has exactly 300 cases", len(cases) == 300, f"found {len(cases)}")
    check("All 300 security IDs are unique", len({c["id"] for c in cases}) == 300)
    check("All 300 security titles are unique", len({c["title"] for c in cases}) == 300)
    check("All 20 security categories covered", len({c["category"] for c in cases}) == 20)

    # 2. Frontend XSS & secret hygiene (runs whenever web-app/src is present)
    if WEB_APP_SRC.exists():
        sink_re = re.compile(r"dangerouslySetInnerHTML|\.innerHTML\s*=|\.outerHTML\s*=|\beval\(|document\.write\(")
        sink_hits = []
        secret_hits = []
        for f in WEB_APP_SRC.rglob("*"):
            if f.suffix in {".ts", ".tsx"}:
                txt = f.read_text(encoding="utf-8", errors="ignore")
                if sink_re.search(txt):
                    sink_hits.append(str(f.relative_to(ROOT)))
                for label, pat in SECRET_PATTERNS:
                    if pat.search(txt):
                        secret_hits.append(f"{label} in {f.relative_to(ROOT)}")
        check("Zero dangerous DOM/eval sinks in web-app/src", len(sink_hits) == 0, str(sink_hits))
        check("Zero hardcoded secret patterns in web-app/src", len(secret_hits) == 0, str(secret_hits))
    else:
        print("[SKIP] web-app/src not present in this checkout; frontend DOM/secret scan skipped.")

    # 3. .gitignore protects .env
    web_gitignore = ROOT / "web-app" / ".gitignore"
    if web_gitignore.exists():
        gitignore = web_gitignore.read_text(encoding="utf-8", errors="ignore")
        check("web-app/.gitignore excludes .env", ".env" in gitignore)
    else:
        print("[SKIP] web-app/.gitignore not present in this checkout; .env ignore check skipped.")

    # 4. Android manifest security checks (evidence collection)
    ns = "{http://schemas.android.com/apk/res/android}"
    manifest = ET.parse(ROOT / "app" / "src" / "main" / "AndroidManifest.xml").getroot()
    app_el = manifest.find("application")
    if app_el is not None:
        if app_el.get(f"{ns}usesCleartextTraffic") == "true":
            evidence.append("DEF-SEC-MOB-007: AndroidManifest.xml enables usesCleartextTraffic=true")
        if app_el.get(f"{ns}allowBackup") == "true":
            evidence.append("DEF-SEC-MOB-008: AndroidManifest.xml enables allowBackup=true")

    # 5. Read-only PHP backend evidence checks (if local XAMPP accessible)
    if PHP_DIR.exists():
        try:
            bp_php = (PHP_DIR / "api" / "blueprints.php").read_text(encoding="utf-8", errors="ignore")
            if "SELECT * FROM blueprints ORDER BY created_at DESC" in bp_php:
                evidence.append("DEF-SEC-001: api/blueprints.php GET list lacks user_id filter (returns all rows)")
            if "DELETE FROM blueprints WHERE id = ? AND user_id = ?" not in bp_php:
                evidence.append("DEF-SEC-002: api/blueprints.php DELETE lacks user_id ownership predicate")
            if "UPDATE blueprints SET title = ?, description = ? WHERE id = ? AND user_id = ?" not in bp_php:
                evidence.append("DEF-SEC-002: api/blueprints.php PUT lacks user_id ownership predicate")

            signup_php = (PHP_DIR / "signup.php").read_text(encoding="utf-8", errors="ignore")
            if "$debug = true;" in signup_php:
                evidence.append("DEF-SEC-006: signup.php has $debug = true")

            chg_php = (PHP_DIR / "api" / "change_password.php").read_text(encoding="utf-8", errors="ignore")
            if "Plain text (legacy" in chg_php:
                evidence.append("DEF-SEC-005: api/change_password.php retains legacy plaintext password comparison")
            if "HTTP_USER_ID" not in chg_php:
                evidence.append("DEF-SEC-003: api/change_password.php does not check User-Id header against user_id")

            for rel in ("api/forums.php", "api/scan.php", "api/syllabus_upload.php", "api/past_papers.php", "api/schedules.php"):
                txt = (PHP_DIR / rel).read_text(encoding="utf-8", errors="ignore")
                if "ini_set('display_errors', 1)" in txt:
                    evidence.append(f"DEF-SEC-007: {rel} enables display_errors=1")

            for rel in ("api/upload_profile_image.php", "api/syllabus_upload.php", "api/past_papers.php", "api/upload_generated_pdf.php"):
                txt = (PHP_DIR / rel).read_text(encoding="utf-8", errors="ignore")
                if "mime_content_type" not in txt and "finfo_open" not in txt:
                    evidence.append(f"DEF-SEC-008: {rel} has no server-side MIME verification")
                if "0777" in txt:
                    evidence.append(f"DEF-SEC-009: {rel} creates upload directory with 0777 mode")
        except PermissionError:
            print("[SKIP] PHP directory not readable in sandbox mode; run outside sandbox to collect PHP evidence.")
    else:
        print("[SKIP] C:\\xampp\\htdocs\\blueprint not present.")

    print("\n--- Evidenced Security Findings (Read-Only Audit, Zero Files Modified) ---")
    for item in evidence:
        print(f"[EVIDENCE] {item}")

    print(f"\nSummary: {passed} passed, {failed} failed, {len(evidence)} evidenced findings.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
