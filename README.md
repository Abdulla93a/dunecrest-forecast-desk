# Dunecrest Forecast Desk — Group 2, C2-A Demand & Reorder Planner

Classroom prototype for the fictional Dunecrest Wholesale W.L.L. case. Live site:
https://dunecrest-forecast-desk.netlify.app (deployed by Netlify from this repository).

Rules applied: `RULES/PLANNING_RULES_PR-C2.md` (P1–P12) from the issued pack. All data is fictional teaching data.

## What is in this repo

| Path | What it is |
|---|---|
| `public/index.html` | The whole prototype (forecasts, lock, MAE, ROP, dashboard). Data from the pack is embedded. |
| `public/auth.js` | Sign-in, change password and shared change log (Firebase). No usernames or passwords are stored here. |
| `public/firebase-config.js` | Firebase **public** web config (not secret). |
| `netlify.toml` | Netlify settings (publish `public/`). |
| `firestore.rules` | Security rules for the shared change log and shared group data (published in the Firebase console). |

## Sign-in

* Users sign in with a **username** (first name) and a password (Firebase Authentication, project `dunecrest-forecast-desk`).
* Accounts: `abdulaziz`, `abdulla`, `husain`, `mahmood`, `khaled`, `tutor`, added by the group admin in
  Firebase console > Authentication > Users > Add user. Firebase stores each account under an internal
  address `<username>@dunecrest-forecast-desk.firebaseapp.com`; users never see or type it.
  Self sign-up is switched off.
* Passwords: at least 6 characters (Firebase rule). Users change their own password in the app
  (user menu > Change password). Forgotten passwords are reset by the admin in the Firebase console.
* No usernames or passwords are stored in this repository or in the page.
* **Limitation:** this is a static site, so the sign-in hides the app in the browser but the page's
  data is still downloadable by someone who reads the source. That is acceptable for fictional
  teaching data; a real system would serve data from a server only after checking the user.

## Where the data is kept

* **Group data** — the lock, the W49–W52 rows, uploaded products and test rows — is saved in Firestore
  (`shared/state`). Every signed-in member, on any browser or device, loads the same copy when they sign in.
  The browser's own storage is only a local copy.
* A browser copy of the released W49–W52 file saved before SKU-F was added is upgraded automatically.

## Change logs

* **App actions** (sign-ins, password changes, locks, data added, tests…) are written to a shared
  Firestore log (`audit` collection) and shown on the Audit log page. Entries can be added but never
  edited or deleted (`firestore.rules`). Passwords are never logged.
* **Code changes** are logged by Git: see this repository's commit history.

## AI chat

The AI chat calls OpenRouter (`openrouter/free`) from the browser with the group's $0-limit key. The key is **not** in GitHub:
it is kept in the Netlify environment variable `OPENROUTER_KEY`, and the build command in `netlify.toml` writes it into
the published page (the repository only holds the placeholder `__OPENROUTER_KEY__`). To change the key, update the variable
in Netlify and redeploy.

## SKU-F

SKU-F rows for W49–W52 (from `SKU-F_HOLDOUT_W49-W52.csv`) were added to the released holdout data.
SKU-F has no W01–W48 history and no SKU master row, so under PR-C2:

* B1, B2, B3 at W48: `CANNOT DETERMINE` (P5–P6)
* MAE: `CANNOT DETERMINE`; no baseline can be chosen (P8–P9)
* ROP: `CANNOT DETERMINE — insufficient history (4 eligible weeks)` (P11) — the planner must set a provisional policy.

SKU-A to SKU-E results are unchanged by this addition (checked against the previous version).

## Change log

* 2026-12-01 — repository made public so Netlify can auto-publish every push (Netlify Personal plan limit on private repos).
* 2026-12-01 — moved to GitHub; Firebase sign-in (first name + password); shared change log; SKU-F holdout rows added.
