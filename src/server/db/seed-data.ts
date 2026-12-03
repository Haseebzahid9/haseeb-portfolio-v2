import "server-only";

/**
 * Seed content. Only facts verified in the CV (docs/product-specification/RESEARCH_REFERENCES.md section 1.1).
 * No project descriptions, results, dates, statuses or images are invented: project shells carry a title only,
 * stay in draft, and keep database defaults for fields the owner has not confirmed (content/confirmation.md).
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
    ],
  },
  {
    name: "Databases",
    slug: "databases",
    skills: [
      ["MongoDB", "mongodb"],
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

export const projectShellsSeed = [
  { slug: "ai-github-project-reviewer", title: "AI GitHub Project Reviewer" },
  { slug: "recruitment-management-system", title: "Recruitment Management System" },
  { slug: "banking-management-system", title: "Banking Management System" },
  { slug: "nexappra-software-house-website", title: "NexAppra Software House Website" },
] as const;
