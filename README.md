# Persian Post Coding Tool — Setup Guide

This is a minimal working version. It has three pieces:

1. **Google Sheet** — stores the posts and the coding results. Coders never open it directly.
2. **Google Apps Script** — a small backend that reads/writes the Sheet. Deployed as a private "web app" that only your static page talks to.
3. **`index.html`** — the coding interface, hosted for free on GitHub Pages.

---

## 1. Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet.
2. Rename the first tab to `Posts` (exact name matters).
3. In row 1, add these headers exactly, in this order:

   | A | B | C | D | E | F | G |
   |---|---|---|---|---|---|---|
   | id | text | category | note | coderId | timestamp | status |

4. Starting in row 2, fill in column **A** (a unique ID, e.g. `1`, `2`, `3…`) and column **B** (the Persian post text) for every post you want coded. Leave columns C–G empty — the script fills those in.

Example:

| id | text | category | note | coderId | timestamp | status |
|----|------|----------|------|---------|-----------|--------|
| 1 | سلام دنیا، این یک پست نمونه است | | | | | |
| 2 | متن دوم برای کدگذاری | | | | | |

---

## 2. Add the Apps Script backend

1. In your Sheet, go to **Extensions → Apps Script**.
2. Delete any placeholder code in `Code.gs`, and paste in the contents of the `Code.gs` file provided alongside this guide.
3. Click the disk icon (or **Ctrl/Cmd+S**) to save. Give the project a name if prompted (e.g. "Post Coding Backend").
4. Click **Deploy → New deployment**.
5. Click the gear icon next to "Select type" and choose **Web app**.
6. Set:
   - **Execute as:** `Me` (your account) — this is what keeps the Sheet private; the script runs with your permissions, not the coder's.
   - **Who has access:** `Anyone` — this allows the static page to call it without coders needing a Google login. (If your coders all have Google accounts and you want tighter access, you can choose "Anyone with Google account" instead — see note below.)
7. Click **Deploy**. The first time, Google will ask you to authorize the script — click through the consent screens (it will warn "Google hasn't verified this app" since it's your own script; click **Advanced → Go to [project name] (unsafe)** to proceed).
8. Copy the **Web app URL** it gives you (looks like `https://script.google.com/macros/s/AKfycb.../exec`). You'll paste this into the coding page.

**Important:** Coders will use this URL to talk to the script, but the script itself is the only thing with access to the Sheet — the URL does not expose the spreadsheet or let anyone open it directly.

> Note on access levels: if you set "Who has access" to "Anyone with Google account," Google will show a sign-in prompt to whoever opens the URL, and the request will carry their identity — but your code doesn't currently check who's calling, so this mainly adds a login step rather than real per-coder restriction. For a first working version, "Anyone" is simpler; you can tighten this later if needed.

### If you edit the Sheet or script later
Any time you change `Code.gs`, you need to go to **Deploy → Manage deployments → edit (pencil icon) → New version → Deploy** for the changes to take effect. Just saving the file isn't enough.

---

## 3. Set up the GitHub Pages site

1. Create a new **public** GitHub repository (see earlier steps in this conversation if you haven't done this before).
2. Add the `index.html` file provided alongside this guide to the repo (via "Add file → Upload files" on github.com, or `git add`/`commit`/`push` from the command line).
3. Go to the repo's **Settings → Pages**, set Source to your main branch and root folder, and save.
4. GitHub will give you a URL like `https://username.github.io/repo-name/`. Open it.

You do **not** need to edit `index.html` before uploading — the Apps Script URL is entered once, in the browser, the first time you open the page (see next step).

---

## 4. First run

1. Open your GitHub Pages URL.
2. On the setup screen, paste in the Apps Script **Web app URL** from step 2.8, and enter a short Coder ID (e.g. your initials).
3. Click **Start coding**. The tool will fetch the first uncoded post and remembers your setup in the browser (via `localStorage`), so you won't need to re-enter it next time on that device/browser.
4. Each coder does the same on their own device/browser, using the same Apps Script URL but their own Coder ID.

---

## Customizing the categories

Open `index.html` and find this block near the top of the `<script>` section:

```js
const CATEGORIES = [
  "Supportive",
  "Critical",
  "Neutral / Informational",
  "Not relevant"
];
```

Edit the list to whatever categories your coding scheme needs, then re-upload the file to GitHub (Pages updates automatically within a minute or so).

---

## Known limitations of this minimal version (fine to improve later)

- **No reservation system:** if two coders load the page at nearly the same moment, they could both be shown the same next post. Whoever submits first "wins"; the second coder's submission will just overwrite the same row. For small teams coding sequentially this is rarely an issue — let me know if you want a locking/assignment system added.
- **No per-coder authentication:** the Coder ID is self-reported (typed in by the coder), not verified against a login. This is enough for a small trusted team; if you need real authentication, we can add Google sign-in restriction.
- **No pagination/search UI:** it's strictly "one post at a time, in sheet order." 

Happy to extend this once the basic flow is working for you — e.g. random post assignment, double-coding for inter-rater reliability, a progress dashboard, or CSV export.
