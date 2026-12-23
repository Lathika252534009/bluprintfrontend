#!/usr/bin/env python3
"""
Deterministic generator for the Blueprint Load & Performance Test Suite.
Produces EXACTLY 300 unique performance test cases (PERF-001 through PERF-300)
across 18 required performance categories grounded in actual Blueprint endpoints
and workflows.

Uses controlled, gradually increasing virtual-user (VU) profiles.
Simulated VUs are explicitly distinguished from actual registered MySQL users.
"""

import csv
import json
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent


def make_case(
    idx: int,
    category: str,
    target: str,
    title: str,
    priority: str,
    vu_profile: str,
    preconditions: str,
    steps: str,
    expected: str,
    script_ref: str,
) -> dict:
    return {
        "id": f"PERF-{idx:03d}",
        "category": category,
        "target": target,
        "title": title,
        "priority": priority,
        "vu_profile": vu_profile,
        "test_type": "Performance (k6)",
        "preconditions": preconditions,
        "steps": steps,
        "expected_result": expected,
        "automation_framework": "k6",
        "script_ref": script_ref,
        "execution_status": "Not Executed",
    }


def build_raw_specs() -> list[tuple]:
    specs: list[tuple] = []

    def add(cat, target, prio, vu, ref, rows):
        for title, pre, steps, exp in rows:
            specs.append((cat, target, title, prio, vu, pre, steps, exp, ref))

    # 1. API Response Time (20)
    add(
        "API Response Time", "PHP REST Endpoints", "High", "1-5 VUs (Baseline)", "testing/performance/scripts/baseline_api.js",
        [
            ("GET /api/forums.php p95 response time under baseline load", "XAMPP local running", "Run 1-5 VUs for 30s hitting forums.php", "p95 < 500ms, p99 < 1000ms"),
            ("GET /api/profile.php?user_id=10 p95 response time", "Test user 10 exists", "Send GET profile requests at 1-5 VUs", "p95 < 300ms"),
            ("GET /api/scan.php?user_id=10 p95 response time", "Test user 10 exists", "Send GET scan requests at 1-5 VUs", "p95 < 350ms"),
            ("GET /api/syllabus_upload.php?user_id=10 p95 response time", "Test user 10 exists", "Send GET syllabus requests", "p95 < 350ms"),
            ("GET /api/past_papers.php?user_id=10 p95 response time", "Test user 10 exists", "Send GET past papers requests", "p95 < 400ms"),
            ("GET /api/saved.php with User-Id header p95 response time", "Test user 10 exists", "Send authenticated GET saved.php", "p95 < 400ms"),
            ("GET /api/schedules.php?type=monday p95 response time", "Test user 10 exists", "Send authenticated GET schedules.php", "p95 < 300ms"),
            ("GET /api/forums.php?id=53 single detail p95 response time", "Forum #53 exists", "Send GET forum detail", "p95 < 350ms"),
            ("GET /api/blueprints.php?id=1 single blueprint p95 latency", "Valid blueprint ID", "Send single-record GET", "p95 < 400ms"),
            ("GET /api/blueprints.php unfiltered list baseline latency", "1800+ rows in DB", "Measure baseline GET (~11 MB payload)", "Record baseline p50/p95/p99 (known bottleneck)"),
            ("POST /login.php valid credentials p95 latency", "Test account seeded", "Send POST login at 1-5 VUs", "p95 < 800ms (bcrypt cost included)"),
            ("POST /login.php invalid password p95 latency", "Test account seeded", "Send wrong password POST", "p95 < 800ms (constant bcrypt work)"),
            ("POST /api/generate_blueprint.php baseline latency", "User 10 has syllabus+paper", "Run controlled 1 VU generation (cleanup after)", "p95 < 1500ms"),
            ("POST /api/forums.php create post baseline latency", "Staging DB", "Run 1 VU create (cleanup after)", "p95 < 500ms"),
            ("POST /api/replies.php add reply baseline latency", "Staging DB", "Run 1 VU reply (cleanup after)", "p95 < 500ms"),
            ("POST /api/scan.php save OCR text baseline latency", "Staging DB", "Run 1 VU insert (cleanup after)", "p95 < 400ms"),
            ("PUT /api/profile.php update profile baseline latency", "Staging DB", "Run 1 VU update", "p95 < 450ms"),
            ("GET /api/predict.php timeout/error latency when ML offline", "Port 8000 offline", "Measure fast-fail latency", "p95 < 6000ms (bounded by curl timeout)"),
            ("GET /api/frequent_questions.php offline fail-fast latency", "Port 8000 offline", "Measure error JSON latency", "p95 < 6000ms"),
            ("GET /api/important_questions.php offline fail-fast latency", "Port 8000 offline", "Measure error JSON latency", "p95 < 6000ms"),
        ],
    )

    # 2. Page Response Time (16)
    add(
        "Page Response Time", "web-app (SPA)", "Medium", "1-5 VUs (Browser/HTTP)", "testing/performance/scripts/page_load.js",
        [
            ("GET /login initial HTML TTFB under 200ms locally", "Vite/Apache serving app", "Fetch /login HTML", "TTFB < 200ms"),
            ("GET /assets/index-*.js transfer latency baseline", "Built dist/", "Fetch main entry chunk", "Transfer < 200ms locally"),
            ("GET /assets/vendor-react-*.js cached load latency", "Built dist/", "Fetch React vendor chunk", "Transfer < 250ms locally"),
            ("GET /assets/index-*.css render-blocking stylesheet load", "Built dist/", "Fetch main CSS chunk", "Transfer < 150ms locally"),
            ("GET /logo.jpeg favicon response time", "Built dist/", "Fetch /logo.jpeg", "HTTP 200 < 100ms"),
            ("Dashboard /dashboard cold load time to interactive", "Authenticated browser", "Measure navigation timing", "DCL < 2000ms"),
            ("Syllabus Scanner /scan lazy route chunk load time", "Authenticated browser", "Navigate /dashboard -> /scan", "Chunk loads < 400ms locally"),
            ("Analyze Papers /analyze lazy route chunk load time", "Authenticated browser", "Navigate to /analyze", "Chunk loads < 400ms locally"),
            ("Blueprint Generator /blueprint/generate chunk load", "Authenticated browser", "Navigate to /blueprint/generate", "Chunk loads < 500ms locally"),
            ("My Blueprints /blueprints render time after data fetch", "Mock/staging list", "Measure UI paint", "No main-thread freeze > 500ms"),
            ("Forum /forum route chunk load and initial list paint", "Authenticated browser", "Navigate to /forum", "Chunk loads < 400ms locally"),
            ("Study Plan /splan route chunk load time", "Authenticated browser", "Navigate to /splan", "Chunk loads < 400ms locally"),
            ("Saved Library /saved route chunk load time", "Authenticated browser", "Navigate to /saved", "Chunk loads < 400ms locally"),
            ("Profile /profile route chunk load time", "Authenticated browser", "Navigate to /profile", "Chunk loads < 400ms locally"),
            ("Settings /settings route chunk load time", "Authenticated browser", "Navigate to /settings", "Chunk loads < 300ms locally"),
            ("ML Bridge /ml-insights route chunk load time", "Authenticated browser", "Navigate to /ml-insights", "Chunk loads < 400ms locally"),
        ],
    )

    # 3. Concurrent Users (18)
    add(
        "Concurrent Users", "PHP + MariaDB", "High", "5 -> 10 -> 25 -> 50 VUs", "testing/performance/scripts/ramping_users.js",
        [
            ("5 simulated VUs reading forums and profiles concurrently", "Local XAMPP", "Ramp 0->5 VUs over 30s", "Error rate 0%, p95 < 600ms"),
            ("10 simulated VUs browsing dashboard API fan-out", "Local XAMPP", "Hold 10 VUs for 60s", "Error rate < 1%, p95 < 800ms"),
            ("15 simulated VUs across forums, saved, schedules", "Local XAMPP", "Hold 15 VUs for 60s", "Error rate < 1%"),
            ("20 simulated VUs reading profile + scans concurrently", "Staging env", "Hold 20 VUs for 60s", "Error rate < 1%"),
            ("25 simulated VUs executing mixed read workflow", "Staging env", "Ramp 10->25 VUs over 60s", "Error rate < 2%"),
            ("30 simulated VUs reading forum details (view_count writes)", "Staging env", "Hold 30 VUs for 60s", "No DB deadlocks"),
            ("40 simulated VUs reading schedules and saved items", "Staging env", "Hold 40 VUs for 60s", "Error rate < 2%"),
            ("50 simulated VUs mixed read-heavy exam-eve simulation", "Staging env ONLY", "Ramp 0->50 VUs gently", "Document p95, RPS, and error %"),
            ("Concurrent dashboard load (6 parallel requests per VU x 5 VUs)", "Local XAMPP", "Simulate 30 simultaneous requests", "Zero Apache worker drops"),
            ("Concurrent forum reads while 1 VU posts a reply", "Staging env", "Mix readers & writer", "Reader latencies stay stable"),
            ("Concurrent avatar downloads for 10 VUs", "Avatar file exists", "Fetch avatar image concurrently", "Zero 500/404 responses"),
            ("Concurrent PDF downloads for 10 VUs", "Generated PDF exists", "Fetch PDF concurrently", "Full bytes received cleanly"),
            ("Concurrent login attempts by 5 distinct simulated VUs", "5 test users", "Simultaneous POST login.php", "All succeed without lock contention"),
            ("Concurrent login attempts by 10 simulated VUs", "Staging env", "Measure bcrypt CPU impact", "Document CPU utilization vs RPS"),
            ("Concurrent syllabus GET by 20 VUs", "Staging env", "Hit syllabus_upload.php GET", "Error rate < 1%"),
            ("Concurrent past paper GET by 20 VUs", "Staging env", "Hit past_papers.php GET", "Error rate < 1%"),
            ("Verify zero HTTP 5xx under 10 concurrent VUs", "Local XAMPP", "Inspect status distribution", "0 responses >= 500"),
            ("Distinguish simulated VUs from registered user count in report", "Test report review", "Record VU count vs DB users=22", "Clearly labeled in summary output"),
        ],
    )

    # 4. Authentication Load (16)
    add(
        "Authentication Load", "login.php / change_password.php", "High", "2 -> 10 -> 20 VUs", "testing/performance/scripts/auth_load.js",
        [
            ("Baseline 1 VU login throughput and bcrypt latency", "1 test account", "Sequential login calls for 30s", "Measure max req/s per worker"),
            ("5 VUs repeated valid login calls", "Test accounts", "Hold 5 VUs for 30s", "Error rate 0%"),
            ("10 VUs valid login ramp-up", "Staging env", "Ramp 0->10 VUs over 30s", "p95 < 1500ms"),
            ("20 VUs login wave (exam start simulation)", "Staging env ONLY", "Ramp 0->20 VUs over 60s", "Error rate < 2%"),
            ("Wrong-password login load timing parity", "Staging env", "5 VUs invalid passwords", "Comparable bcrypt latency to valid login"),
            ("Non-existent email login load latency", "Staging env", "5 VUs unknown emails", "Fast DB index lookup, 0 errors"),
            ("Malformed JSON login payload under 10 VUs", "Local XAMPP", "Send invalid syntax safely", "Clean JSON error, 0 PHP crashes"),
            ("Missing field login payload under 10 VUs", "Local XAMPP", "Send empty body", "Clean error JSON, 0 warnings"),
            ("Profile hydration immediately following login (2-step flow)", "5 VUs", "login.php -> profile.php", "Combined p95 < 1200ms"),
            ("Login + dashboard 6-API burst per VU", "5 VUs", "Chain login -> 6 GETs", "All 7 calls succeed cleanly"),
            ("Change password bcrypt cost latency at 1 VU", "Dedicated test user", "Single controlled update + revert", "Latency < 1000ms"),
            ("Change password 401 rejection latency at 5 VUs", "Dedicated test user", "Wrong current password", "Clean 401 JSON under 800ms"),
            ("CPU saturation curve during bcrypt verification", "Staging env", "Observe CPU at 1, 5, 10, 20 VUs", "Document CPU ceiling"),
            ("No MySQL connection leak during auth burst", "Local XAMPP", "Inspect Threads_connected after run", "Connections return to baseline"),
            ("Verify login.php closes mysqli connection cleanly", "Inspect source", "Run 100 logins and check connections", "No hanging connections"),
            ("Document auth endpoint rate-limit recommendation", "Post-test review", "Analyze observed login RPS", "Recommend throttling threshold"),
        ],
    )

    # 5. Registration Load (14)
    add(
        "Registration Load", "signup.php", "Medium", "1 -> 5 -> 10 VUs (Staging)", "testing/performance/scripts/auth_load.js",
        [
            ("Baseline 1 VU synthetic signup latency", "Staging DB", "Create 1 synthetic user (cleanup)", "HTTP 201 < 900ms"),
            ("5 VUs duplicate-email 409 conflict throughput", "Existing email", "Send duplicate check safely", "HTTP 409 < 250ms, 0 DB bloat"),
            ("10 VUs validation-error 400 throughput", "Empty payloads", "Trigger validation path", "HTTP 400 < 150ms"),
            ("5 VUs synthetic unique signup burst (cleanup required)", "Staging DB ONLY", "Create unique qa_* emails", "All return 201 cleanly"),
            ("10 VUs signup ramp with bcrypt hash load", "Staging DB ONLY", "Ramp 0->10 VUs gently", "0 deadlocks or duplicate inserts"),
            ("Email uniqueness check query latency under load", "Staging DB", "Measure SELECT id WHERE email=?", "p95 < 100ms"),
            ("Race-condition duplicate email check (2 VUs same email)", "Staging DB ONLY", "Send identical email simultaneously", "At most 1 succeeds, other 409/error"),
            ("Invalid JSON body handling under 5 VUs", "Local XAMPP", "Send malformed JSON", "Returns HTTP 400 cleanly"),
            ("Signup with long institution/dept strings (200 chars)", "Staging DB ONLY", "Measure insert latency", "No truncation error or timeout"),
            ("Signup form-urlencoded vs JSON payload latency parity", "Staging DB ONLY", "Compare both formats", "Comparable latency"),
            ("Signup DB connection cleanup after burst", "Staging DB", "Check Threads_connected", "Returns to baseline"),
            ("Zero orphan user_profiles rows after signup", "Staging DB", "Verify schema state", "Consistent table counts"),
            ("Cleanup verification removes all synthetic qa_* accounts", "Post-test", "Delete qa_* test users", "Production/dev rows untouched"),
            ("Document recommendation for UNIQUE constraint on users.email", "Schema review", "Inspect users table index", "Verify unique index exists"),
        ],
    )

    # 6. Database Query Performance (18)
    add(
        "Database Query Performance", "MariaDB (lathika)", "High", "1-10 VUs / EXPLAIN", "testing/performance/scripts/db_read_profile.js",
        [
            ("EXPLAIN SELECT on forums list join with users & subqueries", "DB access", "Run EXPLAIN on forums.php query", "Check index usage & filesort"),
            ("EXPLAIN SELECT on single forum detail + replies", "DB access", "Run EXPLAIN on forum detail", "Uses PRIMARY/forum_id index"),
            ("EXPLAIN SELECT on saved_items LEFT JOIN 3 tables", "DB access", "Run EXPLAIN on saved.php query", "Check join plan & row scan"),
            ("EXPLAIN SELECT on blueprints ORDER BY created_at DESC", "DB access", "Run EXPLAIN on blueprints list", "Document full scan on 1800+ rows"),
            ("EXPLAIN SELECT on syllabus WHERE user_id=? ORDER BY uploaded_at", "DB access", "Run EXPLAIN on syllabus query", "Verify user_id index"),
            ("EXPLAIN SELECT on past_papers WHERE user_id=? ORDER BY uploaded_at", "DB access", "Run EXPLAIN on past papers", "Verify user_id index"),
            ("EXPLAIN SELECT on scanned_texts WHERE user_id=?", "DB access", "Run EXPLAIN on scan query", "Verify user_id index"),
            ("EXPLAIN SELECT on user_profiles LEFT JOIN from users", "DB access", "Run EXPLAIN on profile query", "Uses PK + unique user_id"),
            ("EXPLAIN SELECT on user_schedules lookup by (user_id, type)", "DB access", "Run EXPLAIN on schedules query", "Uses composite unique index"),
            ("Measure InnoDB buffer pool hit ratio under read load", "DB running", "Check SHOW STATUS Innodb_buffer_pool_*", "Record hit ratio"),
            ("Measure slow query count (>500ms) during baseline", "DB running", "Review query durations", "Zero unexpected slow queries"),
            ("Measure view_count UPDATE contention on hot forum post", "Staging DB", "10 VUs GET /api/forums.php?id=53", "No lock wait timeout"),
            ("Measure forum_likes trigger overhead on toggle", "Staging DB", "Toggle like repeatedly (revert)", "Latency < 150ms"),
            ("Measure blueprints table size on disk (blueprints.ibd)", "DB files", "Inspect ~24 MB table growth", "Document archival/pagination need"),
            ("Measure generate_blueprint.php latest syllabus/paper query", "DB access", "EXPLAIN LIMIT 1 query", "Fast indexed retrieval"),
            ("Verify zero table-level locks (InnoDB row locking)", "DB running", "Check SHOW TABLE STATUS Engine", "All app tables use InnoDB"),
            ("Document MariaDB 16MB innodb_buffer_pool_size bottleneck", "my.ini review", "Note XAMPP default 16M vs ~24M blueprints.ibd", "Document tuning recommendation"),
            ("Document MariaDB 1MB max_allowed_packet constraint", "my.ini review", "Check my.ini max_allowed_packet", "Flag for large blueprint inserts"),
        ],
    )

    # 7. Core Application Workflows (22)
    add(
        "Core Application Workflows", "End-to-End Student Journeys", "High", "1 -> 5 -> 10 VUs", "testing/performance/scripts/workflow_journey.js",
        [
            ("Journey: Dashboard 6-endpoint parallel fan-out latency", "User 10", "Fire profile+scan+syllabus+papers+saved+forums", "Total fan-out < 1000ms"),
            ("Journey: Login -> Dashboard -> Profile total time", "User 10", "Run chained calls", "Total < 1500ms"),
            ("Journey: Browse Forum list -> open detail -> return", "5 VUs", "Chain list + detail GETs", "Total < 800ms"),
            ("Journey: Open Saved Library -> filter types client-side", "5 VUs", "GET saved.php + client filter", "API < 400ms"),
            ("Journey: Open Study Plan -> fetch Monday..Sunday", "5 VUs", "Fetch 7 day schedule types", "Total < 1200ms"),
            ("Journey: Scan Hub -> load syllabi + scans", "5 VUs", "Parallel GET syllabus + scan", "Total < 700ms"),
            ("Journey: Analyze Papers -> load existing papers", "5 VUs", "GET past_papers.php", "p95 < 400ms"),
            ("Journey: Generate Blueprint single execution timing", "Staging user", "POST generate_blueprint.php (cleanup)", "Completion < 1500ms"),
            ("Journey: Generate Blueprint followed by PDF save", "Staging user", "POST generate + multipart PDF", "Total < 3000ms"),
            ("Journey: Create Blueprint -> Read -> Update -> Delete", "Staging user", "Full CRUD cycle timing", "Each op < 500ms"),
            ("Journey: Create Forum post -> Reply -> Like -> Verify", "Staging user", "Full discussion cycle", "Total < 1500ms"),
            ("Journey: Save OCR scan -> List -> Edit scan", "Staging user", "Full scan cycle", "Total < 1200ms"),
            ("Journey: Edit Profile -> Re-read Profile", "Staging user", "PUT + GET profile.php", "Total < 700ms"),
            ("Journey: Blueprint generation regex extraction CPU timing", "Large OCR text", "Test 10KB combined syllabus+paper", "Completes < 2000ms"),
            ("Journey: Browser Tesseract.js OCR single-page timing", "Browser test", "Measure OCR on sample PNG", "Document wall-clock seconds"),
            ("Journey: Browser pdf.js text extraction (5-page PDF)", "Browser test", "Measure extraction time", "Document seconds"),
            ("Journey: Browser jsPDF generation latency (long blueprint)", "Browser test", "Export 50 predicted questions", "PDF builds < 2000ms"),
            ("Journey: Debounced Forum search client latency", "50 mock posts", "Type 10 chars rapidly", "Zero frame drops"),
            ("Journey: Debounced Blueprints search client latency", "100 mock rows", "Type search query", "Smooth filtering < 100ms"),
            ("Journey: DataManagement 3-endpoint Promise.allSettled", "5 VUs", "Load scan+syllabus+papers", "Total < 900ms"),
            ("Journey: Dark/light theme toggle paint latency", "Browser test", "Toggle theme button", "No layout thrash > 100ms"),
            ("Journey: Route transition latency across 10 SPA pages", "Browser test", "Navigate sequentially", "Each route renders < 400ms"),
        ],
    )

    # 8. Throughput (16)
    add(
        "Throughput", "Requests Per Second (RPS)", "Medium", "5 -> 25 VUs", "testing/performance/scripts/ramping_users.js",
        [
            ("Peak RPS on GET /api/forums.php at 5 VUs", "Local XAMPP", "30s sustained run", "Record actual req/s"),
            ("Peak RPS on GET /api/forums.php at 15 VUs", "Staging env", "60s sustained run", "Record req/s saturation curve"),
            ("Peak RPS on GET /api/profile.php?user_id=10", "Local XAMPP", "30s sustained run", "Record actual req/s"),
            ("Peak RPS on GET /api/scan.php?user_id=10", "Local XAMPP", "30s sustained run", "Record actual req/s"),
            ("Peak RPS on GET /api/saved.php", "Local XAMPP", "30s sustained run", "Record actual req/s"),
            ("Peak RPS on GET /api/schedules.php?type=monday", "Local XAMPP", "30s sustained run", "Record actual req/s"),
            ("Peak RPS on static /login HTML asset", "Vite/Apache", "30s sustained run", "Record static req/s"),
            ("Peak RPS on hashed JS vendor chunk", "Built dist/", "30s sustained run", "Record bytes/s & req/s"),
            ("Aggregate RPS across mixed student read scenario", "Staging env", "60s run", "Document steady-state RPS"),
            ("Write RPS ceiling on POST /api/scan.php", "Staging DB ONLY", "Controlled 5 VUs (cleanup)", "Document safe write RPS"),
            ("Throughput comparison: Apache keep-alive ON vs OFF", "Staging Apache", "Compare req/s", "Document keep-alive benefit"),
            ("Throughput impact of gzip/brotli on /api/blueprints.php", "Apache mod_deflate", "Compare raw 11 MB vs compressed", "Measure bandwidth reduction"),
            ("Throughput degradation check across 3 consecutive runs", "Local XAMPP", "Run baseline 3 times", "Variance < 15%"),
            ("Single-record vs full-list blueprints throughput ratio", "Local XAMPP", "Compare ?id= vs unfiltered list", "Quantify pagination ROI"),
            ("ML bridge fast-fail throughput when port 8000 down", "Local XAMPP", "Low 2 VU probe", "Document worker occupancy"),
            ("Bytes/sec network throughput saturation estimate", "Local XAMPP", "Inspect data_received metric", "Verify loopback vs LAN limit"),
        ],
    )

    # 9. Error Rates (16)
    add(
        "Error Rates", "Reliability Thresholds", "High", "1 -> 50 VUs", "testing/performance/scripts/ramping_users.js",
        [
            ("HTTP error rate < 0.1% at 5 VUs baseline", "Local XAMPP", "Run baseline_api.js", "http_req_failed rate < 0.001"),
            ("HTTP error rate < 1% at 15 VUs read load", "Staging env", "Run ramping_users.js", "http_req_failed rate < 0.01"),
            ("HTTP error rate < 2% at 25 VUs mixed load", "Staging env", "Run ramping_users.js", "http_req_failed rate < 0.02"),
            ("Zero unexpected HTTP 500 errors under baseline", "Local XAMPP", "Filter status == 500", "Count == 0"),
            ("Zero HTTP 502/503/504 errors under moderate load", "Staging env", "Filter 5xx statuses", "Count == 0"),
            ("Zero connection reset / EOF errors at 10 VUs", "Local XAMPP", "Inspect k6 error logs", "Count == 0"),
            ("Zero TLS handshake failures on HTTPS staging", "HTTPS staging", "Run baseline over TLS", "Count == 0"),
            ("Expected 401/400/404 validation calls tracked separately", "Negative load test", "Use k6 expectedStatuses", "Separates true faults from expected codes"),
            ("Zero PHP fatal HTML responses disguised as HTTP 200", "All API checks", "Check Content-Type includes json", "100% valid JSON bodies"),
            ("Zero JSON parse failures across all k6 checks", "All API checks", "Validate JSON.parse(r.body)", "100% parse success"),
            ("Zero MariaDB 'Too many connections' errors", "Staging env", "Monitor error bodies", "Count == 0"),
            ("Zero MariaDB 'Lock wait timeout' errors", "Staging env", "Mixed read/write test", "Count == 0"),
            ("Zero PHP memory_limit exhaustion errors", "Especially blueprints.php", "Monitor response bodies", "Count == 0"),
            ("Zero PHP max_execution_time timeouts", "Upload/generate tests", "Monitor duration < 30s", "Count == 0"),
            ("Graceful error rate verification when ML port 8000 offline", "Local XAMPP", "Hit predict.php", "100% valid error JSON, 0 crashes"),
            ("Error rate drops back to 0% immediately post-spike", "Recovery phase", "Cool down to 2 VUs", "0% error rate in cooldown"),
        ],
    )

    # 10. Resource Consumption (16)
    add(
        "Resource Consumption", "Apache / MariaDB / Browser", "Medium", "Baseline -> Moderate", "testing/performance/README.md",
        [
            ("Monitor httpd.exe CPU % during 10 VU baseline", "Task Manager / PerfMon", "Record idle vs peak CPU", "Document headroom"),
            ("Monitor httpd.exe RAM MB during 10 VU baseline", "Task Manager / PerfMon", "Record memory usage", "No unbounded growth"),
            ("Monitor mysqld.exe CPU % during read load", "Task Manager / PerfMon", "Record idle vs peak CPU", "Document CPU utilization"),
            ("Monitor mysqld.exe RAM MB during blueprints read", "Task Manager / PerfMon", "Record memory usage", "Stable memory footprint"),
            ("Monitor disk I/O during upload/PDF tests", "Staging host", "Observe disk queue length", "No sustained I/O stall"),
            ("Monitor free disk space impact of uploads/ folder", "Local XAMPP", "Measure uploads directory growth", "Document retention/cleanup policy"),
            ("Monitor PHP memory usage serving 11 MB blueprints.php", "Local XAMPP", "Measure single request peak", "Document vs php.ini memory_limit"),
            ("Monitor k6 generator host CPU/RAM stays < 70%", "Load client", "Verify test runner isn't bottleneck", "Validates unbiased results"),
            ("Monitor Chrome heap memory on /dashboard (5 reloads)", "Browser DevTools", "Check JS heap trend", "No continuous leak"),
            ("Monitor Chrome heap memory on /blueprint/generate", "Browser DevTools", "Regenerate 5 times", "Heap stabilizes after GC"),
            ("Monitor Tesseract.js Web Worker memory during OCR", "Browser DevTools", "Scan sample image", "Worker terminates/frees memory"),
            ("Monitor pdf.js Web Worker memory on multi-page PDF", "Browser DevTools", "Extract 5-page PDF", "No tab crash"),
            ("Monitor Android PSS memory during bottom nav loop", "Android Studio Profiler", "Cycle tabs 20 times", "Memory plateaus"),
            ("Monitor Android battery/camera thermal on CameraActivity", "Physical device", "Keep preview open 2 min", "No excessive drain/crash"),
            ("Monitor network bandwidth per full dashboard load", "Browser Network tab", "Measure cold & warm transfer", "Document KB transferred"),
            ("Verify zero zombie mysqld/node processes after test", "Post-test OS check", "Inspect process list", "Clean shutdown"),
        ],
    )

    # 11. Stress Testing (16)
    add(
        "Stress Testing", "Gradual Step-Up (Staging Only)", "Medium", "5 -> 15 -> 30 -> 50 -> 75 VUs", "testing/performance/scripts/stress_staged.js",
        [
            ("Step 1 (5 VUs, 30s) baseline stability confirmation", "Staging ONLY", "Manual trigger required", "0% error"),
            ("Step 2 (15 VUs, 30s) light stress check", "Staging ONLY", "Continue if step 1 healthy", "< 1% error"),
            ("Step 3 (30 VUs, 30s) moderate stress check", "Staging ONLY", "Observe latency knee", "Record p95 jump"),
            ("Step 4 (50 VUs, 30s) high stress check", "Staging ONLY", "Observe Apache/DB limits", "Document breaking signals"),
            ("Step 5 (75 VUs, 30s) upper controlled cap", "Staging ONLY, opt-in", "Stop immediately if >10% error", "Identify capacity ceiling"),
            ("Abort threshold safety triggers automatically on overload", "k6 thresholds", "Set abortOnFail where configured", "Prevents host lockup"),
            ("Identify exact VU level where p95 exceeds 1000ms", "Post-run analysis", "Inspect stage metrics", "Document SLA threshold VU"),
            ("Identify exact VU level where p95 exceeds 2000ms", "Post-run analysis", "Inspect stage metrics", "Document degraded threshold VU"),
            ("Identify exact VU level where first HTTP 5xx occurs", "Post-run analysis", "Inspect error timeline", "Document failure onset"),
            ("Verify MariaDB survives controlled stress without crash", "Staging ONLY", "Check mysqld PID post-stress", "Process stays healthy"),
            ("Verify Apache survives controlled stress without crash", "Staging ONLY", "Check httpd PID post-stress", "Process stays healthy"),
            ("Verify stress test never runs automatically on git push", "CI workflow check", "Verify workflow_dispatch only", "Safe CI default"),
            ("Verify InnoDB error log clean after stress test", "Staging DB", "Inspect mysql_error.log", "No new corruption errors"),
            ("Document CPU vs I/O vs Memory bottleneck classification", "Post-run report", "Correlate metrics", "Clear root-cause category"),
            ("Document horizontal vs vertical scaling recommendation", "Post-run report", "Based on bottleneck data", "Actionable architecture advice"),
            ("Verify graceful rollback/cooldown after peak stage", "Cooldown 30s @ 2 VUs", "Check recovery metrics", "Latency returns near baseline"),
        ],
    )

    # 12. Spike Testing (16)
    add(
        "Spike Testing", "Burst Traffic (Staging Only)", "Medium", "2 -> 30 -> 2 VUs", "testing/performance/scripts/spike_controlled.js",
        [
            ("Exam-bell burst: 2->20 VUs over 5s on /api/forums.php", "Staging ONLY", "Manual spike test", "Observe latency spike & recovery"),
            ("Exam-bell burst: 2->30 VUs over 5s read mix", "Staging ONLY", "Manual spike test", "Record max p95 and error %"),
            ("Login burst: 1->15 VUs sudden authentication wave", "Staging ONLY", "Manual spike test", "Measure queue delay"),
            ("Dashboard burst: 5 VUs reload /dashboard simultaneously", "Local/Staging", "30 simultaneous GETs", "Zero dropped requests"),
            ("Sudden drop 30->2 VUs cooldown response recovery", "Staging ONLY", "Hold 2 VUs for 30s post-spike", "p95 returns to baseline"),
            ("Double-spike resilience (two 20-VU bursts 30s apart)", "Staging ONLY", "Observe second spike behavior", "No cumulative degradation"),
            ("Static asset burst on /login (30 VUs)", "Staging ONLY", "Fetch HTML/CSS/JS burst", "Near-0% errors"),
            ("Saved library sudden burst (20 VUs)", "Staging ONLY", "Hit saved.php concurrently", "Record peak latency"),
            ("Schedules burst (20 VUs)", "Staging ONLY", "Hit schedules.php concurrently", "Record peak latency"),
            ("Verify zero stuck PHP workers after spike", "Staging ONLY", "Check Apache status/processes", "Workers free up cleanly"),
            ("Verify zero leftover DB locks after spike", "Staging ONLY", "Check SHOW PROCESSLIST", "No long-running locked queries"),
            ("Verify HTTP keep-alive handles spike socket churn", "Staging ONLY", "Inspect TIME_WAIT sockets", "Normal TCP recycling"),
            ("Verify ML bridge timeout prevents spike cascading failure", "Port 8000 offline", "5 VU burst on predict.php", "Other APIs stay fast"),
            ("Compare spike latency with steady-state latency", "Post-run analysis", "Calculate spike ratio", "Document variance"),
            ("Verify alert/monitoring thresholds triggered appropriately", "Report check", "Evaluate k6 thresholds", "Clear pass/fail indicator"),
            ("Ensure spike test strictly manual workflow_dispatch", "CI check", "Verify performance-testing.yml", "Never auto-runs on PR"),
        ],
    )

    # 13. Endurance Testing (14)
    add(
        "Endurance Testing", "Soak Stability (Staging Only)", "Low", "5 VUs x 15-30 min", "testing/performance/scripts/soak_controlled.js",
        [
            ("15-minute soak test at 5 VUs mixed read workload", "Staging ONLY", "Manual soak run", "Zero error drift over time"),
            ("30-minute soak test at 5 VUs (opt-in extended)", "Staging ONLY", "Manual extended run", "p95 minute 30 ≈ minute 5"),
            ("Check latency drift slope (start vs end p95)", "Soak output", "Compare first 20% vs last 20%", "Drift < 20%"),
            ("Check httpd.exe memory stability across soak", "Staging host", "Sample RAM every 60s", "No linear memory leak"),
            ("Check mysqld.exe memory stability across soak", "Staging host", "Sample RAM every 60s", "Stable buffer usage"),
            ("Check MySQL Threads_connected stability across soak", "Staging DB", "Sample every 60s", "No connection leak"),
            ("Check disk log growth (Apache access/error logs)", "Staging host", "Compare start/end log size", "Bounded growth"),
            ("Check MariaDB error log for new warnings during soak", "Staging DB", "Diff mysql_error.log", "Zero new errors"),
            ("Check k6 runner stability across full soak duration", "Load runner", "Verify zero runner errors", "Clean summary emitted"),
            ("Check browser tab stability left open 30 minutes", "Chrome", "Open /dashboard idle + refresh", "Zero crash or blank screen"),
            ("Check Toast timer leak absence over repeated actions", "Browser", "Trigger 20 toasts across soak", "Stable JS heap"),
            ("Check localStorage size stays bounded over soak", "Browser", "Submit 30 ML queries", "History capped at 20 items"),
            ("Check temp file cleanup in PHP upload directories", "Staging host", "Inspect /tmp & uploads/", "No orphaned temp files"),
            ("Document nightly staging soak schedule recommendation", "Ops docs", "Schedule recommendation", "Documented in README"),
        ],
    )

    # 14. Recovery Testing (14)
    add(
        "Recovery Testing", "Fault Injection & Restart", "High", "1-5 VUs", "testing/performance/README.md",
        [
            ("Web app recovery after temporary MariaDB restart", "Local XAMPP", "Stop DB -> verify clear error -> start DB -> retry", "Clean DB error shown; recovers immediately"),
            ("Web app recovery after temporary Apache restart", "Local XAMPP", "Stop Apache -> verify error -> start Apache", "Recovers without clearing login"),
            ("Blueprint generation recovery after DB restart", "Local XAMPP", "Retry /blueprint/generate after restart", "Returns valid JSON blueprint"),
            ("Dashboard Retry button recovers after transient 500", "Playwright/Staging", "Fail once -> succeed on Retry", "Error banner clears cleanly"),
            ("ML Insights Retry recovers when port 8000 starts later", "Staging", "Start mock ML API -> click Retry", "Returns live JSON response"),
            ("MariaDB startup recovery verification after clean stop", "Local XAMPP", "Restart mysqld cleanly", "CHECK TABLE QUICK passes"),
            ("MariaDB backup restore procedure time-to-recover (RTO)", "Backup verified", "Document backup folder restore steps", "RTO steps verified"),
            ("Zero corrupted Aria system tables after clean restart", "Local XAMPP", "Run aria_chk.exe -c", "Exit code 0"),
            ("App recovery after client network disconnect/reconnect", "Browser offline toggle", "Toggle offline -> online -> refresh", "Data reloads cleanly"),
            ("Android recovery after host IP change/server restart", "Device/emulator", "Restart server -> retry", "No crash, retry succeeds"),
            ("Post-spike latency recovery within 30 seconds", "Staging ONLY", "Cooldown after spike", "p95 returns to baseline"),
            ("File upload recovery after canceled/aborted upload", "Local XAMPP", "Abort mid-upload -> upload again", "Second upload succeeds"),
            ("Recovery from invalid stored blueprint_user_id", "Browser", "Corrupt localStorage -> reload", "Redirects cleanly to /login"),
            ("Document automated healthcheck endpoint recommendation", "Architecture", "Suggest GET /api/health.php", "Enables faster uptime detection"),
        ],
    )

    # 15. Scalability (16)
    add(
        "Scalability", "Growth Projections", "Medium", "Analytical + Staged", "testing/performance/README.md",
        [
            ("Model DB growth for 100 users x 10 blueprints each", "Current ~24MB/1800 rows", "Estimate blueprints.ibd size", "Document storage projection"),
            ("Model DB growth for 1,000 users x 20 blueprints", "Extrapolate", "Estimate table & backup size", "Document migration trigger"),
            ("Model uploads/ disk growth for 1,000 students (5 PDFs each)", "Average PDF size", "Compute GB footprint", "Recommend object storage (S3/GCS)"),
            ("Evaluate impact of adding user_id filter to blueprints.php", "11 MB -> ~50 KB", "Compute bandwidth savings", ">99% reduction estimated"),
            ("Evaluate impact of pagination (page_size=20) on forums.php", "100x growth model", "Estimate query cost", "Constant O(20) response size"),
            ("Evaluate Apache prefork/worker MPM limits on Windows", "httpd config", "Inspect ThreadsPerChild", "Document concurrency cap"),
            ("Evaluate moving from XAMPP local to Nginx + PHP-FPM", "Architecture review", "Document scalability gain", "Higher RPS & lower RAM"),
            ("Evaluate MariaDB 10.4 -> 10.11/11.4 LTS upgrade path", "DB lifecycle", "Document perf & security gain", "Supported LTS engine"),
            ("Evaluate CDN hosting for web-app/dist static assets", "Build output", "Measure offload potential", "Static traffic offloaded"),
            ("Evaluate stateless JWT/Redis sessions for multi-node API", "Architecture review", "Document horizontal scaling path", "Eliminates local sticky state"),
            ("Evaluate async queue for ML predictions & PDF generation", "Architecture review", "Decouple long-running tasks", "Protects PHP worker pool"),
            ("Evaluate composite index (user_id, created_at) on blueprints", "Schema review", "Estimate speedup", "Eliminates filesort"),
            ("Evaluate composite index (user_id, uploaded_at) on syllabus/papers", "Schema review", "Estimate speedup", "Fast latest-row lookup"),
            ("Evaluate read-replica strategy for heavy read traffic", "Growth model", "Document trigger threshold", "Read scaling blueprint"),
            ("Evaluate gzip/brotli compression on API JSON payloads", "Response analysis", "Estimate text compression ~80%", "Major mobile bandwidth win"),
            ("Document capacity planning table (10 / 100 / 1,000 / 10,000 users)", "Architecture doc", "Summarize estimates", "Included in testing docs"),
        ],
    )

    # 16. Large Payload Handling (18)
    add(
        "Large Payload Handling", "blueprints.php / Uploads / OCR", "High", "1-5 VUs", "testing/performance/scripts/large_payload.js",
        [
            ("GET /api/blueprints.php full ~11.1 MB payload latency (1 VU)", "Live DB", "Measure download & parse time", "Record exact MB & ms"),
            ("GET /api/blueprints.php full payload at 3 concurrent VUs", "Staging/Local", "Measure 3x 11 MB burst", "Observe memory & latency impact"),
            ("Browser JSON.parse timing on 11 MB blueprints payload", "Browser test", "Open /blueprints with real data", "Measure parse & render blocking ms"),
            ("Upload 1 MB PDF to syllabus_upload.php latency", "Staging DB", "Controlled upload + cleanup", "Succeeds < 3000ms"),
            ("Upload 5 MB PDF to syllabus_upload.php latency", "Staging DB", "Check vs php.ini limits", "Succeeds or clear size error"),
            ("Upload 5 MB image to upload_profile_image.php rejection/limit", "Web app", "Client blocks > 5 MB", "Fast client-side rejection"),
            ("Upload 2 MB PNG avatar latency", "Staging DB", "Controlled upload + cleanup", "Succeeds < 2500ms"),
            ("Upload 50 KB OCR text to POST /api/scan.php", "Staging DB", "Controlled insert + cleanup", "Succeeds < 800ms"),
            ("Upload 100 KB combined OCR text to past_papers.php", "Staging DB", "Controlled insert + cleanup", "Succeeds < 1500ms"),
            ("Generate blueprint from 50 KB combined text", "Staging DB", "Measure PHP regex time", "Completes < 3000ms"),
            ("Export jsPDF from large predicted question list (100 items)", "Browser", "Click Export & Save PDF", "Multi-page PDF builds cleanly"),
            ("Upload 2 MB generated PDF via upload_generated_pdf.php", "Staging DB", "Controlled upload + cleanup", "Succeeds < 4000ms"),
            ("Verify php.ini upload_max_filesize and post_max_size", "Local XAMPP", "Inspect php.ini limits", "Document exact MB limits"),
            ("Verify Apache LimitRequestBody / timeout handling", "Local XAMPP", "Check config", "Document behavior"),
            ("Forum post with 10 KB body content latency", "Staging DB", "Insert + read + cleanup", "Succeeds < 600ms"),
            ("Forum detail with 50 replies payload latency", "Staging DB", "Measure JSON size & p95", "Renders cleanly < 800ms"),
            ("Saved library with 50 items payload latency", "Staging DB", "Measure JOIN response time", "p95 < 600ms"),
            ("Verify Axios 60s upload timeout accommodates slow links", "Inspect uploadService.ts", "Confirm timeout: 60000", "Confirmed in source"),
        ],
    )

    # 17. Connection Limits (16)
    add(
        "Connection Limits", "Apache / MariaDB / Vite", "Medium", "Controlled Steps", "testing/performance/scripts/ramping_users.js",
        [
            ("Verify MariaDB max_connections setting value", "Local DB", "Run SHOW VARIABLES LIKE 'max_connections'", "Document default (151)"),
            ("Verify MariaDB max_used_connections after baseline", "Local DB", "Check status variable", "Low utilization under baseline"),
            ("Verify PHP uses non-persistent mysqli connections cleanly", "Inspect config.php", "Confirm standard new mysqli", "No stale persistent pool"),
            ("Verify duplicate new mysqli in PHP endpoints documented", "forums/saved/signup/scan", "Some scripts open a 2nd connection", "Document cleanup opportunity"),
            ("Verify TCP TIME_WAIT socket behavior under 10 VUs", "OS netstat", "Inspect sockets during run", "Normal port reuse"),
            ("Verify Vite dev proxy handles 20 concurrent API calls", "Local dev", "Parallel dashboard loads", "Zero ECONNRESET errors"),
            ("Verify HTTP Keep-Alive reused across k6 iterations", "k6 output", "Check iteration reuse", "Avoids excessive handshakes"),
            ("Verify curl connection timeout (5s) in ML bridge", "Inspect predict.php", "Confirm CURLOPT_CONNECTTIMEOUT", "Confirmed 5s"),
            ("Verify curl total timeout (10s) in ML bridge", "Inspect predict.php", "Confirm CURLOPT_TIMEOUT", "Confirmed 10s"),
            ("Verify Axios default timeout (30s) in apiClient.ts", "Inspect apiClient.ts", "Confirm timeout: 30000", "Confirmed 30s"),
            ("Verify OkHttp default timeouts documented for Android", "Inspect RetrofitClient.java", "10s default connect/read/write", "Document tuning if needed"),
            ("Verify Apache KeepAliveTimeout setting in XAMPP", "Apache headers", "Observed timeout=5, max=100", "Verified in HTTP headers"),
            ("Verify connection behavior when Apache max workers hit", "Staging ONLY", "Observe queueing delay", "Document queuing curve"),
            ("Verify graceful DB close on error exit paths", "PHP review", "Check exit after failed query", "PHP frees resources at request end"),
            ("Verify zero leaked WebRTC camera streams after unmount", "Browser", "Leave /scan/camera", "Media tracks stopped cleanly"),
            ("Verify graceful connection teardown on k6 stop (Ctrl+C)", "k6 run", "Interrupt mid-run", "Zero hung server connections"),
        ],
    )

    # 18. Bottleneck Identification (18)
    add(
        "Bottleneck Identification", "Profiling & Optimization Backlog", "High", "Analysis", "testing/performance/README.md",
        [
            ("Quantify impact of unfiltered GET /api/blueprints.php (~11.1 MB)", "Live metric", "Measure vs filtered endpoint", "Top Priority #1 backend bottleneck"),
            ("Quantify cost of correlated replies subquery in forums.php", "SQL review", "Inspect (SELECT COUNT(*) FROM replies...)", "Consider GROUP BY/index optimization"),
            ("Quantify cost of duplicate mysqli connection creation in PHP", "PHP review", "Check scripts calling new mysqli after config.php", "Double handshake overhead"),
            ("Quantify MariaDB default 16 MB buffer pool vs 24 MB blueprints.ibd", "my.ini review", "Compare sizes", "Causes unnecessary disk reads"),
            ("Quantify synchronous bcrypt cost on login.php throughput", "Bench data", "Measure CPU ms per verify", "Expected security tradeoff"),
            ("Quantify Vite initial bundle gzipped size (93.89 KB)", "dist/ verified", "Measure raw & gzip", "Healthy (<150 KB budget)"),
            ("Quantify pdf-CfZJMOwX.js chunk warning (501.34 kB)", "Build log", "Verify lazy dynamic import", "Only loaded on PDF uploads"),
            ("Quantify tesseract.js WASM/traineddata initial load time", "Browser Network", "First OCR run", "Cacheable by browser"),
            ("Quantify generate_blueprint.php regex O(N^2) frequency loop", "PHP source", "Nested loop over $important x $allQuestions", "Document optimization via hash map"),
            ("Quantify offline ML bridge 5s blocking per PHP worker", "Port 8000 down", "Measure curl connect timeout", "Document circuit-breaker idea"),
            ("Quantify missing HTTP caching headers on static assets", "Prod Apache", "Inspect Cache-Control", "Add immutable cache for /assets/*"),
            ("Quantify missing compression (gzip/brotli) on large JSON", "HTTP headers", "Check Content-Encoding", "Enable mod_deflate in prod"),
            ("Quantify unoptimized avatar image sizes served directly", "uploads/profile_images", "Check avg file size", "Recommend server resize/thumbnail"),
            ("Quantify dashboard 6-request waterfall vs single summary API", "Network tab", "Observe Promise.allSettled timing", "Consider optional batch endpoint"),
            ("Quantify React StrictMode double-mount impact in dev mode", "Dev mode", "Verify prod has single mount", "Confirmed guarded in GenerateBlueprintPage"),
            ("Verify zero render-blocking external CSS delays offline", "Fonts check", "Observe font-display swap", "UI stays legible if CDN slow"),
            ("Document prioritized Top-5 Performance Remediation Plan", "README", "Rank by ROI & risk", "Blueprints filter, DB buffer pool, gzip, single mysqli, hash-map freq"),
            ("Verify bottlenecks reported with measured evidence only", "Report audit", "Zero fabricated latency numbers", "Confirmed honest baseline"),
        ],
    )

    return specs


