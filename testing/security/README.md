# Blueprint Security & Vulnerability Testing Suite (`testing/security/`)

Strictly defensive security auditing framework for **Blueprint** (`web-app`, `app`, PHP backend, and Python ML scripts).

## Safety Policy
- Only test systems owned by you or explicitly authorized for testing.
- Use local/staging environments only (`localhost`).
- Zero destructive database operations and zero exploit payloads.
- Report findings only when backed by direct evidence (`../defects/security_findings.md`).

## Contents
- `generate_test_cases.py` — Generates **exact 300 unique defensive security test cases** (`SEC-001`–`SEC-300`, 20 OWASP/MASVS/API categories × 15).
- `test_cases_security_300.json` / `test_cases_security_300.csv` — Canonical 300-case registry.
- `verify_security_static.py` — Read-only static auditor verifying 300 cases, frontend XSS/secret hygiene, `.gitignore`, Android manifest flags, and PHP backend evidence.
- `semgrep_rules.yml` — Custom Semgrep ruleset for PHP, JS/TS, and Java.
- `zap_baseline.yaml` — Safe **passive** OWASP ZAP baseline configuration for `http://localhost:5173`.

## Running Safe Checks

```powershell
# 1. Registry + read-only static audit
py testing\security\generate_test_cases.py
py testing\security\verify_security_static.py

# 2. Dependency audit (web-app)
cd web-app
npm audit --audit-level=high

# 3. Semgrep (if installed)
semgrep --config testing\security\semgrep_rules.yml web-app\src app\src\main\java

# 4. Bandit for Python ML script (if installed)
bandit -r C:\xampp\htdocs\blueprint_ml

# 5. Trivy filesystem scan (if installed)
trivy fs .

# 6. MobSF (for compiled APK, run via Docker locally)
# docker run -it --rm -p 8000:8000 opensecurity/mobile-security-framework-mobsf:latest
```
