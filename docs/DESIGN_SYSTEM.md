# Design System: JobQuest (Blue & White Edition)

**Aesthetic Direction:** Crisp, airy, desktop-first productivity meets lightweight RPG gamification. High-contrast white surfaces, structured cobalt/royal blue accents, subtle blue-tinted borders, and playful XP/badge highlights without clutter.

---

## 1. Color Palette

### Brand & Action Blues
| Token | Hex | Tailwind Equivalent | Usage |
| :--- | :--- | :--- | :--- |
| `brand-primary` | `#2563EB` | `blue-600` | Primary buttons, active nav, XP bar fill |
| `brand-hover` | `#1D4ED8` | `blue-700` | Hover state on primary buttons |
| `brand-deep` | `#1E3A8A` | `blue-900` | Hero player banner gradient / strong emphasis |
| `brand-soft` | `#EFF6FF` | `blue-50` | Active sidebar pill, subtle info banners, tag backgrounds |
| `brand-border` | `#BFDBFE` | `blue-200` | Highlighted card borders, focus rings |
| `brand-sky` | `#38BDF8` | `sky-400` | XP bar shimmer / level-up accent |

### White & Slate Surfaces
| Token | Hex | Tailwind Equivalent | Usage |
| :--- | :--- | :--- | :--- |
| `bg-canvas` | `#F8FAFC` | `slate-50` | Main desktop app background |
| `bg-surface` | `#FFFFFF` | `white` | Cards, modals, sidebar, tables |
| `border-subtle` | `#E2E8F0` | `slate-200` | Default card & table dividers |
| `text-primary` | `#0F172A` | `slate-900` | Headings, table titles, primary metrics |
| `text-secondary` | `#475569` | `slate-600` | Body copy, descriptions |
| `text-muted` | `#94A3B8` | `slate-400` | Placeholders, timestamps, locked badges |

### Semantic & Gamification Status
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `status-success` | `#10B981` (`emerald-500`) | Completed quests, `Offer` status, Streak flame |
| `status-warning` | `#F59E0B` (`amber-500`) | `Screening` / `Interview` highlights, Boss quests |
| `status-danger` | `#EF4444` (`red-500`) | `Rejected` status, delete confirmation |
| `status-info` | `#2563EB` (`blue-600`) | `Applied` status, XP gain toasts |

---

## 2. Typography

- **Primary Font:** `'Inter', system-ui, -apple-system, sans-serif`
- **Monospace (XP numbers, Level badges, Codes):** `'JetBrains Mono', ui-monospace, monospace` (with `tabular-nums` for aligned counters)

| Scale | Size / Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `page-title` | `24px / 32px` | `700` | Top of each view (`Dashboard`, `Job Board`, etc.) |
| `section-title` | `16px / 24px` | `600` | Card headers |
| `kpi-number` | `28px / 34px` | `700` | Dashboard stat numbers (`tabular-nums`) |
| `body` | `14px / 20px` | `400` | Table cells, quest titles, form labels |
| `caption` | `12px / 16px` | `500` | Badges, status pills, XP chips |

---

## 3. Layout & Spacing (Desktop-First)

- **App Shell:** Fixed left sidebar (`240px` wide, `#FFFFFF`, right border `#E2E8F0`) + fluid main content area (`#F8FAFC`, max-width `1280px`, `24px`–`32px` padding).
- **Top Player Bar:** Sticky `64px` header inside main area showing current mode pill (`Demo Mode` vs `Live Mode`), Level badge, XP bar, Streak counter (`🔥 5d`), and quick `+ Add Job` CTA.
- **Card Geometry:** `rounded-xl` (`12px`), `1px solid #E2E8F0`, `p-5` (`20px`) or `p-6` (`24px`), subtle shadow `0 1px 3px rgba(15, 23, 42, 0.04)`.

---

## 4. Core Component Patterns

1. **Player XP Progress Bar:**
   - Track: `#EFF6FF` (`blue-50`), height `10px`, `rounded-full`.
   - Fill: `linear-gradient(90deg, #2563EB, #38BDF8)` with smooth `transition-all duration-500`.
2. **Status Pills (Job Pipeline):**
   - `Saved`: `bg-slate-100 text-slate-700`
   - `Applied`: `bg-blue-50 text-blue-700 border border-blue-200`
   - `Screening`: `bg-sky-50 text-sky-700 border border-sky-200`
   - `Interview`: `bg-amber-50 text-amber-700 border border-amber-200`
   - `Offer`: `bg-emerald-50 text-emerald-700 border border-emerald-200`
   - `Rejected`: `bg-red-50 text-red-700 border border-red-200`
3. **XP Reward Toast:**
   - Appears bottom-right on any XP-earning action: white card with `#2563EB` left accent border, e.g., `+50 XP • Application Logged!`.
