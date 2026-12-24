#!/usr/bin/env python3
"""
Consolidates part-<suite>.json results produced by the 5 parallel GitHub Actions jobs
into:
  1. Markdown summary for GITHUB_STEP_SUMMARY (matching the Master Test Report layout)
  2. Downloadable updated Excel workbook: Complete_Software_Testing_Suite.xlsx
  3. summary_report.json, summary_report.csv, summary_report.html, junit_master_summary.xml

Strictly honest: only tests actually executed by the jobs are counted as Passed/Failed.
All remaining designed cases remain tracked as Skipped / Not Executed.
Zero secrets or credentials are included in any output.
"""

import argparse
import csv
import html
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from xml.etree.ElementTree import Element, SubElement, tostring

TESTING_DIR = Path(__file__).resolve().parents[1]
BASE_XLSX = TESTING_DIR / "test-cases" / "Complete_Software_Testing_Suite.xlsx"

SUITE_META = [
    ("appium", "Appium / Mobile", TESTING_DIR / "mobile" / "test_cases_mobile_300.json", "Mobile Application Testing"),
    ("playwright", "Playwright / Web", TESTING_DIR / "web" / "test_cases_web_300.json", "Website Testing"),
    ("load", "Load / Performance", TESTING_DIR / "performance" / "test_cases_performance_300.json", "Load and Performance Testing"),
    ("security", "Security", TESTING_DIR / "security" / "test_cases_security_300.json", "Security Testing"),
    ("regression", "Regression", None, None),
]


