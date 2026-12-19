# JobQuest — Gamified Job Hunting Tracker

Turn your job hunt into an RPG. **JobQuest** is a clean, desktop-first web application that combines a full job application tracker, daily quest board, Google Calendar interview sync, and n8n automation—powered by **Google Apps Script + Google Sheets** as a $0 headless backend and hosted on **Cloudflare Pages** with a zero-exposure Edge Proxy.

> **Public Demo Mode Included:** Anyone visiting from GitHub can launch **Demo Mode** immediately with pre-loaded data—no Google account or setup required.

---

## Core Features (MVP)

- **Gamified Dashboard:** Player card with Level, XP progress bar, Rank title, Daily Streak, Combo multiplier, application pipeline summary, Today's Quests, and upcoming Google Calendar interviews.
- **Job Listing (Full CRUD):** Track applications across `Saved` → `Applied` → `Screening` → `Interview` → `Offer` / `Rejected`, earning XP as you progress.
- **Quest Board (To-Do List):** Daily Quests, Weekly Boss Goals, and standard to-dos with XP rewards and streak tracking.
- **Hunter Profile & Badges:** Manage target roles, bio, resume/portfolio links, and view unlocked Achievements.
- **Zero-Banner, Zero-URL-Leak Deployment:** Uses Cloudflare Pages Functions to proxy `/api/gas` requests server-side, eliminating the *"created by a Google Apps Script user"* banner and hiding `script.google.com` completely.

---

## Documentation

### Product & Technical Docs
| Document | Purpose |
| :--- | :--- |
| [Product Requirements Document (PRD)](./docs/PRD.md) | Problem statement, personas, user stories, acceptance criteria, and MVP scope |
| [Product Backlog](./docs/BACKLOG.md) | Prioritized MoSCoW backlog and milestone tracker |
| [Design System](./docs/DESIGN_SYSTEM.md) | Blue & White color palette, typography, spacing, and UI component specs |
| [System Architecture](./docs/ARCHITECTURE.md) | Decoupled frontend, Cloudflare Edge Proxy, GAS JSON API, and security model |

### Agile / Scrum Project Management
| Document | Purpose |
| :--- | :--- |
| [Scrum Charter](./docs/pm/SCRUM_CHARTER.md) | Roles, Sprint cadence, Fibonacci estimation, DoR & DoD |
| [Sprint Board](./docs/pm/SPRINT_BOARD.md) | Active Sprint board, story points, and 4-Sprint roadmap |
| [Risk Register (RAID)](./docs/pm/RISK_REGISTER.md) | Security, platform, quota, and UX risks with mitigations |
| [Sprint Review & Retro Log](./docs/pm/SPRINT_LOG.md) | Sprint outcomes, velocity, and retrospective notes |

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
- **Hosting & Edge Proxy:** Cloudflare Pages + Cloudflare Pages Functions (`$0/month`)
- **Backend & Database:** Google Apps Script (`ContentService`) + Google Sheets + Google Calendar
- **Automation:** n8n Webhooks
