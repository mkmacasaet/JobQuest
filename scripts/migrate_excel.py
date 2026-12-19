"""
Migrate Marc's existing Excel tracker ('Job Application Tracker - Marc Kim Macasaet.xlsx')
into clean CSV files ready to import into the JobQuest Google Sheet:
  - Applications.csv
  - Leads.csv (merged Remote Leads + Metro Manila Openings)
  - Profile.csv (with backfilled XP, Level, Title, Daily Goal)
  - Achievements.csv (with unlocked badges)
"""

import csv
import datetime
import math
import os
import uuid
import openpyxl

EXCEL_PATH = r"E:\PERSONAL\AI Automation Projects\Job Application Tracker - Marc Kim Macasaet.xlsx"
OUT_DIR = r"E:\PERSONAL\AI Automation Projects\job-quest\migration-output"

STAGE_BASE_XP = {
    "Researching": 10,
    "Applied": 50,
    "Phone Screen": 75,
    "Interview Scheduled": 150,
    "Interview Completed": 175,
    "Offer": 500,
    "Accepted": 1000,
    "Rejected": 0,
    "Withdrawn": 0,
    "Ghosted (No Response)": 0,
}

BADGE_CATALOG = {
    "first_blood": ("First Blood", "Submit your 1st job application", "Sword"),
    "double_digits": ("Double Digits", "Submit 10 job applications", "Target"),
    "on_fire": ("On Fire", "Reach a 7-day active streak", "Flame"),
    "calendar_booked": ("Calendar Booked", "Reach Interview stage on any job", "Calendar"),
    "boss_slayer": ("Boss Slayer", "Complete your 1st Weekly Boss Goal", "Trophy"),
    "golden_ticket": ("Golden Ticket", "Receive your 1st job Offer", "Award"),
}


def fmt_val(v):
    if v is None:
        return ""
    if isinstance(v, (datetime.datetime, datetime.date)):
        return v.strftime("%Y-%m-%d")
    return str(v).strip()


