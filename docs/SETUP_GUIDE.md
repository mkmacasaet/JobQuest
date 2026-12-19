# Setup & Deployment Guide: JobQuest

Follow these steps to deploy your own free, banner-free instance of **JobQuest**.

---

## Step 1: Create the Google Sheet & Apps Script Backend

1. Create a new **Google Sheet** (name it `JobQuest Database`).
2. Open **Extensions → Apps Script**.
3. Replace the default `Code.gs` with the contents of `gas-backend/Code.gs`.
4. In Apps Script **Project Settings** (gear icon), check **"Show appsscript.json manifest file in editor"** and replace it with `gas-backend/appsscript.json`.
5. Run the `setupDatabase` function once from the editor toolbar to create the 4 tabs (`Profile`, `Jobs`, `Quests`, `Achievements`) and grant Sheets + Calendar permissions.
6. *(Optional — n8n)* In **Project Settings → Script Properties**, add:
   - `N8N_WEBHOOK_URL`: Your n8n webhook URL
   - `N8N_API_KEY`: A secret random string for incoming n8n job leads
7. Click **Deploy → New deployment**:
   - **Type:** Web app
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
8. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

---

## Step 2: Run Locally (Demo Mode & Edge Proxy)

```bash
cd frontend
npm install
npm run dev
```
- **Demo Mode** works immediately with zero configuration.
- To test **Live Mode** locally with Cloudflare's Edge Proxy:
  1. Create `frontend/.dev.vars` (git-ignored):
     ```ini
     GAS_WEB_APP_URL=https://script.google.com/macros/s/YOUR_ID/exec
     APP_PIN=123456
     ```
  2. Build and run with Wrangler:
     ```bash
     npm run build
     npx wrangler pages dev dist
     ```

---

## Step 3: Deploy Free to Cloudflare Pages

1. Push your fork/repo to **GitHub**.
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Configure build settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Under **Settings → Environment variables**, add:
   - `GAS_WEB_APP_URL`: Your GAS `/exec` URL
   - `APP_PIN`: Your chosen personal PIN
5. Deploy! Your app is now live at `https://your-project.pages.dev` with **no Google warning banner** and **zero `script.google.com` URL exposure**.
