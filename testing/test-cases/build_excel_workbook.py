#!/usr/bin/env python3
"""
Builds Complete_Software_Testing_Suite.xlsx containing EXACTLY five worksheets:
  1. Mobile Application Testing    (300 cases: MOB-001 to MOB-300)
  2. Website Testing               (300 cases: WEB-001 to WEB-300)
  3. Security Testing              (300 cases: SEC-001 to SEC-300)
  4. Load and Performance Testing  (300 cases: PERF-001 to PERF-300)
  5. Summary Dashboard             (Formula-driven dashboard & breakdown)

Total: EXACTLY 1,200 unique test cases.
Initial Execution Status: "Not Executed" (never marks unexecuted tests as Passed).
"""

import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

TESTING_DIR = Path(__file__).resolve().parents[1]
OUT_XLSX = Path(__file__).resolve().parent / "Complete_Software_Testing_Suite.xlsx"

COLUMNS = [
    ("Test Case ID", 14),
    ("Platform", 26),
    ("Module", 28),
    ("Testing Type", 20),
    ("Test Scenario", 44),
    ("Preconditions", 28),
    ("Test Steps", 44),
    ("Test Data", 26),
    ("Expected Result", 42),
    ("Actual Result", 24),
    ("Execution Status", 18),
    ("Priority", 13),
    ("Severity", 13),
    ("Automation Status", 22),
    ("Evidence Reference", 34),
    ("Remarks", 30),
]

HEADER_FILL = PatternFill("solid", fgColor="1E1B4B")
HEADER_FONT = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
SUB_FILL = PatternFill("solid", fgColor="EEF2FF")
TITLE_FILL = PatternFill("solid", fgColor="4F46E5")
TITLE_FONT = Font(name="Calibri", size=15, bold=True, color="FFFFFF")
SECTION_FONT = Font(name="Calibri", size=12, bold=True, color="1E1B4B")
BODY_FONT = Font(name="Calibri", size=10, color="111827")
BOLD_FONT = Font(name="Calibri", size=10, bold=True, color="111827")
THIN_SIDE = Side(style="thin", color="D1D5DB")
CELL_BORDER = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)

STATUS_VALUES = '"Not Executed,Passed,Failed,Blocked,Skipped"'
PRIORITY_VALUES = '"Critical,High,Medium,Low"'
SEVERITY_VALUES = '"Critical,High,Medium,Low"'


def infer_severity(priority: str, category: str) -> str:
    if priority == "Critical":
        return "Critical"
    if any(k in category for k in ("Access Control", "IDOR", "SQL", "Auth", "Encryption", "Upload", "Secret")):
        return "High"
    return priority if priority in ("Critical", "High", "Medium", "Low") else "Medium"


def load_mobile_rows() -> list[list[str]]:
    data = json.loads((TESTING_DIR / "mobile" / "test_cases_mobile_300.json").read_text(encoding="utf-8"))
    rows = []
    for c in data["cases"]:
        auto = "Automated (Appium/Espresso)" if c["automation_framework"] else "Manual"
        if "Static" in c["automation_framework"]:
            auto = "Automated (Static/Verify)"
        remarks = f"Related defect: {c['defect_ref']}" if c.get("defect_ref") else "Isolated under testing/mobile/"
        rows.append([
            c["id"],
            "Android (com.example.blueprint)",
            f"{c['category']} — {c['module']}",
            c["test_type"],
            c["title"],
            c["preconditions"],
            c["steps"],
            "Synthetic QA data / env vars",
            c["expected_result"],
            "",
            "Not Executed",
            c["priority"],
            infer_severity(c["priority"], c["category"]),
            auto,
            c["script_ref"],
            remarks,
        ])
    return rows


def load_web_rows() -> list[list[str]]:
    data = json.loads((TESTING_DIR / "web" / "test_cases_web_300.json").read_text(encoding="utf-8"))
    rows = []
    for c in data["cases"]:
        rows.append([
            c["id"],
            "Web (React 18 + Vite + TS)",
            f"{c['category']} — {c['route']}",
            c["test_type"],
            c["title"],
            c["preconditions"],
            c["steps"],
            "Mocked API / synthetic student",
            c["expected_result"],
            "",
            "Not Executed",
            c["priority"],
            infer_severity(c["priority"], c["category"]),
            "Automated (Playwright)",
            c["script_ref"],
            "Isolated under testing/web/",
        ])
    return rows


