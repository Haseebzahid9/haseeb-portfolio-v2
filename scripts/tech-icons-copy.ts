/**
 * Copies the Devicon SVGs named in src/lib/tech-icons.ts into public/tech, so only the logos in use are served and
 * none are bundled into JavaScript. Run after adding a devicon entry: npm run tech-icons
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { techSources } from "../src/lib/tech-icons";

const names = [...new Set(Object.values(techSources).flatMap((s) => ("devicon" in s ? [s.devicon] : [])))].sort();
mkdirSync("public/tech", { recursive: true });
for (const name of names) {
  const file = ["original", "plain"].map((v) => `node_modules/devicon/icons/${name}/${name}-${v}.svg`).find((f) => existsSync(f));
  if (!file) throw new Error(`devicon has no ${name}`);
  copyFileSync(file, `public/tech/${name}.svg`);
}
console.log(`${names.length} logos copied to public/tech`);
