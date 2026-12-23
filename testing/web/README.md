# Blueprint React Web Testing Suite (`testing/web/`)

Isolated **Playwright** E2E suite and **300-case canonical registry** for `web-app/`.

## Framework Selected
- **Playwright (`@playwright/test`)**: Multi-browser support (Chromium, Firefox, WebKit, Mobile Pixel 5), reliable `page.route` API interception for CI without XAMPP, trace/screenshot artifacts, and accessibility/performance assertions.

## Contents
- `generate_test_cases.py` — Deterministic generator for **300 unique web test cases** (`WEB-001`–`WEB-300`) across all 18 required categories.
- `test_cases_web_300.json` / `test_cases_web_300.csv` — Canonical 300-case registry.
- `verify_web_static.py` — Offline validator verifying exact 300 unique cases, all 28 routes in `AppRoutes.tsx`, zero DOM XSS sinks, and initial JS bundle gzip budget.
- `playwright.config.ts` / `package.json` — Multi-browser Playwright config.
- `tests/` — `auth.spec.ts`, `navigation_dashboard.spec.ts`, `core_workflows.spec.ts`, `responsive_a11y_perf.spec.ts`.

## Running Tests

```powershell
# Offline validation (zero browser install required)
py testing\web\generate_test_cases.py
py testing\web\verify_web_static.py

# Playwright E2E (install once)
cd testing\web
npm install
npx playwright install chromium
npm run test:chromium
```
