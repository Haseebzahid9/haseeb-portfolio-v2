import "server-only";
import type { PublicSettings } from "@/lib/schemas/settings";
import type { ProjectSummary } from "@/lib/projects";
import type {
  Certificate,
  EducationEntry,
  ExperienceEntry,
  ProjectDetail,
  SkillGroup,
} from "@/server/services/public-content";

/**
 * The portfolio's content as the CV states it (Haseeb's CV.pdf, content/assets). Used when no database is
 * configured, so a local run shows the real content instead of [TBD] everywhere. Every sentence below restates
 * the CV: nothing here adds a date, metric, role, status or link the CV does not give. Facts the CV does not
 * give (project status, period, role, links, images) stay null and show as [TBD].
 */

export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/\+/g, "p")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ---------- Skills (CV: Professional Skills) ---------- */

export const skillGroupsCv: { name: string; skills: string[] }[] = [
  { name: "Languages", skills: ["JavaScript", "Python", "C++", "SQL", "HTML", "CSS"] },
  { name: "Frontend", skills: ["React.js", "React Native", "Vite", "Tailwind CSS", "Bootstrap", "Figma"] },
  { name: "Backend", skills: ["Node.js", "Express.js", "FastAPI", "Flask", "RESTful APIs", "GitHub API"] },
  { name: "Databases", skills: ["MongoDB", "MySQL", "SQLite"] },
  {
    name: "AI and machine learning",
    skills: [
      "YOLO11s",
      "MMAction2",
      "K-Means",
      "ANN",
      "CSP",
      "MediaPipe",
      "RAG",
      "LangChain",
      "LLM integration",
      "Prompt engineering",
      "Google Gemini",
      "FAISS",
      "Embeddings",
    ],
  },
  { name: "Computer vision", skills: ["Object detection", "Action recognition", "BoT-SORT", "ByteTrack"] },
  { name: "Security", skills: ["AES", "DES", "SHA-256", "SHA-512", "RSA", "Authentication", "Access control"] },
  { name: "Data science", skills: ["Pandas", "NumPy", "Scikit-learn", "Matplotlib", "Seaborn", "TF-IDF"] },
  {
    name: "Tools",
    skills: ["Git", "GitHub", "Docker", "CI/CD", "VS Code", "Pytest", "Streamlit", "MySQL Workbench", "MS Excel", "Cloudinary"],
  },
];

/* ---------- Projects (CV: Projects) ---------- */

export type CvProject = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  featured: boolean;
  teamNote?: string;
  tech: string[];
  /** Section bodies, restating the CV paragraph. */
  overview: string;
  points: string[];
  results?: string;
  /** Shown in the "Other work" list with this one line (Addendum 01 section 9) instead of as a case study. */
  otherWorkLine?: string;
  /** Kept out of the public site until the owner confirms it. */
  draft?: boolean;
};

