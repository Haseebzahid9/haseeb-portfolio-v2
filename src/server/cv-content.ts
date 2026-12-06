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
    featured: true,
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
    featured: true,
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
    featuredOrder: project.featured ? index : null,
    publishedAt: new Date(Date.UTC(2026, 0, 1) - index * 1000).toISOString(),
    repoUrl: null,
    demoUrl: null,
    showInOtherWork: false,
    otherWorkLine: null,
    cover: null,
    technologies: project.tech.map((name) => ({ name, slug: slugify(name) })),
  };
}

export function cvProjects(): ProjectSummary[] {
  return projectsCv.map(toSummary);
}

/** The sections of a project's case study, in order. The CV's wording only. */
export function cvSections(project: CvProject): { type: "overview" | "features" | "results"; heading: string | null; bodyMd: string }[] {
  return [
    { type: "overview", heading: null, bodyMd: project.overview },
    { type: "features", heading: "What it does", bodyMd: list(project.points) },
    ...(project.results ? [{ type: "results" as const, heading: null, bodyMd: project.results }] : []),
  ];
}

export function cvProject(slug: string): ProjectDetail | null {
  const index = projectsCv.findIndex((p) => p.slug === slug);
  if (index < 0) return null;
  const project = projectsCv[index];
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
    institution: "FAST NUCES",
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
    })),
  })) as SkillGroup[];
}

/* ---------- Settings ---------- */

const summary =
  "Computer Science student at FAST NUCES with practical experience in frontend and backend development, along with a growing focus on AI and Data Science. Skilled in React.js, Node.js, Python, SQL, and MongoDB, with experience building full-stack applications, RESTful APIs, machine learning models, and computer vision systems.";

export const cvSettings: PublicSettings = {
  identity: {
    displayName: "Haseeb Raza",
    roleStatement: "I build full-stack applications, with a growing focus on AI and data science.",
    heroIntro:
      "Computer Science student at FAST NUCES in Lahore, with internships in backend and React development.",
    intro: summary,
    bioMd: [
      summary,
      "I have a strong foundation in Data Structures and Algorithms, Database Management Systems, and software engineering. I am interested in building practical software solutions and applying technology to real-world problems.",
      "Societies and activities: Lead of the Cyber Security Society at FAST NUCES. Member of Google Developer Groups on Campus (GDGoC) and the Photography Society (FPS), both at FAST NUCES.",
      "Languages: English (fluent), Urdu (native), Punjabi (fluent).",
    ].join("\n\n"),
    programme: "BS Computer Science",
    institution: "FAST NUCES",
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
};

