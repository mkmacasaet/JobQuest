# n8n Automation & Webhook Contracts: JobQuest

JobQuest supports two-way automation with **n8n**:
1. **Outgoing Webhooks (GAS → n8n):** Triggered automatically when you log applications, book interviews, or level up.
2. **Incoming Webhooks (n8n → GAS):** Allows your n8n job-scraping or email-parsing workflows to push new `Saved` job leads directly into JobQuest.

---

## 1. Outgoing Webhooks (GAS → n8n)

Set `N8N_WEBHOOK_URL` in **Apps Script → Project Settings → Script Properties**.

### Event: `job_updated`
Fired when a job reaches `Applied`, `Screening`, `Interview`, or `Offer`.
```json
{
  "event": "job_updated",
  "timestamp": "2026-12-19T03:45:00.000Z",
  "data": {
    "job": {
      "id": "uuid-here",
      "company": "Acme Corp",
      "role": "Automation Engineer",
      "status": "Interview",
      "interviewDate": "2026-12-22T14:00:00",
      "jobUrl": "https://acme.com/jobs/123"
    },
    "xpGained": 150,
    "level": 3
  }
}
```

### Event: `level_up`
Fired when your XP crosses a new Level threshold.
```json
{
  "event": "level_up",
  "timestamp": "2026-12-19T03:45:00.000Z",
  "data": {
    "level": 3,
    "title": "Pipeline Ranger",
    "xp": 420
  }
}
```

---

## 2. Incoming Webhook (n8n → GAS)

Set `N8N_API_KEY` in **Apps Script → Project Settings → Script Properties**.

In your n8n **HTTP Request** node:
- **Method:** `POST`
- **URL:** Your GAS Web App `/exec` URL
- **Body Content Type:** `JSON` (or `text/plain`)
- **Body:**
```json
{
  "action": "n8nAddJob",
  "apiKey": "YOUR_N8N_API_KEY",
  "payload": {
    "company": "CloudScale AI",
    "role": "Solutions Engineer",
    "salaryRange": "$90k - $110k",
    "jobUrl": "https://cloudscale.ai/careers/42",
    "location": "Remote",
    "notes": "Found via n8n LinkedIn/RSS job alert"
  }
}
```
This automatically creates a `Saved` job in Google Sheets and awards `+10 XP`!