def get_rank_title(level):
    if level >= 10:
        return "Offer Legend"
    if level >= 6:
        return "Interview Knight"
    if level >= 3:
        return "Pipeline Ranger"
    return "Novice Scout"


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    wb = openpyxl.load_workbook(EXCEL_PATH, data_only=True)
    now_iso = datetime.date.today().isoformat()

    # 1. Applications
    ws_apps = wb["Applications"]
    app_headers = [
        "id", "company", "role", "status", "dateFound", "appliedDate",
        "targetTrack", "resumeVersion", "source", "location", "salaryRange",
        "jobUrl", "contact", "nextFollowUpDate", "interviewDate", "notes",
        "fit", "followUpEventId", "calendarEventId", "xpAwarded", "createdAt", "updatedAt"
    ]
    apps_rows = []
    total_xp = 0
    applied_count = 0
    has_interview = False
    has_offer = False

    for row in ws_apps.iter_rows(min_row=2, values_only=True):
        # Skip empty rows (pre-formatted down to 2001)
        company = fmt_val(row[1] if len(row) > 1 else None)
        role = fmt_val(row[2] if len(row) > 2 else None)
        if not company and not role:
            continue
        if company.upper() == "TEST CO":
            continue

        status = fmt_val(row[3] if len(row) > 3 else None) or "Researching"
        base_xp = STAGE_BASE_XP.get(status, 0)
        # If an application was already sent (even if later Rejected/Ghosted), credit Applied (50) minimum if appliedDate exists
        applied_date = fmt_val(row[5] if len(row) > 5 else None)
        if base_xp == 0 and applied_date:
            base_xp = 50
        total_xp += base_xp

        if status != "Researching":
            applied_count += 1
        if status in ("Interview Scheduled", "Interview Completed", "Offer", "Accepted"):
            has_interview = True
        if status in ("Offer", "Accepted"):
            has_offer = True

        date_found = fmt_val(row[4] if len(row) > 4 else None) or now_iso
        apps_rows.append([
            str(uuid.uuid4()),
            company,
            role,
            status,
            date_found,
            applied_date,
            fmt_val(row[6] if len(row) > 6 else None),   # targetTrack
            fmt_val(row[7] if len(row) > 7 else None),   # resumeVersion
            fmt_val(row[8] if len(row) > 8 else None),   # source
            fmt_val(row[9] if len(row) > 9 else None),   # location
            fmt_val(row[10] if len(row) > 10 else None), # salaryRange
            fmt_val(row[11] if len(row) > 11 else None), # jobUrl
            fmt_val(row[12] if len(row) > 12 else None), # contact
            fmt_val(row[13] if len(row) > 13 else None), # nextFollowUpDate
            fmt_val(row[14] if len(row) > 14 else None), # interviewDate
            fmt_val(row[16] if len(row) > 16 else None), # notes (col Q, skipping huge JD in col P)
            fmt_val(row[17] if len(row) > 17 else None), # fit
            fmt_val(row[19] if len(row) > 19 else None), # followUpEventId
            fmt_val(row[20] if len(row) > 20 else None), # calendarEventId
            base_xp,
            date_found,
            now_iso,
        ])

    with open(os.path.join(OUT_DIR, "Applications.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(app_headers)
        w.writerows(apps_rows)

    # 2. Leads (Merge Remote Leads + Metro Manila Openings)
    lead_headers = [
        "id", "feed", "dateFound", "postedDate", "area", "company", "role",
        "category", "location", "level", "source", "matchPct", "pick",
        "matchingDuties", "gaps", "summary", "jobUrl", "status", "notes"
    ]
    lead_rows = []

    if "Remote Leads" in wb.sheetnames:
        ws_rl = wb["Remote Leads"]
        for row in ws_rl.iter_rows(min_row=2, values_only=True):
            title = fmt_val(row[2] if len(row) > 2 else None)
            comp = fmt_val(row[3] if len(row) > 3 else None)
            if not title and not comp:
                continue
            raw_status = fmt_val(row[9] if len(row) > 9 else None) or "To review"
            norm_status = "Promoted" if raw_status.lower() == "applied" else raw_status
            lead_rows.append([
                str(uuid.uuid4()),
                "Remote",
                fmt_val(row[0]),  # dateFound
                fmt_val(row[1]),  # postedDate
                "Remote",         # area
                comp,             # company
                title,            # role
                fmt_val(row[4]),  # category
                fmt_val(row[5]),  # location
                fmt_val(row[6]),  # level
                fmt_val(row[7]),  # source
                "",               # matchPct
                "",               # pick
                "",               # matchingDuties
                "",               # gaps
                "",               # summary
                fmt_val(row[8]),  # jobUrl
                norm_status,
                fmt_val(row[10] if len(row) > 10 else None), # notes
            ])

    if "Metro Manila Openings" in wb.sheetnames:
        ws_mm = wb["Metro Manila Openings"]
        for row in ws_mm.iter_rows(min_row=2, values_only=True):
            comp = fmt_val(row[2] if len(row) > 2 else None)
            role = fmt_val(row[3] if len(row) > 3 else None)
            if not comp and not role:
                continue
            raw_match = row[6] if len(row) > 6 else None
            match_str = f"{int(round(raw_match * 100))}%" if isinstance(raw_match, (int, float)) and raw_match <= 1 else fmt_val(raw_match)
            raw_status = fmt_val(row[12] if len(row) > 12 else None) or "To review"
            norm_status = "Promoted" if raw_status.lower() == "applied" else raw_status
            lead_rows.append([
                str(uuid.uuid4()),
                "Metro Manila",
                fmt_val(row[0]),  # dateFound
                "",               # postedDate
                fmt_val(row[1]),  # area
                comp,             # company
                role,             # role
                fmt_val(row[4]),  # category
                fmt_val(row[5]),  # location
                "",               # level
                "Curated",        # source
                match_str,        # matchPct
                fmt_val(row[7]),  # pick
                fmt_val(row[8]),  # matchingDuties
                fmt_val(row[9]),  # gaps
                fmt_val(row[10]), # summary
                fmt_val(row[11]), # jobUrl
                norm_status,
                fmt_val(row[13] if len(row) > 13 else None), # notes
            ])

    with open(os.path.join(OUT_DIR, "Leads.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(lead_headers)
        w.writerows(lead_rows)

    # 3. Profile (backfilled XP & Level)
    level = math.floor(math.sqrt(total_xp / 100)) + 1
    title = get_rank_title(level)
    daily_goal = 10
    if "Dashboard" in wb.sheetnames and wb["Dashboard"]["B5"].value:
        try:
            daily_goal = int(wb["Dashboard"]["B5"].value)
        except (TypeError, ValueError):
            daily_goal = 10

    profile_rows = [
        ["key", "value"],
        ["name", "Marc Kim Macasaet"],
        ["title", title],
        ["xp", total_xp],
        ["level", level],
        ["streak", 1],
        ["combo", 1.0],
        ["dailyGoal", daily_goal],
        ["lastActiveDate", now_iso],
        ["targetRoles", "Ops / Coordinator, LMS / L&D / EdTech, Customer Success / Admin"],
        ["resumeUrl", ""],
        ["portfolioUrl", "https://github.com/mkmacasaet"],
        ["bio", "Turning the job hunt into daily XP quests."],
    ]
    with open(os.path.join(OUT_DIR, "Profile.csv"), "w", newline="", encoding="utf-8") as f:
        csv.writer(f).writerows(profile_rows)

    # 4. Achievements
    ach_rows = [["id", "key", "title", "description", "icon", "unlockedAt"]]
    unlocked_checks = [
        ("first_blood", applied_count >= 1),
        ("double_digits", applied_count >= 10),
        ("calendar_booked", has_interview),
        ("golden_ticket", has_offer),
    ]
    for key, passed in unlocked_checks:
        if passed:
            t, d, icon = BADGE_CATALOG[key]
            ach_rows.append([str(uuid.uuid4()), key, t, d, icon, now_iso])

    with open(os.path.join(OUT_DIR, "Achievements.csv"), "w", newline="", encoding="utf-8") as f:
        csv.writer(f).writerows(ach_rows)

    print(f"Migrated {len(apps_rows)} Applications, {len(lead_rows)} Leads ({sum(1 for r in lead_rows if r[1]=='Remote')} Remote, {sum(1 for r in lead_rows if r[1]=='Metro Manila')} Metro Manila).")
    print(f"Backfilled Profile: Level {level} ({title}), {total_xp} XP, {len(ach_rows)-1} Badges unlocked.")


if __name__ == "__main__":
    main()