def load_part(parts_dir: Path, key: str) -> dict:
    p = parts_dir / f"part-{key}.json"
    if not p.exists():
        # Check nested artifact folders downloaded by actions/download-artifact@v4
        nested = list(parts_dir.rglob(f"part-{key}.json"))
        if nested:
            p = nested[0]
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return {
        "suite": key,
        "designed": 0,
        "executed": 0,
        "passed": 0,
        "failed": 0,
        "blocked": 0,
        "skipped": 0,
        "notes": "No result artifact received for this job.",
        "checks": [],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--parts-dir", required=True, help="Directory containing part-*.json files")
    parser.add_argument("--out-dir", required=True, help="Directory for consolidated master report artifacts")
    parser.add_argument("--summary-md", default="", help="Optional path to write Markdown summary")
    args = parser.parse_args()

    parts_dir = Path(args.parts_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    rows = []
    totals = {"total": 0, "executed": 0, "passed": 0, "failed": 0, "blocked": 0, "skipped": 0}
    check_details: dict[str, list[dict]] = {}

    for key, label, registry_path, _sheet_name in SUITE_META:
        part = load_part(parts_dir, key)
        designed = len(json.loads(registry_path.read_text(encoding="utf-8"))["cases"]) if registry_path else int(part.get("designed", 0))
        passed = int(part.get("passed", 0))
        failed = int(part.get("failed", 0))
        blocked = int(part.get("blocked", 0))
        executed = passed + failed + blocked
        skipped = max(int(part.get("skipped", 0)), designed - executed) if registry_path else int(part.get("skipped", 0))
        total_for_row = designed if registry_path else executed + skipped

        rows.append({
            "key": key,
            "suite": label,
            "total": total_for_row,
            "executed": executed,
            "passed": passed,
            "failed": failed,
            "blocked": blocked,
            "skipped": skipped,
            "notes": part.get("notes", ""),
        })
        check_details[key] = part.get("checks", [])

        totals["total"] += total_for_row
        totals["executed"] += executed
        totals["passed"] += passed
        totals["failed"] += failed
        totals["blocked"] += blocked
        totals["skipped"] += skipped

    pass_rate = f"{(totals['passed'] / totals['executed']) * 100:.2f}%" if totals["executed"] else "0.00%"
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    # 1. Markdown summary matching the requested GitHub Actions screenshot layout
    md_lines = [
        "# Blueprint — Master Test Report",
        "",
        "| Metric | Value |",
        "|---|---|",
        f"| Total Unique Designed | {totals['total']} |",
        f"| Executed | {totals['executed']} |",
        f"| Passed | {totals['passed']} |",
        f"| Failed | {totals['failed']} |",
        f"| Blocked | {totals['blocked']} |",
        f"| Skipped / Not Executed | {totals['skipped']} |",
        f"| Pass Rate (Executed) | {pass_rate} |",
        "",
        "## Suite Breakdown",
        "",
        "| Suite | Total | Passed | Failed | Blocked | Skipped / Not Executed |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for r in rows:
        md_lines.append(
            f"| {r['suite']} | {r['total']} | {r['passed']} | {r['failed']} | {r['blocked']} | {r['skipped']} |"
        )
    md_lines.extend([
        "",
        "## Downloadable Master Report Package",
        "- Download **`blueprint-master-qa-reports`** from the **Artifacts** section below.",
        "- Includes **`Complete_Software_Testing_Suite.xlsx`** (all 5 worksheets, 1,200 unique cases + live CI execution sheet), `summary_report.html`, `summary_report.json`, `summary_report.csv`, and `junit_master_summary.xml`.",
        "",
        f"> Generated at `{generated_at}`. Results reflect **only** checks actually executed on the runner; unexecuted device/staging/untracked checks are counted honestly under Skipped / Not Executed.",
    ])
    md_text = "\n".join(md_lines) + "\n"
    (out_dir / "master_summary.md").write_text(md_text, encoding="utf-8")
    if args.summary_md:
        with Path(args.summary_md).open("a", encoding="utf-8") as f:
            f.write(md_text)

    # 2. JSON
    master_json = {
        "project": "Blueprint (Blueprint2)",
        "repository": "https://github.com/Lathika252534009/bluprintfrontend.git",
        "generated_at": generated_at,
        "metrics": {**totals, "pass_rate": pass_rate},
        "suites": rows,
        "executed_checks": check_details,
    }
    (out_dir / "summary_report.json").write_text(json.dumps(master_json, indent=2), encoding="utf-8")

    # 3. CSV
    with (out_dir / "summary_report.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["suite", "total", "executed", "passed", "failed", "blocked", "skipped", "notes"])
        w.writeheader()
        for r in rows:
            w.writerow({k: r[k] for k in w.fieldnames})

    # 4. HTML
    trs = "\n".join(
        f"<tr><td>{html.escape(r['suite'])}</td><td>{r['total']}</td><td>{r['passed']}</td>"
        f"<td>{r['failed']}</td><td>{r['blocked']}</td><td>{r['skipped']}</td></tr>"
        for r in rows
    )
    html_doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Blueprint — Master Test Report</title>
<style>
  body {{ font-family: system-ui, -apple-system, sans-serif; margin: 2rem; background: #0d1117; color: #e6edf3; }}
  h1, h2 {{ color: #f0f6fc; }}
  table {{ border-collapse: collapse; width: 100%; max-width: 900px; margin-bottom: 1.5rem; background: #161b22; }}
  th, td {{ border: 1px solid #30363d; padding: 10px 14px; text-align: left; }}
  th {{ background: #21262d; }}
  .num {{ text-align: right; }}
  .meta {{ color: #8b949e; font-size: 0.9rem; }}
</style>
</head>
<body>
  <h1>Blueprint — Master Test Report</h1>
  <table>
    <thead><tr><th>Metric</th><th>Value</th></tr></thead>
    <tbody>
      <tr><td>Total Unique Designed</td><td>{totals['total']}</td></tr>
      <tr><td>Executed</td><td>{totals['executed']}</td></tr>
      <tr><td>Passed</td><td>{totals['passed']}</td></tr>
      <tr><td>Failed</td><td>{totals['failed']}</td></tr>
      <tr><td>Blocked</td><td>{totals['blocked']}</td></tr>
      <tr><td>Skipped / Not Executed</td><td>{totals['skipped']}</td></tr>
      <tr><td>Pass Rate (Executed)</td><td>{pass_rate}</td></tr>
    </tbody>
  </table>
  <h2>Suite Breakdown</h2>
  <table>
    <thead><tr><th>Suite</th><th>Total</th><th>Passed</th><th>Failed</th><th>Blocked</th><th>Skipped / Not Executed</th></tr></thead>
    <tbody>{trs}</tbody>
  </table>
  <p class="meta">Generated: {generated_at} &middot; Honest execution counts only; no fabricated results.</p>
</body>
</html>
"""
    (out_dir / "summary_report.html").write_text(html_doc, encoding="utf-8")

    # 5. JUnit XML
    root_el = Element("testsuites", name="Blueprint-Master-QA-Report", tests=str(totals["executed"]), failures=str(totals["failed"]))
    for r in rows:
        ts = SubElement(
            root_el,
            "testsuite",
            name=r["suite"],
            tests=str(max(1, r["executed"] + r["skipped"])),
            failures=str(r["failed"]),
            skipped=str(r["skipped"]),
        )
        checks = check_details.get(r["key"], [])
        if checks:
            for ch in checks:
                tc = SubElement(ts, "testcase", classname=r["key"], name=ch.get("name", "check"))
                st = ch.get("status", "PASS").upper()
                if st == "FAIL":
                    SubElement(tc, "failure", message=ch.get("detail", "Check failed"))
                elif st == "SKIP":
                    SubElement(tc, "skipped", message=ch.get("detail", "Skipped"))
        else:
            tc = SubElement(ts, "testcase", classname=r["key"], name=f"{r['suite']} summary")
            if r["executed"] == 0:
                SubElement(tc, "skipped", message="Not executed in this run")
    (out_dir / "junit_master_summary.xml").write_bytes(tostring(root_el, encoding="utf-8", xml_declaration=True))

    # 6. Copy downloadable Excel workbook and append a CI Execution Results sheet (preserving the 5 base sheets intact)
    out_xlsx = out_dir / "Complete_Software_Testing_Suite.xlsx"
    if BASE_XLSX.exists():
        try:
            import openpyxl
            from openpyxl.styles import Alignment, Font, PatternFill

            wb = openpyxl.load_workbook(BASE_XLSX)
            if "CI Execution Results" in wb.sheetnames:
                del wb["CI Execution Results"]
            ws = wb.create_sheet("CI Execution Results")
            ws.merge_cells("A1:G1")
            t = ws["A1"]
            t.value = f"Blueprint — Master CI Run Summary ({generated_at})"
            t.fill = PatternFill("solid", fgColor="1E1B4B")
            t.font = Font(color="FFFFFF", bold=True, size=13)
            t.alignment = Alignment(horizontal="center", vertical="center")
            ws.row_dimensions[1].height = 28

            headers = ["Suite", "Total", "Executed", "Passed", "Failed", "Blocked", "Skipped / Not Executed"]
            for ci, h in enumerate(headers, start=1):
                c = ws.cell(row=3, column=ci, value=h)
                c.fill = PatternFill("solid", fgColor="4F46E5")
                c.font = Font(color="FFFFFF", bold=True)
                c.alignment = Alignment(horizontal="center")

            for ri, r in enumerate(rows, start=4):
                vals = [r["suite"], r["total"], r["executed"], r["passed"], r["failed"], r["blocked"], r["skipped"]]
                for ci, v in enumerate(vals, start=1):
                    c = ws.cell(row=ri, column=ci, value=v)
                    if ci >= 2:
                        c.alignment = Alignment(horizontal="center")

            # Detailed automated check rows
            ws.cell(row=11, column=1, value="Executed Check Details").font = Font(bold=True, size=11)
            for ci, h in enumerate(["Suite", "Check Name", "Status", "Detail"], start=1):
                c = ws.cell(row=12, column=ci, value=h)
                c.fill = PatternFill("solid", fgColor="E2E8F0")
                c.font = Font(bold=True)
            row_cursor = 13
            for r in rows:
                for ch in check_details.get(r["key"], []):
                    ws.cell(row=row_cursor, column=1, value=r["suite"])
                    ws.cell(row=row_cursor, column=2, value=ch.get("name", ""))
                    ws.cell(row=row_cursor, column=3, value=ch.get("status", ""))
                    ws.cell(row=row_cursor, column=4, value=ch.get("detail", ""))
                    row_cursor += 1

            for col_l, width in zip("ABCDEFG", [28, 12, 12, 12, 12, 12, 24]):
                ws.column_dimensions[col_l].width = width
            wb.save(out_xlsx)
        except Exception as exc:
            print(f"[WARN] Could not attach CI Execution Results sheet ({exc}); copying raw workbook.")
            out_xlsx.write_bytes(BASE_XLSX.read_bytes())

    print(f"Consolidated master report written to {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

