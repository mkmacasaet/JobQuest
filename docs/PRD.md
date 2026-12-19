# Product Requirements Document (PRD): JobQuest

**Version:** 1.0 (MVP)  
**Status:** Draft — Pending PM Gate 1 Sign-Off  
**Owner:** Marc Kim Macasaet (Product Manager / Solo Hunter)

---

## 1. Problem Statement

Job hunting often feels repetitive, stressful, and discouraging—leading to procrastination and inconsistent follow-ups. Existing spreadsheets or generic trackers store data passively without rewarding daily momentum.

**JobQuest** solves this by turning the job search into a structured, lighthearted RPG progression loop: every application submitted, quest completed, and interview booked earns XP, builds daily streaks, unlocks badges, and keeps everything synced with Google Sheets, Google Calendar, and n8n—while remaining clean enough to showcase publicly on GitHub.

---

## 2. Target Personas

1. **Primary User — The Job Hunter (You, Live Mode):**
   - Uses JobQuest daily on desktop to log applications, complete daily quests, track interviews on Google Calendar, and trigger n8n automations.
   - Authenticates via a personal PIN so only you can read/write your real Google Sheet.
2. **Secondary User — GitHub Visitor / Recruiter (Demo Mode):**
   - Visits the live link from GitHub to inspect the UI, gamification mechanics, and engineering architecture.
   - Enters **Public Demo Mode** with one click (powered by local mock data in `localStorage`) without needing a PIN or Google account.

---

## 3. Core Gamification Mechanics

### XP & Leveling
- **Level Formula:** `Level = Math.floor(Math.sqrt(xp / 100)) + 1`
- **Rank Titles:**
  - Lv 1–2: *Novice Scout*
  - Lv 3–5: *Pipeline Ranger*
  - Lv 6–9: *Interview Knight*
  - Lv 10+: *Offer Legend*

### XP Reward Table
| Action | Base XP | Notes |
| :--- | :---: | :--- |
| Save a job (`Saved`) | +10 XP | Adding a target role to backlog |
| Submit application (`Applied`) | +50 XP | Multiplied by active Streak Combo |
| Reach `Screening` | +75 XP | Recruiter screen / assessment |
| Book `Interview` | +150 XP | Also creates Google Calendar event |
| Receive `Offer` | +500 XP | Unlocks *Golden Ticket* badge |
| Complete Daily Quest | +25 XP | Resets/created daily |
| Complete Weekly Boss Goal | +200 XP | High-impact milestone (e.g., "Apply to 10 roles") |

### Streaks & Combo Multipliers
- Completing at least **1 application or quest** on consecutive days increments the **Daily Streak**.
- **Combo Multipliers:**
  - Day 1–2: `1.0x`
  - Day 3–6: `1.25x`
  - Day 7–13: `1.5x`
  - Day 14+: `2.0x`

### Achievements / Badges
| Key | Badge | Unlock Condition |
| :--- | :--- | :--- |
| `first_blood` | **First Blood** | Submit your 1st job application |
| `double_digits` | **Double Digits** | Submit 10 job applications |
| `on_fire` | **On Fire** | Reach a 7-day active streak |
| `calendar_booked` | **Calendar Booked** | Reach `Interview` stage on any job |
| `boss_slayer` | **Boss Slayer** | Complete your 1st Weekly Boss Goal |
| `golden_ticket` | **Golden Ticket** | Receive your 1st job `Offer` |

---

## 4. MVP Features, User Stories & Acceptance Criteria

### Epic 1: Access & Modes (PIN + Public Demo Mode)
- **US-1.1:** As a GitHub visitor, I want to click **"Try Demo Mode"** on the landing screen so I can explore the entire app with realistic sample data without logging in.
  - *AC:* Demo Mode loads pre-populated Profile, Jobs, Quests, and Achievements in `localStorage`; all CRUD actions work locally and can be reset.
- **US-1.2:** As the owner, I want to enter my **PIN** to unlock **Live Mode** so only I can read/write my Google Sheet and Calendar.
  - *AC:* Invalid PIN returns `401 Unauthorized` from `/api/gas`; valid PIN unlocks Live Mode and stores the session token in `sessionStorage`.
- **US-1.3:** As the owner, I want zero Google Apps Script banners and no `script.google.com` URL visible in the browser.
  - *AC:* Frontend only calls `/api/gas` on the same origin; `script.google.com` never appears in the address bar or DevTools Network tab.

### Epic 2: Gamified Dashboard
- **US-2.1:** As a user, I want to see my **Level, XP progress bar, Rank, Daily Streak, and Combo Multiplier** at the top of the Dashboard so I feel motivated immediately.
- **US-2.2:** As a user, I want to see my **Application Pipeline Funnel** (counts per status), **Today's Quests**, and **Upcoming Interviews** (synced with Google Calendar) in one clean desktop view.

### Epic 3: Job Listing (Full CRUD)
- **US-3.1:** As a user, I want to **Create, Read, Update, and Delete** job applications (Company, Role, Status, Salary Range, Job URL, Location, Applied Date, Interview Date, Notes).
- **US-3.2:** As a user, I want to filter/search jobs by status or keyword and advance a job's status with one click—automatically awarding XP and unlocking badges.
- **US-3.3:** As a user, when I set a job's status to `Interview` with an `interviewDate`, I want it to automatically create a **Google Calendar event** (in Live Mode).

### Epic 4: Quest Board (To-Do List)
- **US-4.1:** As a user, I want to manage **Daily Quests**, **Weekly Boss Goals**, and standard **To-Dos** (Create, Edit, Complete, Delete).
- **US-4.2:** As a user, completing a quest awards XP, updates my streak, and shows visual feedback.

### Epic 5: Hunter Profile & Achievements
- **US-5.1:** As a user, I want to view and edit my **Profile Details** (Display Name, Target Roles, Bio, Resume URL, Portfolio URL).
- **US-5.2:** As a user, I want to view an **Achievements Gallery** showing unlocked badges (in color) and locked badges (muted with unlock hints).

### Epic 6: n8n Automation Hooks
- **US-6.1:** As a user, I want JobQuest to send outgoing webhooks to **n8n** when key events happen (e.g., `application_submitted`, `interview_booked`, `level_up`).
- **US-6.2:** As a user, I want n8n to be able to push new `Saved` job leads into my Google Sheet via a secured incoming GAS webhook (`apiKey`).

---

## 5. Out of Scope for MVP (v2 Backlog)
- Multi-user accounts / OAuth per-user databases
- AI resume tailoring / cover letter generator inside the app
- Mobile native app (desktop-first responsive web for MVP)
- Dark mode (Blue & White light theme only for MVP)

---

## 6. Success Metrics
- Zero `script.google.com` exposure and zero Google warning banners.
- Sub-second UI responsiveness in Demo Mode; clean loading states in Live Mode.
- Consistent daily usage tracked via Streak & XP progression.