def load_security_rows() -> list[list[str]]:
    data = json.loads((TESTING_DIR / "security" / "test_cases_security_300.json").read_text(encoding="utf-8"))
    rows = []
    for c in data["cases"]:
        auto = "Automated (Static Audit)" if "Static" in c["tool"] or "Semgrep" in c["tool"] else "Manual / Scanner Review"
        prio = c["severity_focus"]
        rows.append([
            c["id"],
            f"Security — {c['owasp_ref']}",
            f"{c['category']} — {c['target']}",
            "Security / Defensive",
            c["title"],
            "Authorized local/staging environment only",
            f"Execute safe non-destructive check via {c['tool']}",
            "No exploit payloads; read-only where possible",
            c["expected_control"],
            "",
            "Not Executed",
            prio,
            prio,
            auto,
            "testing/defects/security_findings.md",
            c["safety_constraints"],
        ])
    return rows


def load_perf_rows() -> list[list[str]]:
    data = json.loads((TESTING_DIR / "performance" / "test_cases_performance_300.json").read_text(encoding="utf-8"))
    rows = []
    for c in data["cases"]:
        rows.append([
            c["id"],
            "Performance (PHP + MariaDB + Web)",
            f"{c['category']} — {c['target']}",
            c["test_type"],
            c["title"],
            c["preconditions"],
            c["steps"],
            f"VU Profile: {c['vu_profile']} (simulated)",
            c["expected_result"],
            "",
            "Not Executed",
            c["priority"],
            infer_severity(c["priority"], c["category"]),
            "Automated (k6 Script)",
            c["script_ref"],
            "Simulated VUs != registered DB users",
        ])
    return rows


def style_test_sheet(ws, rows: list[list[str]]) -> None:
    ws.views.sheetView[0].showGridLines = True
    # Header row
    for col_idx, (title, width) in enumerate(COLUMNS, start=1):
        cell = ws.cell(row=1, column=col_idx, value=title)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = CELL_BORDER
        ws.column_dimensions[get_column_letter(col_idx)].width = width
    ws.row_dimensions[1].height = 28

    # Data rows
    for row_idx, row in enumerate(rows, start=2):
        for col_idx, val in enumerate(row, start=1):
            cell = ws.cell(row=row_idx, column=col_idx, value=val)
            cell.font = BODY_FONT
            cell.border = CELL_BORDER
            cell.alignment = Alignment(
                horizontal="center" if col_idx in (1, 11, 12, 13) else "left",
                vertical="top",
                wrap_text=True,
            )
            if row_idx % 2 == 1:
                cell.fill = PatternFill("solid", fgColor="F8FAFC")
        ws.row_dimensions[row_idx].height = 36

    last_row = len(rows) + 1
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(COLUMNS))}{last_row}"

    # Data validations (Execution Status=K, Priority=L, Severity=M)
    dv_status = DataValidation(type="list", formula1=STATUS_VALUES, allow_blank=False)
    dv_prio = DataValidation(type="list", formula1=PRIORITY_VALUES, allow_blank=False)
    dv_sev = DataValidation(type="list", formula1=SEVERITY_VALUES, allow_blank=False)
    ws.add_data_validation(dv_status)
    ws.add_data_validation(dv_prio)
    ws.add_data_validation(dv_sev)
    dv_status.add(f"K2:K{last_row}")
    dv_prio.add(f"L2:L{last_row}")
    dv_sev.add(f"M2:M{last_row}")

    # Conditional formatting on Execution Status (K)
    rng = f"K2:K{last_row}"
    ws.conditional_formatting.add(
        rng,
        CellIsRule(operator="equal", formula=['"Passed"'], fill=PatternFill("solid", fgColor="DCFCE7"), font=Font(color="166534", bold=True)),
    )
    ws.conditional_formatting.add(
        rng,
        CellIsRule(operator="equal", formula=['"Failed"'], fill=PatternFill("solid", fgColor="FEE2E2"), font=Font(color="991B1B", bold=True)),
    )
    ws.conditional_formatting.add(
        rng,
        CellIsRule(operator="equal", formula=['"Blocked"'], fill=PatternFill("solid", fgColor="FEF3C7"), font=Font(color="92400E", bold=True)),
    )
    ws.conditional_formatting.add(
        rng,
        CellIsRule(operator="equal", formula=['"Not Executed"'], fill=PatternFill("solid", fgColor="E2E8F0"), font=Font(color="334155")),
    )
    ws.conditional_formatting.add(
        rng,
        CellIsRule(operator="equal", formula=['"Skipped"'], fill=PatternFill("solid", fgColor="F3E8FF"), font=Font(color="6B21A8")),
    )