export const projectsCv: CvProject[] = [
  {
    slug: "eyeon-cctv-threat-detection",
    title: "EYEON: AI-Powered CCTV Threat Detection System",
    category: "computer-vision",
    summary:
      "A team project (FYP-I) that monitors one or two live IP CCTV streams for restricted objects such as guns and knives, and for physical fights.",
    featured: true,
    tech: ["YOLO11s", "MMAction2", "BoT-SORT", "ByteTrack", "React.js", "Vite", "SQLite", "FastAPI"],
    overview:
      "EYEON is a team project, developed as part of the first final year project course (FYP-I). It monitors 1 to 2 live IP CCTV streams to detect restricted objects, including guns and knives, and physical fights.",
    points: [
      "YOLO11s for object detection",
      "MMAction2 for fight recognition",
      "BoT-SORT and ByteTrack for tracking",
      "My contribution: the React and Vite dashboard, SQLite integration, incident management, personnel authorisation, and reporting through a FastAPI backend",
    ],
  },
  {
    slug: "secure-document-management-system",
    title: "Secure Document Management System",
    category: "web-application",
    summary:
      "A Python and Flask application for secure document management and sharing, with role-based access control and document-level permissions.",
    featured: true,
    tech: ["Python", "Flask", "AES", "Pytest", "Authentication", "Access control"],
    overview:
      "A secure document management and sharing application built with Python and Flask. It implements role-based access control, document-level permissions, and secure sharing and revocation.",
    points: [
      "AES-256-GCM encryption",
      "Argon2id password hashing",
      "X25519 key exchange",
      "Ed25519 digital signatures",
      "TOTP-based two-factor authentication",
      "30 automated Pytest cases covering authentication, access control and session security",
    ],
  },
  {
    slug: "used-car-price-prediction",
    title: "Used Car Price Prediction",
    category: "ai",
    summary:
      "A data science project that predicts used car prices in Pakistan from about 90,000 PakWheels listings.",
    featured: false,
    tech: ["Python", "Pandas", "NumPy", "Scikit-learn", "TF-IDF", "Matplotlib", "Seaborn"],
    overview:
      "I analysed approximately 90,000 PakWheels listings to predict used car prices in Pakistan. The work included data cleaning, feature engineering and TF-IDF analysis.",
    points: [
      "15 regression algorithms evaluated with 5-fold cross-validation",
      "A tuned HistGradientBoosting model selected",
    ],
    results:
      "The selected model reached an 8.6% MAPE and an R2 score of 0.927 on unseen test data, after 15 regression algorithms were compared with 5-fold cross-validation.",
  },
  {
    slug: "ai-github-project-reviewer",
    title: "AI GitHub Project Reviewer",
    category: "ai",
    summary:
      "A full-stack application that analyses GitHub repositories with the GitHub API and the Google Gemini API.",
    featured: false,
    tech: ["React.js", "FastAPI", "Google Gemini", "GitHub API", "SQLite"],
    overview:
      "A full-stack AI-powered application built with React.js and FastAPI. It integrates the Google Gemini API and the GitHub API to analyse repositories.",
    points: [
      "Code-quality analysis",
      "Detection of potential security vulnerabilities",
      "Repository scoring",
      "AI-generated review summaries",
      "SQLite-based review history",
      "PDF report generation",
    ],
  },
  {
    slug: "recruitment-management-system",
    title: "Recruitment Management System",
    category: "web-application",
    summary:
      "A full-stack recruitment platform with job postings, resume uploads, application tracking and interview management.",
    featured: false,
    tech: ["React.js", "Node.js", "Express.js", "MongoDB", "Cloudinary"],
    overview: "A full-stack recruitment platform built with React.js, Node.js, Express.js and MongoDB.",
    points: [
      "Job postings",
      "Resume uploads",
      "Application tracking",
      "Interview management",
      "Role-based access control",
      "Cloudinary for file storage and Gmail SMTP for email notifications",
    ],
  },
  {
    slug: "movie-recommendation-system",
    title: "Movie Recommendation System",
    category: "ai",
    summary:
      "A personalised movie recommender that combines K-Means clustering and an artificial neural network, filtered by user preferences.",
    featured: false,
    tech: ["Python", "K-Means", "ANN", "CSP", "Pandas", "NumPy", "Scikit-learn", "Streamlit"],
    overview:
      "A personalised movie recommendation system built with Python, K-Means clustering and Artificial Neural Networks (ANN).",
    points: [
      "Constraint Satisfaction Problems (CSP) filter recommendations based on user preferences",
      "Pandas, NumPy and Scikit-learn for data processing",
      "Streamlit for the interactive interface",
    ],
  },
  {
    slug: "banking-management-system",
    title: "Banking Management System",
    category: "database",
    summary:
      "A banking application built on MySQL to manage accounts, transactions and loans, with stored procedures and triggers.",
    featured: false,
    tech: ["MySQL", "HTML", "CSS", "JavaScript"],
    overview: "A banking application using MySQL, HTML, CSS and JavaScript to manage accounts, transactions and loans.",
    points: [
      "Normalised database schemas",
      "Stored procedures and triggers for deposits, withdrawals, automatic balance updates and transaction tracking",
    ],
  },
  // Small GitHub projects for the "Other work" list. Facts: the GitHub profile as read on 2026-12 (RESEARCH_REFERENCES 1.2).
  // Repository links stay empty until the owner confirms the exact repository names.
  {
    slug: "sudoku-in-cpp",
    title: "Sudoku in C++",
    category: "game",
    summary: "A Sudoku program written in C++.",
    featured: false,
    tech: ["C++"],
    overview: "A Sudoku program written in C++.",
    points: [],
    otherWorkLine: "A Sudoku program written in C++.",
  },
  {
    slug: "dynamic-word-search",
    title: "Dynamic Word Search",
    category: "game",
    summary: "A two-dimensional word guess game written in C++.",
    featured: false,
    tech: ["C++"],
    overview: "A two-dimensional word guess game written in C++.",
    points: [],
    otherWorkLine: "A two-dimensional word guess game written in C++.",
  },
  {
    slug: "ping-pong-in-assembly",
    title: "Ping pong in assembly language",
    category: "game",
    summary: "A ping pong game written in assembly language.",
    featured: false,
    tech: [],
    overview: "A ping pong game written in assembly language.",
    points: [],
    otherWorkLine: "A ping pong game written in assembly language.",
  },
  {
    slug: "tic-tac-toe-ai",
    title: "Tic-Tac-Toe AI",
    category: "ai",
    summary: "A Tic-Tac-Toe opponent that uses minimax with alpha-beta pruning.",
    featured: false,
    tech: [],
    overview: "A Tic-Tac-Toe opponent that uses minimax with alpha-beta pruning.",
    points: [],
    otherWorkLine: "A Tic-Tac-Toe opponent that uses minimax with alpha-beta pruning.",
  },
  {
    slug: "ai-chatbot-custom-personality",
    title: "AI chatbot with a custom personality",
    category: "ai",
    summary: "A chatbot with a custom personality, written in Python.",
    featured: false,
    tech: ["Python"],
    overview: "A chatbot with a custom personality, written in Python.",
    points: [],
    otherWorkLine: "A chatbot with a custom personality, written in Python.",
  },
  {
    slug: "networking-toolkit",
    title: "Networking toolkit",
    category: "systems",
    summary: "A networking toolkit with a socket-based client and server.",
    featured: false,
    tech: [],
    overview: "A networking toolkit with a socket-based client and server.",
    points: [],
    otherWorkLine: "A networking toolkit with a socket-based client and server.",
  },
  {
    slug: "shopease-ecommerce",
    title: "ShopEase",
    category: "web-application",
    summary: "An e-commerce project; its main language on GitHub is CSS.",
    featured: false,
    tech: ["CSS"],
    overview: "An e-commerce project; its main language on GitHub is CSS.",
    points: [],
    otherWorkLine: "An e-commerce project; its main language on GitHub is CSS.",
  },
  {
    slug: "student-activity-portal-2026",
    title: "Student activity portal 2026",
    category: "web-application",
    summary: "A Bootstrap 5 portal for the FAST-NU CFD campus.",
    featured: false,
    tech: ["HTML","Bootstrap"],
    overview: "A Bootstrap 5 portal for the FAST-NU CFD campus.",
    points: [],
    otherWorkLine: "A Bootstrap 5 portal for the FAST-NU CFD campus.",
  },
  {
    // Draft only. Facts: the earlier CV (RESEARCH_REFERENCES 1.1). Permission to show it is still open (CONF-12).
    slug: "nexappra-software-house-website",
    title: "NexAppra Software House website",
    category: "website",
    summary: "A responsive website with sections for services, projects, team and a contact form.",
    featured: false,
    tech: ["HTML", "CSS", "JavaScript"],
    overview: "A responsive website for NexAppra Software House, built with HTML, CSS and JavaScript. It has sections for services, projects, the team and a contact form.",
    points: [],
    draft: true,
  },
];

