// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

/**
 * The vibe check (SPEC_ADDENDUM_03_VISUAL_UPGRADE and SPEC_ADDENDUM_02 section 2) runs against small fixture projects.
 * Characters that the check bans are built from code points so this file itself stays clean.
 */
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);
const DOT = String.fromCharCode(0xb7);
const ARROW = String.fromCharCode(0x2192);
const TICK = String.fromCharCode(0x2713);
const SPARKLE_EMOJI = String.fromCodePoint(0x2728);

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function run(files: Record<string, string>, extra: string[] = []) {
  const dir = mkdtempSync(path.join(tmpdir(), "vibe-"));
  dirs.push(dir);
  for (const [name, body] of Object.entries(files)) {
    const full = path.join(dir, name);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, body);
  }
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/vibe-check.ts", "--root", dir, "--no-db", "--json", ...extra],
    { cwd: process.cwd(), encoding: "utf8" },
  );
  const parsed = JSON.parse(result.stdout) as { findings: { rule: string; where: string; line?: number }[] };
  return { status: result.status, rules: [...new Set(parsed.findings.map((f) => f.rule))].sort(), findings: parsed.findings };
}

const tokens = "@theme { --radius-control: 6px; --radius-plate: 2px; --color-on-accent: #ffffff; --color-paper: #e9eff7; }";

