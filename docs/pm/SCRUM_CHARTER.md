# Agile / Scrum Charter: JobQuest

**Methodology:** Agile / Scrum (Solo-Founder + AI Team)  
**Product Owner (PO):** Marc Kim Macasaet  
**Scrum Master & Engineering:** Antigravity AI  

---

## 1. Scrum Roles & Responsibilities

| Role | Owner | Responsibilities |
| :--- | :--- | :--- |
| **Product Owner (PO)** | Marc | Owns the vision, prioritizes the Product Backlog, clarifies requirements, and signs off at each Sprint Review (PM Gate). |
| **Scrum Master / Dev Team** | Antigravity | Facilitates Scrum ceremonies, removes technical blockers, estimates story points, builds increments, and maintains DoD quality. |

---

## 2. Sprint Cadence & Ceremonies

| Ceremony | Timing | Purpose |
| :--- | :--- | :--- |
| **Sprint Planning** | Start of each Sprint | Select stories from `BACKLOG.md`, confirm Sprint Goal, and commit story points to `SPRINT_BOARD.md`. |
| **Async Standup** | During execution | Brief progress update: what was completed, what is next, and any blockers. |
| **Sprint Review (PM Gate)** | End of each Sprint | Demo the working increment against Acceptance Criteria; PO accepts or requests changes. |
| **Sprint Retrospective** | After Sprint Review | Record what went well, what to improve, and action items in `SPRINT_LOG.md`. |

---

## 3. Estimation Scale (Fibonacci Story Points)
- **1 pt:** Trivial config or doc update (< 15 min)
- **2 pts:** Small, well-defined component or endpoint
- **3 pts:** Standard feature (e.g., CRUD modal, GAS handler)
- **5 pts:** Complex integration (e.g., Calendar sync + XP engine, Edge Proxy + Auth)
- **8 pts:** Large epic-level work (should be split before entering a Sprint)

---

## 4. Definition of Ready (DoR)
A Product Backlog Item (PBI) is ready for a Sprint when:
- [ ] User story is clearly written (`As a... I want... So that...`)
- [ ] Acceptance criteria are explicit and testable
- [ ] Dependencies and external APIs (Sheets, Calendar, n8n) are identified
- [ ] Story points are estimated

## 5. Definition of Done (DoD)
A Sprint Backlog Item is **Done** only when:
- [ ] Code/documentation is written in `job-quest/` with zero hardcoded secrets
- [ ] Automated build/checks pass (`npm run build`, syntax/lint clean)
- [ ] Acceptance criteria from `PRD.md` are verified
- [ ] Relevant documentation (`README.md`, `SETUP_GUIDE.md`, etc.) is updated
- [ ] Product Owner approves at Sprint Review