export const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

function toSummary(project: CvProject, index: number): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    category: project.category,
    status: null,
    role: null,
    teamSize: null,
    periodStart: null,
    periodEnd: null,
    isOngoing: false,
    isFeatured: project.featured,
    featuredOrder: project.featured ? index + 1 : null,
    publishedAt: new Date(Date.UTC(2026, 0, 1) - index * 1000).toISOString(),
    repoUrl: null,
    demoUrl: null,
    showInOtherWork: Boolean(project.otherWorkLine),
    otherWorkLine: project.otherWorkLine ?? null,
    cover: null,
    technologies: project.tech.map((name) => ({ name, slug: slugify(name) })),
  };
}

export function cvProjects(): ProjectSummary[] {
  return projectsCv.filter((p) => !p.draft).map(toSummary);
}

/** The sections of a project's case study, in order. The CV's wording only. */
export function cvSections(project: CvProject): { type: "overview" | "features" | "results"; heading: string | null; bodyMd: string }[] {
  return [
    { type: "overview", heading: null, bodyMd: project.overview },
    ...(project.points.length ? [{ type: "features" as const, heading: "What it does", bodyMd: list(project.points) }] : []),
    ...(project.results ? [{ type: "results" as const, heading: null, bodyMd: project.results }] : []),
  ];
}

