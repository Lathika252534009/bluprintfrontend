# Blueprint Load & Performance Testing Suite (`testing/performance/`)

Framework selected: **k6** (scriptable JavaScript load tests, clean threshold assertions, JSON/summary exports, CI-friendly).

## Key Safety Principles
- **Gradual VU profiles**: Scripts start at 1–5 simulated virtual users (VUs) and cap maximum concurrency (`<= 50` VUs on ramp/spike scripts).
- **Simulated VUs vs Registered Users**: `lathika.users` contains `22` registered student rows; k6 VUs are *simulated concurrent clients*, not additional user accounts.
- **No automatic extreme stress runs**: Stress, spike, and soak scripts execute **only** via manual trigger (`workflow_dispatch` or local CLI) against authorized local/staging environments.

## Scripts (`scripts/`)
- `baseline_api.js` — 1 → 5 VUs baseline read test (`forums`, `profile`, `saved`, `scan`).
- `ramping_users.js` — Gentle ramp-up read batch (`MAX_VUS`, capped at 50, `abortOnFail`).
- `large_payload.js` — Controlled 1 VU check of unfiltered `GET /api/blueprints.php` (~11.1 MB baseline).
- `auth_load.js` — Safe auth latency test (negative login default; valid login only when env vars provided).
- `spike_controlled.js` — Manual exam-bell burst (`2 -> PEAK_VUS -> 2`).
- `stress_staged.js` — Manual step-up (`5 -> 15 -> 30 -> 50 -> 2`, `abortOnFail` at 10% error).
- `soak_controlled.js` — Manual 15-minute endurance test at 5 VUs.

## Running Locally

```powershell
# Offline registry validation
py testing\performance\generate_test_cases.py
py testing\performance\verify_performance_static.py

# Controlled local k6 baseline (requires k6 installed and XAMPP running)
k6 run -e API_BASE_URL=http://localhost/blueprint -e TEST_USER_ID=10 testing\performance\scripts\baseline_api.js
```
