# Blueprint Android Mobile Testing Framework (`testing/mobile/`)

Isolated QA automation suite for **Blueprint** (`com.example.blueprint`), preserving `app/`, `web-app/`, and the PHP backend completely untouched.

## Frameworks Selected
- **Appium 2 + UiAutomator2 (`pytest`)**: Cross-activity end-to-end Android UI automation, lifecycle, rotation, offline/network resilience, and permission flows.
- **Espresso + JUnit 4** (`espresso/`): Native Android instrumentation test templates using real `R.id.*` selectors from `app/src/main/res/`.
- **Static & Contract Verifier** (`verify_mobile_static.py`): Zero-dependency Python verifier validating all 300 test cases, `AndroidManifest.xml`, permissions, resource IDs, layout integrity, and known defects.

## Contents
- `generate_test_cases.py` — Deterministic generator producing **exactly 300 unique mobile test cases** (`MOB-001`–`MOB-300`) across all 21 required categories.
- `test_cases_mobile_300.json` / `test_cases_mobile_300.csv` — Canonical 300-case registry.
- `verify_mobile_static.py` — Executable offline validator & static check suite.
- `appium/` — `conftest.py`, Page Objects (`pages/blueprint_pages.py`), and executable pytest suites (`test_auth_session.py`, `test_navigation_profile.py`, `test_workflows_and_resilience.py`).
- `espresso/` — Isolated Espresso test templates + run instructions.
- `../defects/mobile_defects.md` — Separate log of real defects discovered in `app/` without modifying source code.

## Running Verification Now (No Emulator Required)

```powershell
py testing\mobile\generate_test_cases.py
py testing\mobile\verify_mobile_static.py
```

## Running Live Appium Tests (Requires Emulator + Appium 2)

```powershell
pip install -r testing\mobile\requirements.txt
# Start Appium 2 server (default http://127.0.0.1:4723) and Android emulator
$env:BLUEPRINT_EMAIL="your-test-student@example.com"
$env:BLUEPRINT_PASSWORD="YourPassword@1"
pytest -c testing\mobile\pytest.ini testing\mobile\appium
```

When Appium is not running, all live device tests skip cleanly with an actionable message.