export function cvProject(slug: string): ProjectDetail | null {
  const visible = projectsCv.filter((p) => !p.draft);
  const index = visible.findIndex((p) => p.slug === slug);
  if (index < 0) return null;
  const project = visible[index];
  const all = cvProjects();
  const pair = (i: number) => (all[i] ? { slug: all[i].slug, title: all[i].title } : null);
  const sections: ProjectDetail["sections"] = cvSections(project).map((section, i) => ({
    ...section,
    id: `${slug}-${i}`.padEnd(36, "0"),
  }));
  return {
    ...all[index],
    id: slug,
    publication: "published",
    links: [],
    linksNote: "Repository and demo links are not published yet.",
    seoTitle: null,
    seoDescription: null,
    ogMedia: null,
    updatedAt: new Date(0).toISOString(),
    sections,
    media: [],
    related: all.filter((p) => p.slug !== slug && p.category === project.category).slice(0, 2),
    previous: pair(index - 1),
    next: pair(index + 1),
  } as unknown as ProjectDetail;
}

/* ---------- Experience, education, certificates (CV) ---------- */

export const experienceCvSkills = {
  "exp-nexappra": ["Node.js", "Express.js", "RESTful APIs", "SQL"],
  "exp-amrood": ["React.js", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
};

export const cvExperience: ExperienceEntry[] = [
  {
    id: "exp-nexappra",
    role: "Backend Web Developer Intern",
    logoBase: null,
    organisation: "NexAppra Software House",
    organisationUrl: null,
    employmentType: "internship",
    location: "Lahore, Pakistan",
    locationType: null,
    startMonth: "2026-06-01",
    endMonth: "2026-08-01",
    isCurrent: false,
    description: list([
      "Developed and maintained multiple RESTful APIs using Node.js and Express.js",
      "Implemented server-side logic, authentication, and SQL queries for database operations",
      "Collaborated with the development team to build and maintain backend functionality for web applications",
    ]),
    technologies: ["Node.js", "Express.js", "RESTful APIs", "SQL"],
  },
  {
    id: "exp-amrood",
    role: "React Developer Intern",
    logoBase: null,
    organisation: "Amrood Labs (Pvt) Ltd",
    organisationUrl: null,
    employmentType: "internship",
    location: "Lahore, Pakistan",
    locationType: null,
    startMonth: "2025-06-01",
    endMonth: "2025-08-01",
    isCurrent: false,
    description: list([
      "Contributed to the development and enhancement of an existing web application using React.js, JavaScript (ES6), HTML, CSS, and Tailwind CSS",
      "Developed reusable components, implemented state management, and improved existing frontend features and responsive layouts",
      "Collaborated with the development team through Agile workflows and code reviews",
    ]),
    technologies: ["React.js", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
  },
] as ExperienceEntry[];

export const cvEducation: EducationEntry[] = [
  {
    id: "edu-fast",
    degree: "Bachelor of Science in Computer Science",
    field: null,
    logoBase: null,
    institution: "FAST-NUCES",
    startYear: 2023,
    endYear: 2027,
    isExpected: true,
    coursework: [
      "Object-Oriented Programming (OOP)",
      "Data Structures and Algorithms (DSA)",
      "Database Management Systems (DBMS)",
      "Computer Networks",
      "Operating Systems",
      "Artificial Intelligence",
      "Data Science",
      "Compiler Construction",
      "Parallel and Distributed Computing",
      "Information Security",
    ],
    description: "",
  },
] as unknown as EducationEntry[];

export const cvCertificates: Certificate[] = [
  ["SkillUP in Excel 2019", "EDUCBA"],
  ["Responsive Website Development (HTML, CSS, JavaScript)", "EDUCBA"],
  ["Technical SEO Course", "Semrush"],
  ["Certificate of Appreciation, Webinar Hosting", "UWorx Group"],
].map(([name, issuer], i) => ({
  id: `cert-${i}`,
  name,
  issuer,
  issueMonth: null,
  credentialId: null,
  credentialUrl: null,
  description: null,
})) as Certificate[];

export function cvSkillGroups(): SkillGroup[] {
  const all = cvProjects();
  return skillGroupsCv.map((group) => ({
    id: slugify(group.name),
    name: group.name,
    skills: group.skills.map((name) => ({
      id: slugify(name),
      name,
      slug: slugify(name),
      projects: all
        .filter((p) => p.technologies.some((t) => t.name.toLowerCase() === name.toLowerCase()))
        .map(({ slug, title }) => ({ slug, title })),
      internships: cvExperience
        .filter((e) => e.employmentType === "internship")
        .filter((e) => e.technologies.some((t) => t.toLowerCase() === name.toLowerCase()))
        .map((e) => e.organisation),
    })),
  })) as SkillGroup[];
}

/* ---------- Settings ---------- */

const summary =
  "Computer Science student at FAST-NUCES with practical experience in frontend and backend development, along with a growing focus on AI and Data Science. Skilled in React.js, Node.js, Python, SQL, and MongoDB, with experience building full-stack applications, RESTful APIs, machine learning models, and computer vision systems.";

/** Draft privacy page. It describes the contact form, the first-party analytics (Task 15) and the guide (Task 17) as specified in Addendum 02; the owner must confirm it against what is live. */
function privacyDraft() {
  return [
    "## Who runs this site",
    "This site belongs to Haseeb Raza, Lahore, Pakistan. You can write to me at haseebzahid4998@gmail.com.",
    "## The contact form",
    "If you send a message, I store the name, email address and message you type, and the company and enquiry type if you fill them in. I use them only to read and answer your message. A copy is sent to my inbox through Resend. The form is protected by Cloudflare Turnstile, which checks that a person is sending it and may set its own cookies while the form is on screen.",
    "Messages are deleted automatically after 18 months unless I archive one to continue a conversation. If you want yours deleted sooner, write to me and I will do it.",
    "## Visit statistics",
    "I count visits with my own analytics, without third-party trackers or advertising cookies. For each visit I record the pages you view, the time you spend on them, how far you scroll, which projects you open, whether you play a demo, view or download the CV, the site you came from, your browser, operating system and device type, and your country and city as given by my host.",
    "I do not store your IP address. It is turned into a hash with a salt that changes every day, and the hash is used only to count unique visitors. A random identifier is kept in your browser's local storage so that I can tell a returning visit from a new one. Detailed records are kept for 13 months.",
    "I respect the Do Not Track and Global Privacy Control signals. You can also choose Don't track me below, which turns this off for your browser.",
    "## The portfolio guide",
    "When you ask the guide a question, your question and the published content of this site are sent to Google Gemini to write an answer. Conversations are kept for 90 days so that I can check and improve the answers. Please do not type personal information into the guide.",
    "## Cookies",
    "This site sets no cookies of its own. Cloudflare Turnstile may set cookies when the contact form loads.",
    "## Your choices",
    "You can ask me what I hold about you, or ask me to delete it, by email.",
  ].join("\n\n");
}

/** Draft terms page. Plain wording; the owner should have it read before launch. */
function termsDraft() {
  return [
    "## Using this site",
    "This is my personal portfolio. You are welcome to read it and to link to it. Please do not copy its text, designs or code and present them as your own.",
    "## What it says",
    "I describe my projects and experience as accurately as I can, and I correct mistakes when I find them. Project pages describe work as it was when I wrote them. They are not offers of services unless I confirm that in writing.",
    "## The contact form",
    "Use the form to write to me. Please do not send spam, advertising or anything unlawful. I may delete messages that are, and I am not obliged to reply to every message.",
    "## The portfolio guide",
    "The guide answers from the published content of this site and can be wrong or out of date. Do not rely on it for decisions. If something matters, ask me directly.",
    "## Links to other sites",
    "I link to GitHub, LinkedIn and other sites. I do not control them and I am not responsible for their content.",
    "## No warranty",
    "The site is provided as it is, without any promise that it will always be available or free of errors.",
    "## Changes",
    "I may update these terms. The date at the top of the page shows when they last changed.",
  ].join("\n\n");
}

/**
 * About page blocks, written only from the CV and the project facts above. Shown when there is no database; the same
 * text is saved in the admin (Settings, Identity) where it can be edited.
 */
export const aboutBlocks = {
  expertise: [
    { title: "Full-Stack Development", text: "React front ends with Node.js and Express back ends, backed by SQL and MongoDB databases." },
    { title: "Backend Engineering", text: "REST APIs, server-side logic, authentication and SQL queries in Node.js and Express, from my internship at NexAppra." },
    { title: "AI and Machine Learning", text: "RAG with LangChain and FAISS embeddings, LLM integration and prompt engineering." },
    { title: "Computer Vision", text: "Team work on EYEON, which detects weapons and fights on live CCTV with YOLO11s. I built its dashboard, incident management and reporting." },
  ],
  toolkit: ["JavaScript", "React.js", "Node.js", "Express.js", "MongoDB", "Python", "SQL", "Git", "Tailwind CSS", "LangChain", "YOLO"],
  focus: [
    { label: "Building", text: "Practical full-stack and backend applications." },
    { label: "Exploring", text: "AI-driven applications, RAG systems and computer vision." },
  ],
};

export const cvSettings: PublicSettings = {
  identity: {
    ...aboutBlocks,
    displayName: "Haseeb Raza",
    // Confirmed by the owner (content/confirmation.md CONF-06).
    roleStatement: "I build web applications from the database up.",
    // Draft, from the CV: two sentences.
    heroIntro:
      "I am a Computer Science student at FAST-NUCES in Lahore. I have worked as a backend intern at NexAppra Software House and as a React intern at Amrood Labs.",
    intro: summary,
    bioMd: [
      summary,
      "I have a strong foundation in Data Structures and Algorithms, Database Management Systems, and software engineering. I am interested in building practical software solutions and applying technology to real-world problems.",
      "Societies and activities: Lead of the Cyber Security Society at FAST-NUCES. Member of Google Developer Groups on Campus (GDGoC) and the Photography Society (FPS), both at FAST-NUCES.",
      "Languages: English (fluent), Urdu (native), Punjabi (fluent).",
    ].join("\n\n"),
    programme: "BS Computer Science",
    institution: "FAST-NUCES",
    graduationYear: 2027,
    location: "Lahore, Pakistan",
  },
  availability: { state: "internships", detail: "junior roles and freelance work" },
  contact: {
    publicEmail: "haseebzahid4998@gmail.com",
    sentence: "Email me, find me on LinkedIn or GitHub, or send a message with the form.",
  },
  social: {
    items: [
      { platform: "email", label: "Email", url: "mailto:haseebzahid4998@gmail.com", visible: true },
      { platform: "github", label: "GitHub", url: "https://github.com/Haseebzahid9", visible: true },
      { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/haseebraza4998/", visible: true },
    ],
  },
  footer: {
    roleLine: "Full-stack developer, with a growing focus on AI and data science",
    locationLine: "Lahore, Pakistan",
    showNav: true,
    showCvLink: true,
  },
  // Addendum 02 section 5.3.
  hero_labels: { items: [{ text: "Haseeb Raza, software developer" }, { text: "Lahore, Pakistan (PKT)" }] },
  // Facts: the stack in CLAUDE.md. Draft wording.
  colophon: {
    bodyMd:
      "This site is built with Next.js and React in TypeScript, and styled with Tailwind CSS. Its content, including this text, lives in a Postgres database on Supabase and is edited through an admin area I wrote myself. Contact messages are sent with Resend, and the form is protected by Cloudflare Turnstile. The site is hosted on Vercel.",
  },
  privacy: {
    contactNote:
      "Your name, email address and message are used only to answer you. Messages are deleted after 18 months unless I archive one to continue a conversation. Write to me and I will delete yours sooner.",
    updatedAt: "2026-12-07",
    bodyMd: privacyDraft(),
  },
  terms: { updatedAt: "2026-12-07", bodyMd: termsDraft() },
};

