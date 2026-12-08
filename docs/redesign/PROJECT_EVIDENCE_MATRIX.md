# Project evidence matrix (Prompt 2, 8 December 2026)

Sources: CV (`content/assets/Haseeb-Raza-Resume.pdf`), public repositories under github.com/Haseebzahid9, live sites, owner answers in chat. Media files are listed in `content/assets/projects/MEDIA_SOURCES.md`. "Not known" fields are left empty in the database.

## Main projects

| Project (slug) | Status | Problem | Verified features | My role / team | Stack | Architecture evidence | Repo / demo | Media | Missing |
|---|---|---|---|---|---|---|---|---|---|
| EYEON (`eyeon-cctv-threat-detection`) | not set | Watching live CCTV for weapons and fights | University CCTV computer-vision project (FYP-I): object detection (guns, knives), fight recognition, tracking, dashboard, incident management, personnel authorisation, reporting | Team; my part: React/Vite dashboard, SQLite, incidents, authorisation, reporting via FastAPI | YOLO11s, MMAction2, BoT-SORT, ByteTrack, React, Vite, SQLite, FastAPI | CV only; no public code | none / none | none | team size, status, dates, repo, screenshots, diagram, results |
| Secure Document Management System (`secure-document-management-system`) | not set | Sharing documents with controlled access | RBAC, per-document permissions, share and revoke, AES-256-GCM, Argon2id, X25519, Ed25519, TOTP, 30 Pytest cases | not stated | Python, Flask, Pytest | CV only | none / none | none | solo or team, dates, repo, screenshots |
| Recruitment Management System (`recruitment-management-system`) | not set | Hiring across branches | Job postings, resume upload, application tracking, interviews, role-based access, Cloudinary, Gmail email | Owner: same project as "Job Portal ATS"; solo or team not stated | React 18, Vite, Node.js, Express, MongoDB, JWT, Nodemailer, Cloudinary | README structure and API table; run locally | multi-branch-ats-system / none (both Vercel sites broken) | 7 screens, 2 videos | working live demo, dates, team |
| NexAppra website (`nexappra-software-house-website`, draft) | Shipped | Company website | Services, projects, team, contact (CV) | Owner confirmed it is his work; exact role not stated | HTML, CSS, JavaScript (CV) | live site | none / nexappra.com | 3 screens, 1 video | exact role, dates; confirm the stack, since the live site has a 3D model and chat widget the CV does not mention |
| CPU Scheduling Simulator (`cpu-scheduling-simulator`) | Shipped | Seeing how scheduling algorithms behave | FCFS, SJF, Round Robin, Priority; Gantt chart; metrics; comparison; CSV export | author of repo | HTML, CSS, JavaScript | README data-flow section | CPU-Scheduling-Simulator / cpu-scheduling-simulator-ten.vercel.app | 3 screens, 1 video | dates, course or personal |
| ShopEase (`shopease-ecommerce`) | Coursework (repo: assignment 3) | Store front and inventory | Product grid, search, category filter, stock badges, cart, admin inventory, localStorage | author | HTML, CSS, JavaScript | README module table | shopease-ecommerce / Netlify | 1 video, 4 stored captures, repo screenshots | dates |
| Student Activity Portal (`student-activity-portal-2026`) | Coursework (repo: assignment 4) | Campus events and societies | Events, registration, societies, Bootstrap layout | author; the page shows team photos, confirm whether solo | HTML, Bootstrap 5 | single HTML file | student-activity-portal-2026 / none | 1 video, 2 stored captures | solo or team |
| AI GitHub Project Reviewer (`ai-github-project-reviewer`) | not set | Quick review of a repository | Static analysis, security flags, README grading, score, Gemini review, SQLite history, PDF export, tests | CV "developed" | React 18, Vite, Tailwind, FastAPI, SQLite, Gemini, GitHub API | backend routers and services in repo | ai-github-reviewer / none | none | Gemini key to record it, dates |
| RAG Document Assistant (`rag-document-assistant`) | not set | Questions over your own documents | PDF/TXT/MD upload, chunking, FAISS, citations, chat history, tests | author of repo | Python, Streamlit, FAISS, Sentence Transformers, Gemini | README module list | RAG-Document-Assistant / none | none | Gemini key to record it |
| Movie Recommendation System (`movie-recommendation-system`) | Coursework (AI lab) | Choosing a film | BFS, DFS, A*, heuristics, CSP filtering, K-Means, ANN, NLP similarity, dashboard | Team of 3 (README); my part not stated | Python, Streamlit, Scikit-learn, Pandas, NumPy | README technique table | AI_Movie_Recommendation_System / none | none (can be run locally) | my contribution |
| Used Car Price Prediction (`used-car-price-prediction`) | not set | Pricing used cars in Pakistan | About 90,000 listings, 15 regressors, 5-fold CV, HistGradientBoosting, 8.6% MAPE, R2 0.927 | CV | Python, Scikit-learn, Pandas, NumPy, TF-IDF | CV only | none / none | none | repo or notebook, a real chart |
| Banking Management System (`banking-management-system`) | not set | Accounts, transactions, loans | Normalised schema, stored procedures, triggers | CV | MySQL, HTML, CSS, JavaScript | CV only | none / none | none | schema diagram, screenshots, repo |

## Smaller work ("Other work")

| Project | Evidence | Missing |
|---|---|---|
| Sudoku in C++ | repo README and screenshots | course or personal |
| Dynamic Word Search | repo README and screenshots | course or personal |
| Ping pong in assembly | repo README and source | screenshot |
| Tic-Tac-Toe AI, AI chatbot, Networking toolkit | GitHub profile README only; no matching public repository found | repo links, or hide them |

## Four featured projects (recommendation)

| Order | Project | Why |
|---|---|---|
| 1 | Recruitment Management System | Full-stack, most screens and videos |
| 2 | NexAppra Software House website | Real, live, from the internship company |
| 3 | CPU Scheduling Simulator | Live demo, real run results |
| 4 | ShopEase | Real media and live link; the weakest of the four (assignment) |

EYEON and the Secure Document Management System are stronger work than numbers 3 and 4 but have no media. Add these files to `content/assets/projects/<slug>/` and they can take those places:

| File | Content |
|---|---|
| `cover.png` | The main screen, at least 1440 px wide, no personal data or real faces |
| `fullpage.png` | One long screen of the dashboard |
| `demo.mp4` | 20 to 60 seconds, no sound needed |
| `diagram.png` | How the parts connect |

Featured flags are not changed yet: Prompt 7 uploads the media, publishes NexAppra and sets the four.
