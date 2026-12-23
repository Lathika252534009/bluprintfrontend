# Blueprint QA Test Strategy & Reporting Architecture

## Scope
Covers all active components of **Blueprint (`Blueprint2`)**:
- Native Android app (`app/`, `com.example.blueprint`, Java 11 / minSdk 24 / targetSdk 35)
- React web app (`web-app/`, React 18 / Vite 5 / TypeScript / Tailwind CSS)
- External PHP/MariaDB backend (`C:\xampp\htdocs\blueprint\`, database `lathika` — read-only inspection only)
- Offline Python ML scripts (`C:\xampp\htdocs\blueprint_ml\`)

## Strict Project Protection
No UI redesign, business logic changes, schema edits, credential hardcoding, or deletions of existing tests were performed. All QA assets live strictly under `testing/` and `.github/workflows/`.

## Honest Execution & Reporting Rules
- **1,200 total test cases** (`300` Mobile + `300` Web + `300` Security + `300` Performance) in `testing/test-cases/Complete_Software_Testing_Suite.xlsx`.
- Initial status of every workbook row is **`Not Executed`** — unexecuted tests are **never** marked `Passed`.
- Offline static validators (`verify_*_static.py`) verify structural integrity, resource IDs, routes, DOM sinks, secret hygiene, and read-only PHP configuration evidence separately.
- Reports (`JSON`, `CSV`, `HTML`, `JUnit XML`, and `Excel`) never include passwords, tokens, or personal student data.

## Defect & Risk Escalation
- Mobile defects: `testing/defects/mobile_defects.md` (`DEF-MOB-001`–`DEF-MOB-010`)
- Security findings: `testing/defects/security_findings.md` (`DEF-SEC-001`–`DEF-SEC-010`, `DEF-SEC-MOB-007`, `DEF-SEC-MOB-008`)
