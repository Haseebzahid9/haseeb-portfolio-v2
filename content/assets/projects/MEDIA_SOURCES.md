# Project media sources

Every file here is a real capture of the owner's own software. Nothing is AI-generated. Recorded 8 December 2026.
Redaction: phone numbers and email addresses were hidden on screen during recording (visibility hidden on the elements that contained them). Nothing was added to any screen.

## job-portal-ats (database slug: `recruitment-management-system`; owner confirmed same project)

Repository: https://github.com/Haseebzahid9/multi-branch-ats-system (README stack: React 18 + Vite, React Router v6, Node.js + Express, MongoDB Atlas + Mongoose, JWT, Nodemailer via Gmail SMTP, Cloudinary).
Live site https://multi-branch-ats-system.vercel.app returned HTTP 500 on 8 Dec 2026; https://ats-job-portal.vercel.app (older version) loads but its job list fails.

| File | Source |
|---|---|
| `source-case-study.png` | Owner-supplied image (8 Dec 2026). Not for direct display: contains phone, email and unverified marketing figures |
| `cover-find-jobs.png`, `dashboard.png`, `manage-jobs.png`, `post-job.png` | Cropped from `source-case-study.png`, inside the browser bar. Home and profile screens left out (phone number, "Pakistan's #1", "1,200+ applicants") |
| `jobs-search.png`, `job-detail.png`, `admin-branches.png` | Captured from the repository code run locally (local MongoDB, the repository's own `backend/seeder.js` sample data) |
| `demo-job-search.webm` | Screen recording, same local run: Find Jobs, search "Engineer", open a job. Label as "Local demo with sample data" |
| `demo-admin.webm` | Screen recording, same local run, signed in as the seeded admin off camera: dashboard, Manage Jobs, Post New Job form, Branches |

## nexappra-software-house-website

Captured from the live https://nexappra.com/ (HTTP 200). Owner's exact role on this site and permission to show it (CONF-12) still to confirm.

| File | Source |
|---|---|
| `cover-1440.png` | First screen at 1440 x 900 |
| `fullpage-1440.png`, `fullpage-390.png` | Full page at 1440 and 390 px |
| `demo-scroll.webm` | Screen recording, slow scroll top to bottom at 1440 x 900 |

## shopease-ecommerce

Repository https://github.com/Haseebzahid9/shopease-ecommerce, static HTML opened from a clone.

| File | Source |
|---|---|
| `demo-walkthrough.webm` | Home, store and admin inventory pages, scrolled |

## student-activity-portal-2026

Repository https://github.com/Haseebzahid9/student-activity-portal-2026, `23F_0644_Haseeb.html` opened from a clone.

| File | Source |
|---|---|
| `demo-walkthrough.webm` | Full page scrolled |

## cpu-scheduling-simulator

Captured from the live https://cpu-scheduling-simulator-ten.vercel.app/ (repository https://github.com/Haseebzahid9/CPU-Scheduling-Simulator).

| File | Source |
|---|---|
| `cover-1440.png` | First screen at 1440 x 900 |
| `results-gantt.png`, `comparison.png` | After "Random" and "Run Simulation" |
| `demo-simulation.webm` | Screen recording: randomise processes, run, scroll through metrics and comparison |

## rag-document-assistant

No media yet. The repository's `screenshots/` folder holds only a placeholder, and running it needs a Gemini key. Use an illustration panel (Addendum 03 §6.2) or record a local run once a key is available.

## Notes for publishing (Prompt 7 and later)

- Videos are WebM (VP8) from Playwright, 1440 x 900; compress before upload and load with `preload="none"` and a poster.
- The ShopEase and portal screens contain emoji characters in the projects' own UI. The site's no-emoji rule covers this portfolio's own copy, not screenshots of other projects; flag if the owner wants them avoided.
- No media yet for: EYEON, Secure Document Management System, Used Car Price Prediction, AI GitHub Project Reviewer, Movie Recommendation System, Banking Management System and the smaller projects.

- 8 Dec: the blank loading lead-in (1.75 to 3.75 s) was trimmed from every demo video except demo-job-search.webm by re-recording each from the trim point in Chromium (VP8).
