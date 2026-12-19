# Product Backlog: JobQuest

**Prioritization Method:** MoSCoW (`Must` = MVP Gate, `Should` = MVP Polish, `Could` = v2)

---

## Milestone 1: PM Discovery & Design System (Current)
| ID | Story / Task | Priority | Status |
| :--- | :--- | :---: | :---: |
| PM-01 | Create `PRD.md` with user stories & acceptance criteria | Must | In Review |
| PM-02 | Create `DESIGN_SYSTEM.md` (Blue & White tokens & components) | Must | In Review |
| PM-03 | Create `ARCHITECTURE.md` (Proxy, GAS, Calendar, n8n) | Must | In Review |
| PM-04 | **PM Gate 1 Sign-Off** by Product Owner | Must | Pending |

---

## Milestone 2: Headless GAS Backend & n8n Contracts
| ID | Story / Task | Priority | Status |
| :--- | :--- | :---: | :---: |
| BE-01 | Google Sheet auto-initializer (`Profile`, `Jobs`, `Quests`, `Achievements`) | Must | Pending |
| BE-02 | `Code.gs` CRUD endpoints for `Jobs` & `Quests` | Must | Pending |
| BE-03 | Gamification engine (XP, Level, Streak, Combo, Badge unlocks) | Must | Pending |
| BE-04 | Google Calendar `CalendarApp` interview event sync | Must | Pending |
| BE-05 | Outgoing & incoming n8n webhook handlers + `N8N_WORKFLOWS.md` | Should | Pending |
| BE-06 | `SETUP_GUIDE.md` for GitHub cloners | Must | Pending |

---

## Milestone 3: Frontend App & Public Demo Mode
| ID | Story / Task | Priority | Status |
| :--- | :--- | :---: | :---: |
| FE-01 | Scaffold React + Vite + Tailwind with Blue & White Design System | Must | Pending |
| FE-02 | App Shell (Left Sidebar, Top Player XP Header, Toast notifications) | Must | Pending |
| FE-03 | Public Demo Mode store (`localStorage` + reset demo button) | Must | Pending |
| FE-04 | Dashboard page (Player stats, Pipeline funnel, Quests, Interviews) | Must | Pending |
| FE-05 | Jobs page (CRUD table, filters, modal, one-click status advance) | Must | Pending |
| FE-06 | Quests page (Daily Quests, Weekly Boss Goals, To-Do CRUD) | Must | Pending |
| FE-07 | Profile page (Editable details + Achievements badge gallery) | Must | Pending |

---

## Milestone 4: Cloudflare Edge Proxy & Launch
| ID | Story / Task | Priority | Status |
| :--- | :--- | :---: | :---: |
| OPS-01 | Cloudflare Pages Function `/functions/api/gas.js` with PIN check | Must | Pending |
| OPS-02 | PIN Login modal & Live/Demo mode switcher | Must | Pending |
| OPS-03 | End-to-end verification (`npm run build`, `wrangler pages dev`, live test) | Must | Pending |
| OPS-04 | GitHub push & Cloudflare Pages production deploy | Must | Pending |

---

## v2 Icebox (Post-MVP)
| ID | Idea | Priority |
| :--- | :--- | :---: |
| V2-01 | AI Cover Letter / Resume Keyword Matcher | Could |
| V2-02 | Kanban drag-and-drop board view for Jobs | Could |
| V2-03 | Weekly XP analytics chart (Recharts) | Could |
| V2-04 | Dark mode toggle | Could |