def build_summary_dashboard(wb: Workbook) -> None:
    ws = wb.create_sheet("Summary Dashboard")
    ws.views.sheetView[0].showGridLines = True

    ws.merge_cells("A1:I1")
    title_cell = ws["A1"]
    title_cell.value = "Blueprint — Complete Software Testing Suite Dashboard (1,200 Test Cases)"
    title_cell.fill = TITLE_FILL
    title_cell.font = TITLE_FONT
    title_cell.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 36

    ws.merge_cells("A2:I2")
    sub = ws["A2"]
    sub.value = "Formula-driven live execution summary. Initial status: Not Executed. Never mark unexecuted tests as Passed."
    sub.fill = SUB_FILL
    sub.font = Font(name="Calibri", size=10, italic=True, color="312E81")
    sub.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[2].height = 22

    headers = [
        "Worksheet / Suite",
        "Total Cases",
        "Executed",
        "Passed",
        "Failed",
        "Blocked",
        "Not Executed",
        "Pass % (Executed)",
        "Execution Progress %",
    ]
    for col_idx, h in enumerate(headers, start=1):
        c = ws.cell(row=4, column=col_idx, value=h)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = CELL_BORDER
    ws.row_dimensions[4].height = 28

    suites = [
        "Mobile Application Testing",
        "Website Testing",
        "Security Testing",
        "Load and Performance Testing",
    ]

    for i, name in enumerate(suites, start=5):
        sref = f"'{name}'"
        ws.cell(row=i, column=1, value=name).font = BOLD_FONT
        ws.cell(row=i, column=2, value=f"=COUNTA({sref}!A2:A301)")
        ws.cell(row=i, column=3, value=f"=B{i}-G{i}")
        ws.cell(row=i, column=4, value=f'=COUNTIF({sref}!K2:K301,"Passed")')
        ws.cell(row=i, column=5, value=f'=COUNTIF({sref}!K2:K301,"Failed")')
        ws.cell(row=i, column=6, value=f'=COUNTIF({sref}!K2:K301,"Blocked")')
        ws.cell(row=i, column=7, value=f'=COUNTIF({sref}!K2:K301,"Not Executed")')
        ws.cell(row=i, column=8, value=f"=IF(C{i}=0,0,D{i}/C{i})")
        ws.cell(row=i, column=9, value=f"=IF(B{i}=0,0,C{i}/B{i})")
        for col_idx in range(1, 10):
            cell = ws.cell(row=i, column=col_idx)
            cell.border = CELL_BORDER
            if col_idx >= 2:
                cell.alignment = Alignment(horizontal="center", vertical="center")
                cell.font = BODY_FONT
            if col_idx in (8, 9):
                cell.number_format = "0.0%"
        ws.row_dimensions[i].height = 22

    # Totals row
    trow = 9
    ws.cell(row=trow, column=1, value="TOTAL").font = Font(name="Calibri", size=11, bold=True, color="1E1B4B")
    for col_idx in range(2, 8):
        col_l = get_column_letter(col_idx)
        c = ws.cell(row=trow, column=col_idx, value=f"=SUM({col_l}5:{col_l}8)")
        c.font = Font(name="Calibri", size=11, bold=True, color="1E1B4B")
    ws.cell(row=trow, column=8, value="=IF(C9=0,0,D9/C9)").number_format = "0.0%"
    ws.cell(row=trow, column=9, value="=IF(B9=0,0,C9/B9)").number_format = "0.0%"
    for col_idx in range(1, 10):
        cell = ws.cell(row=trow, column=col_idx)
        cell.fill = SUB_FILL
        cell.border = CELL_BORDER
        if col_idx >= 2:
            cell.alignment = Alignment(horizontal="center", vertical="center")
            cell.font = Font(name="Calibri", size=11, bold=True, color="1E1B4B")
    ws.row_dimensions[trow].height = 26

    # Priority breakdown section
    ws.cell(row=11, column=1, value="Priority Breakdown (Across All 1,200 Cases)").font = SECTION_FONT
    pheaders = ["Priority", "Mobile", "Website", "Security", "Performance", "Total", "Share %"]
    for col_idx, h in enumerate(pheaders, start=1):
        c = ws.cell(row=12, column=col_idx, value=h)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = CELL_BORDER

    for i, prio in enumerate(["Critical", "High", "Medium", "Low"], start=13):
        ws.cell(row=i, column=1, value=prio).font = BOLD_FONT
        for j, name in enumerate(suites, start=2):
            sref = f"'{name}'"
            ws.cell(row=i, column=j, value=f'=COUNTIF({sref}!L2:L301,"{prio}")')
        ws.cell(row=i, column=6, value=f"=SUM(B{i}:E{i})")
        ws.cell(row=i, column=7, value=f"=IF($B$9=0,0,F{i}/$B$9)").number_format = "0.0%"
        for col_idx in range(1, 8):
            c = ws.cell(row=i, column=col_idx)
            c.border = CELL_BORDER
            if col_idx >= 2:
                c.alignment = Alignment(horizontal="center", vertical="center")

    # Notes section
    ws.cell(row=19, column=1, value="Environment & Audit Notes").font = SECTION_FONT
    notes = [
        "1. Project: Blueprint (Android com.example.blueprint + React web-app + XAMPP PHP/MariaDB backend).",
        "2. Repository: https://github.com/Lathika252534009/bluprintfrontend.git (branch: master).",
        "3. Unique ID ranges: MOB-001..300 | WEB-001..300 | SEC-001..300 | PERF-001..300 (1,200 total).",
        "4. Offline static validators verified registries, routes, resource IDs, DOM sinks, and PHP config evidence separately.",
        "5. Full defect/finding logs: testing/defects/mobile_defects.md & testing/defects/security_findings.md.",
    ]
    for offset, line in enumerate(notes):
        ws.merge_cells(start_row=20 + offset, start_column=1, end_row=20 + offset, end_column=9)
        cell = ws.cell(row=20 + offset, column=1, value=line)
        cell.font = BODY_FONT
        cell.alignment = Alignment(horizontal="left", vertical="center")

    widths = [32, 13, 12, 11, 11, 11, 14, 18, 20]
    for col_idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(col_idx)].width = w
    ws.freeze_panes = "A5"


