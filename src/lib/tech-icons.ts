/**
 * Where each technology's mark comes from (Addendum 03 section 5), keyed by the skill name in lower case:
 *   devicon  full-colour SVG, copied to public/tech by scripts/tech-icons-copy.ts
 *   simple   Simple Icons mark drawn in its brand colour (listed in scripts/brand-icons.txt)
 *   concept  a Phosphor icon chosen by meaning, for things that are not a brand
 * A name that is not listed gets the generic code icon. Initials are never drawn.
 */
export type Concept = "api" | "database" | "security" | "key" | "vision" | "graph" | "language" | "search" | "tree" | "code";

export type TechSource = { devicon: string } | { simple: string } | { concept: Concept };

const devicon = (name: string): TechSource => ({ devicon: name });
const simple = (name: string): TechSource => ({ simple: name });
const concept = (name: Concept): TechSource => ({ concept: name });

export const techSources: Record<string, TechSource> = {
  javascript: devicon("javascript"),
  typescript: devicon("typescript"),
  python: devicon("python"),
  "c++": devicon("cplusplus"),
  html: devicon("html5"),
  css: devicon("css3"),
  "react.js": devicon("react"),
  react: devicon("react"),
  "react native": devicon("reactnative"),
  "next.js": devicon("nextjs"),
  vite: devicon("vite"),
  "tailwind css": devicon("tailwindcss"),
  bootstrap: devicon("bootstrap"),
  figma: devicon("figma"),
  "node.js": devicon("nodejs"),
  "express.js": devicon("express"),
  fastapi: devicon("fastapi"),
  flask: devicon("flask"),
  mongodb: devicon("mongodb"),
  mysql: devicon("mysql"),
  "mysql workbench": devicon("mysql"),
  postgresql: devicon("postgresql"),
  sqlite: devicon("sqlite"),
  supabase: devicon("supabase"),
  pandas: devicon("pandas"),
  numpy: devicon("numpy"),
  "scikit-learn": devicon("scikitlearn"),
  matplotlib: devicon("matplotlib"),
  git: devicon("git"),
  github: devicon("github"),
  "github actions": devicon("githubactions"),
  docker: devicon("docker"),
  "vs code": devicon("vscode"),
  pytest: devicon("pytest"),
  streamlit: devicon("streamlit"),
  cloudinary: simple("siCloudinary"),
  "google gemini": simple("siGooglegemini"),
  langchain: simple("siLangchain"),
  mediapipe: simple("siMediapipe"),
  vercel: simple("siVercel"),
  "restful apis": concept("api"),
  "github api": devicon("github"),
  "ci/cd": concept("api"),
  sql: concept("database"),
  faiss: concept("search"),
  rag: concept("search"),
  embeddings: concept("search"),
  aes: concept("key"),
  des: concept("key"),
  rsa: concept("key"),
  "sha-256": concept("key"),
  "sha-512": concept("key"),
  authentication: concept("security"),
  "access control": concept("security"),
  "object detection": concept("vision"),
  "action recognition": concept("vision"),
  yolo11s: concept("vision"),
  mmaction2: concept("vision"),
  "bot-sort": concept("vision"),
  bytetrack: concept("vision"),
  "k-means": concept("graph"),
  ann: concept("graph"),
  csp: concept("graph"),
  "prompt engineering": concept("language"),
  "llm integration": concept("language"),
  "tf-idf": concept("tree"),
  seaborn: concept("graph"),
  "ms excel": concept("database"),
};

export const techSourceFor = (name: string): TechSource => techSources[name.trim().toLowerCase()] ?? concept("code");
