#!/usr/bin/env python3
"""Offline validator for Blueprint Load & Performance Testing Suite."""

import json
import sys
from pathlib import Path

PERF_DIR = Path(__file__).resolve().parent
JSON_PATH = PERF_DIR / "test_cases_performance_300.json"

REQUIRED_CATEGORIES = {
    "API Response Time",
    "Page Response Time",
    "Concurrent Users",
    "Authentication Load",
    "Registration Load",
    "Database Query Performance",
    "Core Application Workflows",
    "Throughput",
    "Error Rates",
    "Resource Consumption",
    "Stress Testing",
    "Spike Testing",
    "Endurance Testing",
    "Recovery Testing",
    "Scalability",
    "Large Payload Handling",
    "Connection Limits",
    "Bottleneck Identification",
}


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
    check("Performance registry has exactly 300 cases", len(cases) == 300, f"found {len(cases)}")
    check("All 300 performance IDs are unique", len({c["id"] for c in cases}) == 300)
    check("All 300 performance titles are unique", len({c["title"] for c in cases}) == 300)
    present_cats = {c["category"] for c in cases}
    check(
        "All 18 required performance categories covered",
        len(REQUIRED_CATEGORIES - present_cats) == 0,
        f"covered {len(present_cats)}/{len(REQUIRED_CATEGORIES)}",
    )
    check(
        "All k6 scripts present",
        all((PERF_DIR / "scripts" / s).exists() for s in ("baseline_api.js", "ramping_users.js", "large_payload.js")),
    )
    check(
        "Initial execution status is Not Executed on all 300 cases",
        all(c["execution_status"] == "Not Executed" for c in cases),
    )

    print(f"\nSummary: {passed} passed, {failed} failed.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