describe("vibe check (Addendum 03 and Addendum 02)", () => {
  it("passes a clean project", () => {
    const { status, findings } = run({
      "src/styles/tokens.css": tokens.replace("--radius-control: 6px", "--radius-control: 2px"),
      "src/components/Card.tsx": `export const Card = () => <section className="rounded-plate border border-rule bg-surface p-s5"><h2>Selected projects</h2><p>I build web applications from the database up.</p></section>;`,
    });
    expect(findings).toEqual([]);
    expect(status).toBe(0);
  });

  it("flags style violations", () => {
    const { status, rules } = run({
      "src/styles/tokens.css": tokens,
      "src/a.css": `.x { background: linear-gradient(red, blue); box-shadow: 0 1px 2px #000; backdrop-filter: blur(4px); border-left: 3px solid red; background-color: #fff; text-transform: uppercase; }`,
      "src/b.tsx": `import { Sparkle, Check } from "@phosphor-icons/react";
import { Camera } from "lucide-react";
import { Inter } from "next/font/google";
export const B = () => <div className="rounded-lg shadow-md bg-white hover:-translate-y-4 transition-all border-l-4 uppercase bg-linear-to-r"><Sparkle /><Check /></div>;`,
      "src/c.tsx": `export const C = () => <div className="rounded-control rounded-[12px] blur-md">x</div>;`,
    });
    expect(status).toBe(1);
    expect(rules).toEqual(
      expect.arrayContaining([
        "gradient",
        "shadow",
        "blur",
        "border-left",
        "lucide",
        "sparkle",
        "check-icon",
        "pure-white",
        "font",
        "radius",
        "uppercase",
        "hover-motion",
        "transition-all",
      ]),
    );
  });

  it("allows the approved Addendum 03 dashboard card radius and shadow", () => {
    const shadow = "0 1px 2px rgba(27, 43, 75, 0.06), 0 8px 24px -12px rgba(27, 43, 75, 0.18)";
    const { status, findings } = run({
      "src/styles/tokens.css": [
        "@theme {",
        "  --radius-admin-card: 12px;",
        "  --radius-admin-icon: 8px;",
        `  --shadow-admin-card: ${shadow};`,
        "}",
      ].join("\n"),
      "src/components/admin/DashboardMetric.tsx": `export const Metric = () => <article className="rounded-admin-card shadow-admin-card"><span className="rounded-admin-icon" /></article>;`,
    });
    const unapproved = run({
      "src/styles/tokens.css": `@theme { --shadow-admin-card: ${shadow.replace("0 1px 2px", "0 2px 4px")}; }`,
    });

    expect(findings).toEqual([]);
    expect(status).toBe(0);
    expect(unapproved.rules).toContain("shadow");
  });

  it("allows the Amendment 1 card shape, shadow tokens, lift and zoom, and nothing close to them", () => {
    const card = "0 1px 2px rgba(27, 43, 75, 0.06), 0 8px 24px -12px rgba(27, 43, 75, 0.18)";
    const hover = "0 2px 4px rgba(27, 43, 75, 0.08), 0 16px 32px -12px rgba(27, 43, 75, 0.26)";
    const css = [
      "@theme {",
      "  --radius-card: 12px;",
      "  --radius-chip: 999px;",
      `  --shadow-card: ${card};`,
      `  --shadow-card-hover: ${hover};`,
      "}",
    ].join("\n");
    const good = run({
      "src/styles/tokens.css": css,
      "src/Card.tsx": `export const C = () => <div className="group rounded-card shadow-card motion-safe:hover:-translate-y-1 hover:after:shadow-card-hover"><span className="rounded-chip motion-safe:group-hover:scale-[1.03]" /></div>;`,
    });
    const bad = run({ "src/Card.tsx": `export const C = () => <div className="hover:-translate-y-2 group-hover:scale-110 shadow-card-big">x</div>;` });
    expect(good.findings).toEqual([]);
    expect(bad.rules).toEqual(["hover-motion", "shadow"]);
  });

  it("allows rounded-full only on the portrait and the launcher", () => {
    const bad = run({ "src/Thing.tsx": `export const T = () => <span className="rounded-full">x</span>;` });
    const good = run({
      "src/Portrait.tsx": `export const P = () => <img className="rounded-full" alt="" />;`,
      "src/GuideLauncher.tsx": `export const G = () => <button className="rounded-full">x</button>;`,
    });
    expect(bad.rules).toEqual(["radius"]);
    expect(good.findings).toEqual([]);
  });

  it("allows radius tokens of 2px and flags tokens above it", () => {
    const files = { "src/styles/tokens.css": tokens, "src/p.tsx": `export const P = () => <i className="rounded-plate" />;` };
    expect(run(files).findings).toEqual([]);
    expect(run({ ...files, "src/q.tsx": `export const Q = () => <i className="rounded-control" />;` }).rules).toEqual(["radius"]);
  });

  it("flags copy violations in strings and JSX text", () => {
    const { rules } = run({
      "src/copy.tsx": [
        `export const a = "A fast${EM}simple site";`,
        `export const b = "2023${EN}2027";`,
        `export const c = <p>I am passionate about seamless apps</p>;`,
        `export const d = "It's not a template, it's a system";`,
        `export const e = "Welcome to my site!";`,
        `export const f = "Next ${ARROW}";`,
        `export const g = "React ${DOT} Node";`,
        `export const h = "${TICK} Done";`,
        `export const i = "Shipped ${SPARKLE_EMOJI}";`,
        `export const j = "[TBD] Role";`,
      ].join("\n"),
    });
    expect(rules).toEqual(
      expect.arrayContaining(["dash", "banned-word", "not-x-its-y", "exclamation", "arrow-char", "middle-dot", "tick-char", "emoji", "placeholder"]),
    );
  });

  it("ignores comments for style rules but not emojis", () => {
    const { rules } = run({
      "src/note.tsx": `// No box-shadow, no linear-gradient(red, blue), no lucide here.\nexport const n = 1; // ${SPARKLE_EMOJI}`,
    });
    expect(rules).toEqual(["emoji"]);
  });

  it("accepts a vibe-ignore comment that gives a reason, and refuses one without", () => {
    const withReason = run({
      "src/dot.tsx": `export const D = () => (\n  // vibe-ignore: the availability dot is the one small round mark\n  <i className="rounded-full" />\n);`,
    });
    const withoutReason = run({ "src/dot.tsx": `export const D = () => (\n  // vibe-ignore:\n  <i className="rounded-full" />\n);` });
    expect(withReason.findings).toEqual([]);
    expect(withoutReason.rules).toEqual(["radius"]);
  });

  it("flags Lucide and banned font packages in package.json", () => {
    const { rules } = run({ "src/x.ts": "export {}", "package.json": JSON.stringify({ dependencies: { "lucide-react": "1", geist: "1" } }) });
    expect(rules).toEqual(["font", "lucide"]);
  });

  it("does not count the colour used for text on the accent as a white background", () => {
    expect(run({ "src/styles/tokens.css": tokens }).findings).toEqual([]);
    expect(run({ "src/styles/tokens.css": "@theme { --color-card: #ffffff; }" }).rules).toEqual(["pure-white"]);
  });
});
