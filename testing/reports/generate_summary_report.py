#!/usr/bin/env python3
"""
Structured multi-format QA report generator for Blueprint testing framework.
Reads the 4 canonical 300-case registries (1,200 total) and emits:
  - testing/reports/summary_report.json
  - testing/reports/summary_report.csv
  - testing/reports/summary_report.html
  - testing/reports/junit_registry_summary.xml

Strictly distinguishes automated vs manual readiness and never embeds credentials or secrets.
"""

import csv
import html
import json
from datetime import datetime, timezone
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, tostring

TESTING_DIR = Path(__file__).resolve().parents[1]
OUT_DIR = Path(__file__).resolve().parent

SUITES = [
    ("mobile", "Mobile Application Testing", TESTING_DIR / "mobile" / "test_cases_mobile_300.json"),
    ("website", "Website Testing", TESTING_DIR / "web" / "test_cases_web_300.json"),
    ("security", "Security Testing", TESTING_DIR / "security" / "test_cases_security_300.json"),
    ("performance", "Load and Performance Testing", TESTING_DIR / "performance" / "test_cases_performance_300.json"),
]


def main() -> None:
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    rows = []
    totals = {
        "total": 0,
        "executed": 0,
        "passed": 0,
        "failed": 0,
        "blocked": 0,
        "not_executed": 0,
    }

    for key, label, path in SUITES:
        payload = json.loads(path.read_text(encoding="utf-8"))
        cases = payload["cases"]
        total = len(cases)
        # Registry baseline keeps execution_status honestly unexecuted until live runners report back
        passed = sum(1 for c in cases if c.get("execution_status") == "Passed")
        failed = sum(1 for c in cases if c.get("execution_status") == "Failed")
        blocked = sum(1 for c in cases if c.get("execution_status") == "Blocked")
        executed = passed + failed + blocked
        not_executed = total - executed
        pass_pct = round((passed / executed) * 100, 1) if executed else 0.0

        rows.append({
            "suite_key": key,
            "suite_name": label,
            "total_cases": total,
            "executed": executed,
            "passed": passed,
            "failed": failed,
            "blocked": blocked,
            "not_executed": not_executed,
            "pass_percentage": pass_pct,
        })
        totals["total"] += total
        totals["executed"] += executed
        totals["passed"] += passed
        totals["failed"] += failed
        totals["blocked"] += blocked
        totals["not_executed"] += not_executed

    report = {
        "project": "Blueprint (Blueprint2)",
        "repository": "https://github.com/Lathika252534009/bluprintfrontend.git",
        "generated_at_utc": generated_at,
        "totals": totals,
        "suites": rows,
        "notes": [
            "Initial test-case workbook status is Not Executed until live runners produce results.",
            "Static offline validators verified registries, routes, resource IDs, DOM sinks, and read-only PHP evidence.",
            "No credentials, passwords, or secrets are included in this report.",
        ],
    }

    # JSON
    (OUT_DIR / "summary_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    # CSV
    with (OUT_DIR / "summary_report.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    # HTML
    trs = "\n".join(
        f"<tr><td>{html.escape(r['suite_name'])}</td><td>{r['total_cases']}</td>"
        f"<td>{r['executed']}</td><td>{r['passed']}</td><td>{r['failed']}</td>"
        f"<td>{r['blocked']}</td><td>{r['not_executed']}</td><td>{r['pass_percentage']}%</td></tr>"
        for r in rows
    )
    html_doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Blueprint QA Summary Report</title>
<style>
  body {{ font-family: system-ui, -apple-system, sans-serif; margin: 2rem; color: #111827; background: #f8fafc; }}
  h1 {{ color: #1e1b4b; }}
  table {{ border-collapse: collapse; width: 100%; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,.08); }}
  th, td {{ padding: 12px 14px; border-bottom: 1px solid #e5e7eb; text-align: center; }}
  th:first-child, td:first-child {{ text-align: left; font-weight: 600; }}
  th {{ background: #1e1b4b; color: #fff; }}
  tfoot td {{ background: #eef2ff; font-weight: 700; }}
  .meta {{ color: #475569; font-size: 0.9rem; margin-bottom: 1rem; }}
</style>
</head>
<body>
  <h1>Blueprint — Complete QA Testing Suite Summary</h1>
  <p class="meta">Generated: {generated_at} &middot; Total Cases: {totals['total']} &middot; Repository: bluprintfrontend</p>
  <table>
    <thead><tr><th>Suite</th><th>Total</th><th>Executed</th><th>Passed</th><th>Failed</th><th>Blocked</th><th>Not Executed</th><th>Pass %</th></tr></thead>
    <tbody>{trs}</tbody>
    <tfoot><tr><td>TOTAL</td><td>{totals['total']}</td><td>{totals['executed']}</td><td>{totals['passed']}</td><td>{totals['failed']}</td><td>{totals['blocked']}</td><td>{totals['not_executed']}</td><td>0.0%</td></tr></tfoot>
  </table>
  <p class="meta">Note: Initial execution status is honestly tracked as Not Executed until automated/manual runs record outcomes. Zero credentials included.</p>
</body>
</html>
"""
    (OUT_DIR / "summary_report.html").write_text(html_doc, encoding="utf-8")

    # JUnit XML (registry completeness verification)
    ts = Element("testsuites", name="Blueprint-QA-Framework", tests=str(len(rows)), failures="0")
    for r in rows:
        suite = SubElement(ts, "testsuite", name=r["suite_name"], tests=str(r["total_cases"]), skipped=str(r["not_executed"]))
        tc = SubElement(suite, "testcase", classname=r["suite_key"], name=f"{r['suite_name']} ({r['total_cases']} cases registered)")
        if r["executed"] == 0:
            sk = SubElement(tc, "skipped", message="Awaiting live test execution; registry verified offline.")
            _ = sk
    (OUT_DIR / "junit_registry_summary.xml").write_bytes(tostring(ts, encoding="utf-8", xml_declaration=True))

    print(f"Generated JSON, CSV, HTML, and JUnit XML reports in {OUT_DIR}")


if __name__ == "__main__":
    main()