def main() -> None:
    mobile_rows = load_mobile_rows()
    web_rows = load_web_rows()
    sec_rows = load_security_rows()
    perf_rows = load_perf_rows()

    assert len(mobile_rows) == 300
    assert len(web_rows) == 300
    assert len(sec_rows) == 300
    assert len(perf_rows) == 300

    all_ids = [r[0] for r in (mobile_rows + web_rows + sec_rows + perf_rows)]
    assert len(set(all_ids)) == 1200, "Duplicate Test Case IDs across workbook!"

    wb = Workbook()
    # Replace default sheet with Worksheet 1
    ws_mob = wb.active
    ws_mob.title = "Mobile Application Testing"
    style_test_sheet(ws_mob, mobile_rows)

    ws_web = wb.create_sheet("Website Testing")
    style_test_sheet(ws_web, web_rows)

    ws_sec = wb.create_sheet("Security Testing")
    style_test_sheet(ws_sec, sec_rows)

    ws_perf = wb.create_sheet("Load and Performance Testing")
    style_test_sheet(ws_perf, perf_rows)

    build_summary_dashboard(wb)

    assert len(wb.sheetnames) == 5, f"Expected 5 sheets, got {len(wb.sheetnames)}"
    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_XLSX)
    print(f"Created {OUT_XLSX} with {len(wb.sheetnames)} worksheets and {len(all_ids)} unique test cases.")
    for name in wb.sheetnames:
        print(f"  - {name}")


if __name__ == "__main__":
    main()
