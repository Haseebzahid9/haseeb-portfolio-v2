import "server-only";

/**
 * Seed content. Only facts verified in the CV (docs/product-specification/RESEARCH_REFERENCES.md section 1.1).
 * No results, dates, statuses or images are invented: fields the owner has not confirmed stay empty
 * (content/confirmation.md).
 * Category names are the ones the owner approved in Addendum 01.
 */
export const skillCategoriesSeed = [
  {
    name: "Languages",
    slug: "languages",
    skills: [
      ["JavaScript", "javascript"],
      ["Python", "python"],
      ["C++", "cpp"],
      ["SQL", "sql"],
      ["HTML/CSS", "html-css"],
      ["x86 Assembly", "x86-assembly"],
    ],
  },
  {
    name: "Frontend",
    slug: "frontend",
    skills: [
      ["React", "react"],
      ["React Native", "react-native"],
      ["Tailwind", "tailwind"],
      ["Bootstrap", "bootstrap"],
      ["Figma", "figma"],
    ],
  },
  {
    name: "Backend",
    slug: "backend",
    skills: [
      ["Node.js", "nodejs"],
      ["Express", "express"],
      ["REST", "rest"],
      ["FastAPI", "fastapi"],
      ["GitHub API", "github-api"],
    ],
  },
  {
    name: "Databases",
    slug: "databases",
    skills: [
      ["MongoDB", "mongodb"],
      ["MySQL", "mysql"],
      ["SQLite", "sqlite"],
      ["MySQL Workbench", "mysql-workbench"],
    ],
  },
  {
    name: "AI/ML",
    slug: "ai-ml",
    skills: [
      ["RAG", "rag"],
      ["LangChain", "langchain"],
      ["LLM integration", "llm-integration"],
      ["Prompt engineering", "prompt-engineering"],
      ["FAISS embeddings", "faiss-embeddings"],
      ["Recommendation systems", "recommendation-systems"],
      ["K-means", "k-means"],
      ["ANN", "ann"],
      ["MediaPipe", "mediapipe"],
      ["Google Gemini", "google-gemini"],
    ],
  },
  {
    name: "Tools",
    slug: "tools",
    skills: [
      ["Git", "git"],
      ["Docker", "docker"],
      ["CI/CD", "ci-cd"],
      ["Excel", "excel"],
      ["Cloudinary", "cloudinary"],
    ],
  },
] as const satisfies ReadonlyArray<{ name: string; slug: string; skills: ReadonlyArray<readonly [string, string]> }>;

export const educationSeed = {
  degree: "BS Computer Science",
  institution: "FAST-NUCES",
  startYear: 2023,
  endYear: 2027,
  // The CV gives 2023 to 2027 and does not say "expected" (CONF-05).
  isExpected: false,
  coursework: [
    "OOP",
    "Data Structures & Algorithms",
    "DBMS",
    "Computer Networks",
    "Operating Systems",
    "Artificial Intelligence",
  ],
};

// Bullet points repeat what the CV lists. The owner rewrites them in the admin.
export const experienceSeed = [
  {
    role: "Backend Web Developer Intern",
    organisation: "NexAppra Software House",
    location: "Lahore",
    startMonth: "2026-06-01",
    endMonth: "2026-08-01",
    descriptionMd: "- Node.js and Express REST APIs\n- SQL queries and server-side logic\n- Authentication",
    skills: ["nodejs", "express", "rest", "sql"],
  },
  {
    role: "React Developer Intern",
    organisation: "Amrood Labs (Pvt) Ltd",
    location: "Lahore",
    startMonth: "2025-06-01",
    endMonth: "2025-08-01",
    descriptionMd: "- React, ES6 and Tailwind\n- Component architecture and state management\n- Code reviews and Agile",
    skills: ["react", "tailwind"],
  },
] as const;

