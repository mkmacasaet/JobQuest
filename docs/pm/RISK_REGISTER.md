# Risk & Impediment Register (RAID Log): JobQuest

| ID | Category | Description | Likelihood | Impact | Mitigation / Contingency | Status |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **R-01** | Security | Accidental commit of `GAS_WEB_APP_URL` or `APP_PIN` to public GitHub repo | Medium | High | Strict `.gitignore` for `.env`/`.dev.vars`; store all secrets in Cloudflare Pages Env Vars & GAS Script Properties. | Mitigated |
| **R-02** | Platform | Google Apps Script `ContentService` returns `302` redirect + lacks `OPTIONS` CORS preflight | High | High | Route all Live Mode traffic through Cloudflare Pages Function (`/api/gas`) with `redirect: "follow"` on same-origin. | Mitigated |
| **R-03** | Platform | Google Apps Script *"created by a Google Apps Script user"* banner | High | Medium | Never serve `HtmlService` to users; GAS is strictly a headless JSON API. | Mitigated |
| **R-04** | Reliability | n8n webhook downtime or slow response blocking GAS `doPost` | Medium | Low | Wrap `UrlFetchApp` in `try/catch` with short timeout so n8n failures never break Job/Quest saves. | Planned |
| **R-05** | Quota | GAS daily `UrlFetchApp` or `CalendarApp` quota limits | Low | Medium | Single-user app stays well under free Gmail quotas (20k URL fetches/day, 5k calendar events/day). | Accepted |
| **R-06** | UX | GitHub visitors cannot test Live Mode without a PIN | High | Medium | Provide 1-click **Public Demo Mode** backed by `localStorage` mock data. | Mitigated |
