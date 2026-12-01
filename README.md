# Dunecrest Forecast Desk — Group 2, C2-A Demand & Reorder Planner

Classroom prototype for the fictional Dunecrest Wholesale W.L.L. case. Live site:
https://dunecrest-forecast-desk.netlify.app (deployed by Netlify from this repository).

Rules applied: `RULES/PLANNING_RULES_PR-C2.md` (P1–P12) from the issued pack. All data is fictional teaching data.

## What is in this repo

| Path | What it is |
|---|---|
| `public/index.html` | The whole prototype (forecasts, lock, MAE, ROP, dashboard). Data from the pack is embedded. |
| `public/auth.js` | Microsoft sign-in through Firebase Authentication. No usernames or passwords are stored here. |
| `public/firebase-config.js` | Firebase **public** web config + allowed e-mail domains. |
| `netlify/functions/ai-chat.mts` | Server-side AI chat. Checks the user's sign-in, then calls OpenRouter with a key kept only in Netlify. |
| `netlify.toml` | Netlify settings (publish `public/`, functions folder). |

## Sign-in

* Only `@polytechnic.bh` and `@student.polytechnic.bh` Microsoft accounts are allowed.
* Passwords are handled by Microsoft; the site never sees or stores them.
* **Limitation:** this is a static site, so the sign-in hides the app in the browser but the page's
  data is still downloadable by someone who reads the source. That is acceptable for fictional
  teaching data; a real system would serve data from a server only after checking the user.
  The AI chat function *is* protected on the server (it rejects requests without a valid sign-in).

## Netlify environment variables (set in Netlify, never in GitHub)

| Name | Value |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter key (scope: Functions) |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `ALLOWED_EMAIL_DOMAINS` | optional, default `polytechnic.bh,student.polytechnic.bh` |
| `OPENROUTER_MODEL` | optional, default `openrouter/free` |

## SKU-F

SKU-F rows for W49–W52 (from `SKU-F_HOLDOUT_W49-W52.csv`) were added to the released holdout data.
SKU-F has no W01–W48 history and no SKU master row, so under PR-C2:

* B1, B2, B3 at W48: `CANNOT DETERMINE` (P5–P6)
* MAE: `CANNOT DETERMINE`; no baseline can be chosen (P8–P9)
* ROP: `CANNOT DETERMINE — insufficient history (4 eligible weeks)` (P11) — the planner must set a provisional policy.

SKU-A to SKU-E results are unchanged by this addition (checked against the previous version).

## Change log

* 2026-12-01 — moved to GitHub; Microsoft/Firebase sign-in; OpenRouter key removed from the page and moved to a
  Netlify function; SKU-F holdout rows added.
