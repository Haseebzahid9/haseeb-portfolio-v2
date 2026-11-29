/**
 * Seed content. Only facts verified in the CV (docs/product-specification/RESEARCH_REFERENCES.md section 1.1).
 * No project descriptions, results, dates, statuses or images are invented: project shells carry a title only,
 * stay in draft, and keep database defaults for fields the owner has not confirmed (content/confirmation.md).
 * Category names group the CV's skill lists and are [NEEDS CONFIRMATION].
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
      ["MongoDB", "mongodb"],
    ],
  },
  {
    name: "AI and data",
    slug: "ai-and-data",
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
      ["MySQL Workbench", "mysql-workbench"],
      ["Excel", "excel"],
    ],
  },
] as const satisfies ReadonlyArray<{ name: string; slug: string; skills: ReadonlyArray<readonly [string, string]> }>;

export const educationSeed = {
  degree: "BS Computer Science",
  institution: "FAST NUCES",
  startYear: 2023,
  endYear: 2027,
  isExpected: true,
  coursework: [
    "OOP",
    "Data Structures & Algorithms",
    "DBMS",
    "Computer Networks",
    "Operating Systems",
    "Artificial Intelligence",
  ],
};

// Descriptions repeat what the CV lists. The owner rewrites them in the admin (PRD 17).
export const experienceSeed = [
  {
    role: "Backend Web Developer Intern",
    organisation: "NexAppra Software House",
    location: "Lahore",
    startMonth: "2026-06-01",
    endMonth: "2026-08-01",
    descriptionMd: "Node.js and Express REST APIs, SQL queries, server-side logic and authentication.",
  },
  {
    role: "React Developer Intern",
    organisation: "Amrood Labs (Pvt) Ltd",
    location: "Lahore",
    startMonth: "2025-06-01",
    endMonth: "2025-08-01",
    descriptionMd: "React, ES6, Tailwind, component architecture, state management, code reviews and Agile.",
  },
] as const;

export const projectShellsSeed = [
  { slug: "ai-github-project-reviewer", title: "AI GitHub Project Reviewer" },
  { slug: "recruitment-management-system", title: "Recruitment Management System" },
  { slug: "banking-management-system", title: "Banking Management System" },
  { slug: "nexappra-software-house-website", title: "NexAppra Software House Website" },
] as const;
