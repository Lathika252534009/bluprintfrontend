# Blueprint Complete Software Testing Framework (`testing/`)

Production-quality, isolated QA automation framework for **Blueprint (`Blueprint2`)**, covering **Android (`com.example.blueprint`)**, **React Web App (`web-app/`)**, **PHP/MariaDB Backend (`C:\xampp\htdocs\blueprint\`, DB `lathika`)**, and **Offline Python ML Scripts (`C:\xampp\htdocs\blueprint_ml\`)**.

- **Total Unique Test Cases:** `1,200` (`300` Mobile + `300` Web + `300` Security + `300` Performance)
- **Workbook:** [Complete_Software_Testing_Suite.xlsx](test-cases/Complete_Software_Testing_Suite.xlsx)
- **Repository:** `https://github.com/Lathika252534009/bluprintfrontend.git` (`master` branch)
- **Protection Guarantee:** All testing assets are isolated in `testing/` and `.github/workflows/`. Zero application UI, business logic, database schema, or existing test files were altered.

---

## 1. Project Testing Architecture

```text
Blueprint2/
├── .github/workflows/
│   ├── mobile-testing.yml           # Mobile registry/static CI + optional Gradle build
│   ├── website-testing.yml          # Web lint/build/static CI + Playwright E2E (mocked APIs)
│   ├── security-testing.yml         # Safe static audit + npm audit + manual Trivy/Semgrep
│   └── performance-testing.yml      # Manual workflow_dispatch k6 controlled load testing
└── testing/
    ├── README.md                    # This guide
    ├── mobile/                      # 300 cases (MOB-001..300)
    │   ├── appium/                  # pytest + Appium 2 UiAutomator2 + Page Objects
    │   ├── espresso/                # Isolated native Android JUnit/Espresso templates
    │   ├── generate_test_cases.py
    │   ├── verify_mobile_static.py
    │   ├── pytest.ini
    │   ├── requirements.txt
    │   └── test_cases_mobile_300.{json,csv}
    ├── web/                         # 300 cases (WEB-001..300)
    │   ├── tests/                   # Playwright specs (auth, nav/dashboard, workflows, a11y/perf)
    │   ├── playwright.config.ts
    │   ├── package.json
    │   ├── generate_test_cases.py
    │   ├── verify_web_static.py
    │   └── test_cases_web_300.{json,csv}
    ├── security/                    # 300 cases (SEC-001..300)
    │   ├── semgrep_rules.yml        # Defensive Semgrep rules (TS/JS/PHP/Java)
    │   ├── zap_baseline.yaml        # Safe passive OWASP ZAP config
    │   ├── generate_test_cases.py
    │   ├── verify_security_static.py
    │   └── test_cases_security_300.{json,csv}
    ├── performance/                 # 300 cases (PERF-001..300)
    │   ├── scripts/                 # 7 controlled k6 scripts
    │   ├── generate_test_cases.py
    │   ├── verify_performance_static.py
    │   └── test_cases_performance_300.{json,csv}
    ├── test-cases/
    │   ├── build_excel_workbook.py
    │   └── Complete_Software_Testing_Suite.xlsx
    ├── test-data/                   # Synthetic non-personal sample syllabus & past papers
    ├── reports/
    │   ├── generate_summary_report.py
    │   ├── summary_report.{json,csv,html}
    │   └── junit_registry_summary.xml
    ├── defects/
    │   ├── mobile_defects.md        # DEF-MOB-001..010
    │   └── security_findings.md     # DEF-SEC-001..010, DEF-SEC-MOB-007/008
    └── documentation/
        └── test_strategy.md
```

---

## 2. Required Software Installations

| Tool | Purpose | Detected on Current Machine |
|---|---|---|
| **Python 3.12+** | Test-case generators, static auditors, Excel & report builders | Yes (`Python 3.14` at `C:\Users\SUBASH V\AppData\Local\Programs\Python\Python314\python.exe`) |
| **Node.js 20+ & npm** | `web-app` build & Playwright E2E runner | Yes (`node 26.15.1`) |
| **Git** | Version control & GitHub Actions push | Yes |
| **Java JDK 11–21** | Android Gradle build & Espresso tests | Yes (Android Studio JBR OpenJDK `21.0.8.0`) |
| **XAMPP (Apache + MariaDB + PHP)** | Live local backend (`http://localhost/blueprint/`) | Yes (`C:\xampp\`) |
| **Appium 2 + UiAutomator2 + Emulator** | Live Android UI automation | Optional (not running) |
| **Playwright Browsers** | Chromium / Firefox / WebKit E2E runs | Install via `npx playwright install` |
| **k6** | Load & performance execution | Optional (install from https://k6.io) |
| **Semgrep / Trivy / Bandit / ZAP / MobSF** | External security scanners | Optional / CI-driven |

---

## 3. Environment Setup & Dependencies

Define a convenient shell variable on Windows PowerShell:

```powershell
$py = "C:\Users\SUBASH V\AppData\Local\Programs\Python\Python314\python.exe"
```

### Python Dependencies
- **Excel generation & verification:**
  ```powershell
  & $py -m pip install openpyxl
  ```
- **Appium live mobile tests (optional):**
  ```powershell
  & $py -m pip install -r testing\mobile\requirements.txt
  ```

### Web E2E Dependencies (Playwright)
```powershell
cd testing\web
npm install
npx playwright install chromium
# Optional: all browsers
npx playwright install firefox webkit
```

### Environment Variables (Never Hardcode Secrets)
| Variable | Used By | Purpose |
|---|---|---|
| `APPIUM_SERVER_URL` | Mobile Appium | Default `http://127.0.0.1:4723` |
| `ANDROID_DEVICE` | Mobile Appium | Default `emulator-5554` |
| `ANDROID_APK_PATH` | Mobile Appium | Optional APK path if not pre-installed |
| `BLUEPRINT_EMAIL` / `BLUEPRINT_PASSWORD` | Mobile / Live Tests | Test student credentials (synthetic only) |
| `WEB_BASE_URL` | Playwright | Default `http://localhost:5173` |
| `API_BASE_URL` | k6 | Default `http://localhost/blueprint` |
| `TEST_USER_ID` / `MAX_VUS` / `PEAK_VUS` / `SOAK_DURATION` | k6 | Controlled VU profile parameters |

---

## 4. How to Run Each Test Suite

### A. Mobile Tests (`testing/mobile/`) — 300 Cases
```powershell
# Offline registry, AndroidManifest, R.id selector, and layout check
& $py testing\mobile\verify_mobile_static.py

# Regenerate canonical JSON/CSV registries
& $py testing\mobile\generate_test_cases.py

# Live Appium execution (requires Appium 2 + emulator/device)
pytest -c testing\mobile\pytest.ini testing\mobile\appium

# Espresso templates (optional — copy onto QA branch under app/src/androidTest/)
.\gradlew.bat connectedDebugAndroidTest
```

### B. Website Tests (`testing/web/`) — 300 Cases
```powershell
# Offline registry, 28-route check, DOM sink scan & dist/ bundle gzip budget
& $py testing\web\verify_web_static.py

# Playwright E2E (Chromium)
cd testing\web
npm run test:chromium

# All browsers / Mobile emulation
npm run test:firefox
npm run test:webkit
npm run test:mobile
npm run report
```

### C. Security Tests (`testing/security/`) — 300 Cases
```powershell
# Safe read-only static auditor (frontend XSS/secrets + AndroidManifest + local PHP backend)
& $py testing\security\verify_security_static.py

# Web dependency audit
npm --prefix web-app audit --audit-level=high

# Optional external scanners
semgrep --config testing\security\semgrep_rules.yml web-app\src app\src\main\java
bandit -r C:\xampp\htdocs\blueprint_ml
trivy fs .
```
**Safety Policy:** Local/authorized staging environments only. Zero destructive DB actions. Zero exploit payloads. Zero secret exposure.

### D. Load & Performance Tests (`testing/performance/`) — 300 Cases
```powershell
# Offline registry & script check
& $py testing\performance\verify_performance_static.py

# Controlled baseline (1 -> 5 simulated VUs; requires k6 + local/staging API)
k6 run -e API_BASE_URL=http://localhost/blueprint -e TEST_USER_ID=10 testing\performance\scripts\baseline_api.js

# Gentle ramp-up (capped at 50 VUs)
k6 run -e API_BASE_URL=http://localhost/blueprint -e MAX_VUS=15 testing\performance\scripts\ramping_users.js

# Unfiltered GET /api/blueprints.php (~11.1 MB) 1 VU baseline
k6 run -e API_BASE_URL=http://localhost/blueprint testing\performance\scripts\large_payload.js
```
**Manual-only staging scripts:** `auth_load.js`, `spike_controlled.js`, `stress_staged.js`, `soak_controlled.js`. Never run extreme stress tests against production.

---

## 5. How to Generate Reports & Excel Workbook

```powershell
# Rebuild Complete_Software_Testing_Suite.xlsx (5 sheets, 1,200 unique cases)
& $py testing\test-cases\build_excel_workbook.py

# Emit multi-format summary reports (JSON, CSV, HTML, JUnit XML)
& $py testing\reports\generate_summary_report.py
```

### How to Interpret Results
- **Initial Workbook Status:** Every row starts as **`Not Executed`**. Unexecuted tests are **never** marked `Passed`.
- **`Summary Dashboard` Sheet:** Uses live Excel formulas (`COUNTA`, `COUNTIF`, `SUM`) to automatically calculate **Executed**, **Passed**, **Failed**, **Blocked**, **Not Executed**, **Pass % (Executed)**, and **Execution Progress %** as you update column `K`.
- **Static Auditors (`verify_*_static.py`):** Report `[PASS]`/`[FAIL]` for structural/hygiene assertions and `[DEFECT]`/`[EVIDENCE]` for real source-code defects documented separately without modifying `app/` or PHP files.
- **Simulated VUs vs. Registered Users:** `lathika.users` has `22` student rows; k6 VUs represent concurrent simulated HTTP clients, not additional user records.

---

## 6. How to Execute GitHub Actions Workflows

All 4 workflows are configured under `.github/workflows/` for `https://github.com/Lathika252534009/bluprintfrontend.git`:

| Workflow | File | Automatic Triggers | Manual Dispatch Options |
|---|---|---|---|
| **Mobile Application Automated Testing** | `.github/workflows/mobile-testing.yml` | Push / PR (`app/**`, `testing/mobile/**`) | `run_android_build` (JVM unit tests + `assembleDebug`) |
| **Website Automated Testing** | `.github/workflows/website-testing.yml` | Push / PR (`web-app/**`, `testing/web/**`) | `run_all_browsers` (Chromium + Firefox + WebKit) |
| **Security and Vulnerability Testing** | `.github/workflows/security-testing.yml` | Push / PR (`web-app/src/**`, `testing/security/**`) | `run_heavy_scans` (Trivy FS + Semgrep) |
| **Load and Performance Testing** | `.github/workflows/performance-testing.yml` | Manual only (`workflow_dispatch`) | `scenario`, `api_base_url`, `max_vus` |

**Optional GitHub Repository Secrets (for manual staging k6 runs):**
- `PERF_TEST_USER_ID`
- `PERF_TEST_EMAIL`
- `PERF_TEST_PASSWORD`

To run manually: open **GitHub → Actions → select workflow → Run workflow**.

---

## 7. Known Limitations

1. **External Backend Not in Repo:** `C:\xampp\htdocs\blueprint\` (PHP + MariaDB `lathika`) and `C:\xampp\htdocs\blueprint_ml\` reside outside Git. GitHub Actions CI runs mocked Playwright API tests and static checks unless an external staging URL is supplied.
2. **External ML Service Offline:** Django ML server on `127.0.0.1:8000` is not running; ML bridge endpoints return fast-fail JSON errors.
3. **Device-Dependent Mobile Tests:** Live Appium UiAutomator2 and Espresso instrumentation runs require an Android emulator/device and are not executed on standard `ubuntu-latest` CI runners.
4. **Pre-existing Application Defects Preserved Intentionally:** See [mobile_defects.md](defects/mobile_defects.md) (`DEF-MOB-001`–`010`) and [security_findings.md](defects/security_findings.md) (`DEF-SEC-001`–`010`, `DEF-SEC-MOB-007/008`).
5. **No `vite preview` Proxy:** `vite.config.ts` proxies `/blueprint/*` only in `npm run dev`, not `npm run preview`.
6. **Legacy MariaDB 10.4 Warnings:** XAMPP `mysql_error.log` contains pre-existing `mysql.gtid_slave_pos` mismatch and missing `print.users` tablespace warnings (all 16 `lathika` tables passed `CHECK TABLE ... QUICK`).