// Names and issuers only. Years stay empty until the owner confirms them (Addendum 01 section 9).
export const certificationsSeed = [
  { name: "SkillUP in Excel 2019", issuer: "EDUCBA" },
  { name: "Responsive Website Development", issuer: "EDUCBA" },
  { name: "Technical SEO Course", issuer: "Semrush" },
  { name: "Certificate of Appreciation, Webinar Hosting", issuer: "UWorx Group" },
] as const;

// Facts the owner supplied (content/confirmation.md) or verified in RESEARCH_REFERENCES section 1.
// Intro texts, bio, "currently exploring", colophon and the contact sentence stay unset and show as [TBD].
export const settingsSeed = [
  {
    key: "identity",
    value: {
      displayName: "Haseeb Raza",
      roleStatement: "I build web applications from the database up.",
      programme: "BS Computer Science",
      institution: "FAST-NUCES",
      graduationYear: 2027,
      location: "Lahore, Pakistan",
    },
  },
  { key: "availability", value: { state: "internships", detail: "junior roles and freelance work" } },
  {
    key: "contact",
    value: { publicEmail: "haseebzahid4998@gmail.com", notificationEmail: "haseebzahid4998@gmail.com" },
  },
  {
    key: "social",
    value: {
      items: [
        { platform: "email", label: "Email", url: "mailto:haseebzahid4998@gmail.com", visible: true },
        { platform: "github", label: "GitHub", url: "https://github.com/Haseebzahid9", visible: true },
        { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/haseebraza4998/", visible: true },
      ],
    },
  },
  {
    key: "footer",
    value: {
      roleLine: "Full-stack developer, leaning backend and data, building with AI",
      locationLine: "Lahore, Pakistan",
      showNav: true,
      showCvLink: true,
    },
  },
];

/**
 * The four CV projects, published with wording taken only from the CV (owner decision, 2026-12-03,
 * content/confirmation.md). Status, period, role, team size and links stay empty and show as [TBD].
 * They are published without a cover image; publishing from the admin still requires one (FR-069).
 */
export const projectsSeed = [
  {
    slug: "ai-github-project-reviewer",
    title: "AI GitHub Project Reviewer",
    category: "ai",
    summary:
      "A FastAPI and React application that uses the GitHub API and Google Gemini to review a project and score it.",
    overviewMd:
      "- FastAPI backend and React frontend\n- Uses the GitHub API and Google Gemini\n- Reports security findings, a code-quality assessment and an overall score\n- Keeps review history in SQLite\n- Generates PDF reports",
    skills: ["fastapi", "react", "google-gemini", "github-api", "sqlite"],
  },
  {
    slug: "recruitment-management-system",
    title: "Recruitment Management System",
    category: "web-application",
    summary: "Job applications, resume uploads and tracking for candidates, with postings and interviews for HR.",
    overviewMd:
      "- Built with React, Node.js, Express and MongoDB\n- Candidates apply, upload resumes and track applications\n- HR manages postings, applicants and interviews\n- Role-based access for candidates and HR\n- Uses Cloudinary and Gmail SMTP",
    skills: ["react", "nodejs", "express", "mongodb", "cloudinary"],
  },
  {
    slug: "banking-management-system",
    title: "Banking Management System",
    category: "database",
    summary: "A MySQL banking system with a normalised schema, stored procedures, triggers and a web admin panel.",
    overviewMd:
      "- Normalised MySQL schema\n- Stored procedures and triggers\n- Triggers update balances and write the audit log\n- Admin panel in HTML, CSS and JavaScript",
    skills: ["mysql", "sql", "html-css", "javascript"],
  },
  {
    slug: "nexappra-software-house-website",
    title: "NexAppra Software House Website",
    category: "website",
    summary: "A responsive website for NexAppra Software House with services, projects, team and a contact form.",
    overviewMd:
      "- Responsive website built with HTML, CSS and JavaScript\n- Sections for services, projects and the team\n- Contact form",
    skills: ["html-css", "javascript"],
  },
] as const;