def main() -> None:
    specs = build_raw_specs()
    assert len(specs) == 300, f"Expected exactly 300 performance cases, got {len(specs)}"

    cases = [make_case(i + 1, *spec) for i, spec in enumerate(specs)]
    assert len({c["id"] for c in cases}) == 300, "Duplicate PERF IDs!"
    assert len({c["title"] for c in cases}) == 300, "Duplicate PERF titles!"

    json_path = OUT_DIR / "test_cases_performance_300.json"
    csv_path = OUT_DIR / "test_cases_performance_300.csv"

    with json_path.open("w", encoding="utf-8") as f:
        json.dump(
            {
                "suite": "Blueprint Load & Performance Test Suite",
                "framework": "k6",
                "total_cases": len(cases),
                "assumptions": "Simulated virtual users (VUs) are distinct from actual registered MySQL users. Extreme load tests must run only on dedicated staging environments.",
                "cases": cases,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )

    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(cases[0].keys()))
        writer.writeheader()
        writer.writerows(cases)

    counts: dict[str, int] = {}
    for c in cases:
        counts[c["category"]] = counts.get(c["category"], 0) + 1
    print(f"Generated {len(cases)} unique performance test cases -> {json_path.name}, {csv_path.name}")
    for cat, cnt in counts.items():
        print(f"  - {cat}: {cnt}")


if __name__ == "__main__":
    main()
