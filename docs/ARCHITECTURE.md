# System Architecture: JobQuest

## 1. High-Level Architecture

JobQuest uses a **Decoupled Serverless Architecture** designed to cost **$0/month** while solving two major limitations of standard Google Apps Script (GAS) web apps:
1. **No Google Warning Banner:** Users never load HTML from `script.google.com`, so the *"This application was created by a Google Apps Script user"* banner never appears.
2. **No `script.google.com` URL Exposure:** The browser only communicates with `/api/gas` on your own Cloudflare Pages domain (`your-app.pages.dev`).

```mermaid
flowchart TB
    subgraph Client["Browser (React + Vite + Tailwind)"]
        UI["UI Pages (Dashboard, Jobs, Quests, Profile)"]
        Router["API Client (api.js)"]
        DemoStore["Demo Store (localStorage)"]
    end

    subgraph Edge["Cloudflare Pages (Free Tier)"]
        Static["Static Assets (HTML/CSS/JS)"]
        Proxy["Pages Function (/functions/api/gas.js)"]
    end

    subgraph Google["Google Workspace / Apps Script"]
        GAS["Code.gs (Headless JSON API)"]
        Sheets["Google Sheets (4 Tabs)"]
        Calendar["Google Calendar"]
    end

    subgraph Auto["n8n Automation"]
        N8N["n8n Webhooks"]
    end

    UI --> Router
    Router -->|"Demo Mode"| DemoStore
    Router -->|"Live Mode (X-App-Pin)"| Proxy
    Proxy -->|"Server-side fetch (env.GAS_WEB_APP_URL)"| GAS
    GAS <--> Sheets
    GAS --> Calendar
    GAS -->|"Outgoing Event"| N8N
    N8N -->|"Incoming Job Lead (apiKey)"| GAS
```

---

## 2. Request & Security Flow (Live Mode)

1. The user enters their **PIN** in the UI. It is stored in `sessionStorage` and sent in the `X-App-Pin` header on requests to `/api/gas`.
2. **Cloudflare Pages Function (`/functions/api/gas.js`)**:
   - Compares `X-App-Pin` against `env.APP_PIN` (configured in Cloudflare Dashboard).
   - Rejects unauthorized requests immediately with `401 Unauthorized`.
   - Reads `env.GAS_WEB_APP_URL` from server-side environment variables and forwards the `GET`/`POST` request to Google Apps Script with `redirect: "follow"`.
   - Returns the JSON response to the browser with `Cache-Control: no-store`.
3. **Why This Eliminates CORS Issues:**
   - The browser only makes same-origin requests to `/api/gas`.
   - Server-to-server `fetch()` from Cloudflare's edge to `script.google.com` is not subject to browser CORS preflight restrictions.

---

## 3. Public Demo Mode (For GitHub Visitors)

- When a visitor opens the app without entering a PIN, they can click **"Try Demo Mode"**.
- `api.js` switches to `DemoStore`, which seeds `localStorage` with realistic sample jobs, quests, profile stats, and badges.
- All CRUD operations and XP/leveling calculations run identically in the browser, and a **"Reset Demo"** button restores the initial state.

---

## 4. Google Apps Script Backend (`gas-backend/Code.gs`)

- **Transport:** `doGet(e)` and `doPost(e)` return `ContentService.createTextOutput(JSON.stringify(...)).setMimeType(ContentService.MimeType.JSON)`.
- **Deployment:**
  - Execute as: **Me**
  - Who has access: **Anyone** (protected by the Cloudflare Edge Proxy PIN + optional `apiKey` for n8n incoming webhooks).
- **Integrations:**
  - `SpreadsheetApp`: Reads/writes `Profile`, `Jobs`, `Quests`, and `Achievements` tabs.
  - `CalendarApp`: Creates interview events on your primary Google Calendar when a job moves to `Interview` with an `interviewDate`.
  - `UrlFetchApp`: Sends non-blocking JSON payloads to `N8N_WEBHOOK_URL` (stored in GAS Script Properties).
