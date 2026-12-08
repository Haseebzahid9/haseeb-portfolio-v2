/**
 * Anti "vibe-coded" check (SPEC_ADDENDUM_03_VISUAL_UPGRADE, SPEC_ADDENDUM_02_REDESIGN section 2,
 * UI_UX_SPECIFICATION section 16).
 *
 *   npm run vibe-check                 scan src/ and the database, print findings, exit 1 if any
 *   npm run vibe-check -- --no-db      skip the database scan
 *   npm run vibe-check -- --require-db fail when the database cannot be read (use where one is expected)
 *   npm run vibe-check -- --rule shadow  show one rule only
 *   npm run vibe-check -- --json       machine-readable output
 *   npm run vibe-check -- --root <dir> scan another folder that has a src/ directory
 *
 * Two kinds of rule:
 *  - style rules read code with comments removed (gradients, shadows, blur, radius, icons, white, fonts);
 *  - copy rules read only what a visitor can see: string literals and JSX text in src/, and the text stored in
 *    the database (dashes, banned words and patterns, emojis, arrows, middle dots).
 *
 * A deliberate exception is marked with a comment on the same line or the line above:
 *   {/* vibe-ignore: availability dot is the one small round mark *\/}
 * The reason is required. Tests, scripts and docs are not scanned.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import ts from "typescript";

type Finding = { rule: string; where: string; line?: number; text: string };

const args = process.argv.slice(2);
// --root <dir> scans another project folder (used by the tests).
const ROOT = args.includes("--root") ? path.resolve(args[args.indexOf("--root") + 1]) : process.cwd();
const flag = (name: string) => args.includes(`--${name}`);
const only = args.includes("--rule") ? args[args.indexOf("--rule") + 1] : null;

/* ---------- what counts as a violation ---------- */

const bannedWords = [
  "passionate",
  "innovative",
  "cutting-edge",
  "seamless(?:ly)?",
  "leverag(?:e|es|ed|ing)",
  "robust",
  "crafting",
  "journey",
  "unlock(?:s|ed|ing)?",
  "elevat(?:e|es|ed|ing)",
  "delv(?:e|es|ed|ing)",
  "empower(?:s|ed|ing|ment)?",
  "world-class",
];
const bannedWordRe = new RegExp(`\\b(?:${bannedWords.join("|")})\\b`, "i");

const bannedFonts = [
  "Inter",
  "Inter_Tight",
  "Geist",
  "Geist_Mono",
  "Space[ _]Grotesk",
  "Poppins",
  "Montserrat",
  "Bricolage[ _]Grotesque",
  "DM[ _]Sans",
  "Manrope",
  "Plus[ _]Jakarta[ _]Sans",
  "Outfit",
  "Sora",
];
const bannedFontRe = new RegExp(`(?<![A-Za-z])(?:${bannedFonts.join("|")})(?![A-Za-z])`);

// Dashes: U+2014 em dash, U+2013 en dash. Middle dot U+00B7. Arrows and tick marks written as code points.
const dashRe = /[–—]/;
const middleDotRe = /·/;
const arrowRe = /[←-↙⇐-⇔➡➜➔⟶]/;
const tickRe = /[✓✔✅☑]/;
// Emoji and pictographs. Copyright, registered and trade mark signs are plain text and allowed.
const emojiRe = /(?![©®™])\p{Extended_Pictographic}/u;
const notXRe = /\bit(?:'|’)?s not\b[^.!?\n]{1,80}[,;]\s*it(?:'|’)?s\b/i;
const exclaimRe = /[A-Za-z0-9)"'”]!(?:\s|$)/;

// Radius: Tailwind sizes above 2px. Token names are read from tokens.css so renaming a token cannot hide one.
const tailwindRadiusAbove2 = new Set(["", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"]);
const roundedFullAllowed = [/Portrait/i, /GuideLauncher/i, /Launcher/i];
const approvedAdminCardShadow = "0 1px 2px rgba(27, 43, 75, 0.06), 0 8px 24px -12px rgba(27, 43, 75, 0.18)";
const approvedRadiusTokens = new Set(["admin-card", "admin-icon", "card", "media", "button", "chip"]);
// Redesign v4 (Amendment 1): the card shadow and its hover step, with these exact values only.
const approvedShadows: Record<string, string> = {
  "admin-card": approvedAdminCardShadow,
  card: approvedAdminCardShadow,
  "card-hover": "0 2px 4px rgba(27, 43, 75, 0.08), 0 16px 32px -12px rgba(27, 43, 75, 0.26)",
};
// The only two movements allowed on hover: the 4px card lift and the 1.03 image zoom.
const approvedHoverMotion = /(?<![\w-])(?:group-)?hover:(?:-translate-y-1|scale-\[1\.03\])(?![\w.[-])/g;

type LineRule = { id: string; why: string; test: (line: string, file: string, ctx: Ctx) => string | null };
type Ctx = { radiusTokensAbove2: Set<string> };

const m = (re: RegExp, line: string) => re.exec(line)?.[0] ?? null;

const styleRules: LineRule[] = [
  {
    id: "gradient",
    why: "No gradients anywhere (tell 1, 22).",
    test: (l) =>
      m(/(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/, l) ??
      m(/\bbg-(?:gradient|linear|radial|conic)(?:-[\w[\]./%]+)?/, l) ??
      m(/\b(?:from|via|to)-(?:\[[^\]]+\]|[a-z]+(?:-\d+)?)(?=[\s"'`])/, l.includes("bg-") ? l : ""),
  },
  {
    id: "shadow",
    why: "Only the card shadow tokens of Amendment 1 are allowed; no other shadows or glows.",
    test: (l, file) => {
      let rest = l;
      if (file.endsWith("tokens.css")) {
        for (const [name, value] of Object.entries(approvedShadows)) rest = rest.replace(`--shadow-${name}: ${value};`, "");
      }
      const withoutAdminCard = rest.replace(/(?<![\w-])shadow-(?:admin-card|card-hover|card)(?=[\s"'`:;)]|$)/g, "");
      return (
        m(/\bbox-shadow\s*:\s*(?!none\b)[^;]+/, withoutAdminCard) ??
        m(
          /(?<![\w-])(?:drop-|text-)?shadow(?!-none\b)(?:-[\w[\]./,()%#-]+)?(?=[\s"'`:;)]|$)/,
          withoutAdminCard.replace(/--color-[\w-]+/g, ""),
        ) ??
        m(/--shadow-[\w-]+\s*:/, withoutAdminCard) ??
        m(/\bfilter\s*:\s*drop-shadow/, withoutAdminCard)
      );
    },
  },
  {
    id: "blur",
    why: "No backdrop-filter, blur or glass (tell 8).",
    test: (l) =>
      m(/\bbackdrop-filter\b/, l) ??
      m(/(?<![\w-])backdrop-(?:blur|brightness|contrast|grayscale|hue-rotate|invert|opacity|saturate|sepia)[\w[\]-]*/, l) ??
      m(/(?<![\w-])blur-(?:none|xs|sm|md|lg|xl|2xl|3xl|\[[^\]]+\])/, l) ??
      m(/\bfilter\s*:\s*blur\s*\(/, l),
  },
  {
    id: "border-left",
    why: "No coloured left stripes on callouts, quotes, cards or nav (tell 11).",
    test: (l) => m(/(?<![\w-])border-(?:l|s)(?:-[\w[\]#./%-]+)?(?=[\s"'`:]|$)/, l) ?? m(/\bborder-(?:left|inline-start)(?:-\w+)?\s*:/, l),
  },
  {
    id: "lucide",
    why: "No Lucide. Interface icons are Phosphor, brand marks are Simple Icons (tell 2).",
    test: (l) => m(/\blucide(?:-react|-static|-vue)?\b/i, l),
  },
  {
    id: "sparkle",
    why: "No sparkle or magic icons (tell 24).",
    test: (l) => m(/\b(?:Sparkles?|SparkleIcon|MagicWand|Wand|StarFour|Stars)\b/, l),
  },
  {
    id: "check-icon",
    why: "No checkmark bullets (tell 16). Use plain bullets or numbers; an icon that confirms an action needs a vibe-ignore reason.",
    test: (l) =>
      m(/\b(?:Check|CheckCircle|CheckFat|CheckSquare|CheckSquareOffset|Checks|CircleCheck|CheckCheck|BadgeCheck)(?:Icon)?\b(?=[\s,}>/])/, l.includes("import") || l.includes("<") ? l : "") ??
      m(tickRe, l),
  },
  {
    id: "pure-white",
    why: "Pure white is never a background (tell 3). Lightest surface is #F6F9FC.",
    test: (l, file) => {
      const bg = m(/(?<![\w-])bg-(?:white|\[#(?:fff|ffffff)\])(?![\w-])/i, l) ?? m(/\bbackground(?:-color)?\s*:\s*(?:#fff\b|#ffffff\b|white\b|rgb\(\s*255\s*,\s*255\s*,\s*255)/i, l);
      if (bg) return bg;
      // A colour token defined as pure white, other than text drawn on the accent (--color-on-*).
      const token = /--color-(?!on-)([\w-]+)\s*:\s*(?:#fff\b|#ffffff\b|white\b)/i.exec(l);
      return token && file.endsWith(".css") ? token[0] : null;
    },
  },
  {
    id: "font",
    why: "No Inter, Geist, Space Grotesk, Poppins, Montserrat, Bricolage Grotesque, DM Sans, Manrope, Plus Jakarta Sans, Outfit or Sora (tell 10).",
    test: (l) => (/font|import|from/i.test(l) ? m(bannedFontRe, l) : null),
  },
  {
    id: "radius",
    why: "Radius comes from the tokens (Amendment 1); rounded-full only on the portrait and the guide launcher.",
    test: (l, file, ctx) => {
      for (const hit of l.matchAll(/(?<![\w-])rounded(?:-(?:t|r|b|l|s|e|tl|tr|bl|br|ss|se|es|ee))?(?:-([\w[\]./%#-]+))?(?=[\s"'`:]|$)/g)) {
        const size = hit[1] ?? "";
        if (size === "full") {
          if (!roundedFullAllowed.some((re) => re.test(file))) return hit[0];
          continue;
        }
        if (
          tailwindRadiusAbove2.has(size) ||
          (ctx.radiusTokensAbove2.has(size) && !approvedRadiusTokens.has(size))
        )
          return hit[0];
        const arbitrary = /^\[(\d+(?:\.\d+)?)(px|rem|em)?\]$/.exec(size);
        if (arbitrary) {
          const px = Number(arbitrary[1]) * (arbitrary[2] === "rem" || arbitrary[2] === "em" ? 16 : 1);
          if (px > 2) return hit[0];
        }
      }
      const css = /\bborder-radius\s*:\s*([^;]+)/.exec(l);
      if (
        css &&
        !/^\s*(?:0|0px|1px|2px|inherit|var\(--radius-(?:none|plate|control|hair|admin-card|admin-icon|card|media|button|chip)\))\s*$/.test(
          css[1],
        ) &&
        !(/50%|9999px|999px/.test(css[1]) && roundedFullAllowed.some((re) => re.test(file)))
      )
        return css[0];
      return null;
    },
  },
  {
    id: "uppercase",
    why: "No all-caps labels or eyebrows.",
    test: (l) => m(/(?<![\w-])uppercase(?![\w-])/, l) ?? m(/\btext-transform\s*:\s*uppercase/, l),
  },
  {
    id: "hover-motion",
    why: "Only the 4px card lift and the 1.03 image zoom may move on hover (Amendment 1).",
    test: (l) => m(/\b(?:hover|group-hover|peer-hover):(?:-?translate|-?scale|-?rotate|-?skew|animate-)[\w[\]./%-]*/, l.replace(approvedHoverMotion, "")),
  },
  {
    id: "transition-all",
    why: "Animate transform and opacity only; never transition: all (CLAUDE.md rule 10).",
    test: (l) => m(/(?<![\w-])transition-all(?![\w-])/, l) ?? m(/\btransition\s*:\s*all\b/, l),
  },
];

type CopyRule = { id: string; why: string; test: (text: string) => string | null };

const copyRules: CopyRule[] = [
  { id: "dash", why: "No em dashes or en dashes in copy (tell 9). Use commas, full stops, colons, or \"to\" for ranges.", test: (t) => m(dashRe, t) },
  { id: "banned-word", why: "Banned words (Addendum 02 section 3).", test: (t) => m(bannedWordRe, t) },
  { id: "not-x-its-y", why: "No \"it's not X, it's Y\" pattern (tell 15).", test: (t) => m(notXRe, t) },
  { id: "exclamation", why: "No exclamation marks in copy.", test: (t) => (/^[A-Z]/.test(t.trim()) || t.includes(" ") ? m(exclaimRe, t) : null) },
  { id: "emoji", why: "No emojis anywhere (tell 7).", test: (t) => m(emojiRe, t) },
  { id: "arrow-char", why: "No arrow characters in link or button text. Arrows are static icons (tell 25).", test: (t) => m(arrowRe, t) },
  { id: "middle-dot", why: "No middle-dot meta strings (UI_UX section 16).", test: (t) => m(middleDotRe, t) },
  { id: "tick-char", why: "No tick marks as bullets (tell 16).", test: (t) => m(tickRe, t) },
  { id: "placeholder", why: "Never show a [TBD] placeholder to visitors (Addendum 02 section 1).", test: (t) => m(/\[TBD\]/, t) },
];

/* ---------- reading files ---------- */

const SKIP_DIRS = new Set(["node_modules", ".next", ".git"]);

async function walk(dir: string, out: string[] = []): Promise<string[]> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (/\.(?:ts|tsx|css|mdx)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Blank out comments but keep line numbers, so findings point at the right line. */
function stripComments(source: string, isCss: boolean): string {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  let out = source.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (!isCss) out = out.replace(/(^|[^:\\"'`])\/\/[^\n]*/g, (all, pre: string) => pre + blank(all.slice(pre.length)));
  return out;
}

async function radiusTokensAbove2(): Promise<Set<string>> {
  const css = await readFile(path.join(ROOT, "src/styles/tokens.css"), "utf8").catch(() => "");
  const found = new Set<string>();
  for (const hit of css.matchAll(/--radius-([\w-]+)\s*:\s*([^;]+);/g)) {
    const raw = hit[2].trim();
    const px = /^(\d+(?:\.\d+)?)(px|rem)?$/.exec(raw);
    if (px && Number(px[1]) * (px[2] === "rem" ? 16 : 1) > 2) found.add(hit[1]);
  }
  return found;
}

type Piece = { text: string; line: number };

function copyPieces(source: string, file: string): Piece[] {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  const pieces: Piece[] = [];
  const add = (node: ts.Node, text: string) => {
    if (!text.trim()) return;
    pieces.push({ text, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1 });
  };
  const visit = (node: ts.Node) => {
    // Import and export paths and type-level literals are not visible copy.
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isLiteralTypeNode(node)) return;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) add(node, node.text);
    else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) add(node, node.text);
    else if (ts.isJsxText(node)) add(node, node.text);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return pieces;
}

/** A string that is plainly a CSS class list, a path or an identifier is not copy. */
const looksLikeCode = (t: string) => /^[\w\s:./[\]#%()!,'"=@&*>+~^|-]+$/.test(t) && !/[A-Z][a-z]+\s+[a-z]+\s+[a-z]+/.test(t);

async function scanSource(findings: Finding[]) {
  const files = await walk(path.join(ROOT, "src")).catch(() => [] as string[]);
  const ctx: Ctx = { radiusTokensAbove2: await radiusTokensAbove2() };
  for (const file of files) {
    const rel = path.relative(ROOT, file).split(path.sep).join("/");
    const source = await readFile(file, "utf8");
    const original = source.split("\n");
    const ignored = (line: number) => /vibe-ignore:[ \t]*[^\s*]/.test(`${original[line - 2] ?? ""}\n${original[line - 1] ?? ""}`);
    const isCss = file.endsWith(".css");
    const code = stripComments(source, isCss).split("\n");

    code.forEach((text, i) => {
      for (const rule of styleRules) {
        const hit = rule.test(text, rel, ctx);
        if (hit && !ignored(i + 1)) findings.push({ rule: rule.id, where: rel, line: i + 1, text: hit.trim() });
      }
    });
    // Emojis are banned in comments too (CLAUDE.md rule 2).
    original.forEach((text, i) => {
      const hit = m(emojiRe, text);
      if (hit && !ignored(i + 1) && !findings.some((f) => f.rule === "emoji" && f.where === rel && f.line === i + 1))
        findings.push({ rule: "emoji", where: rel, line: i + 1, text: hit });
    });

    if (!isCss) {
      for (const piece of copyPieces(source, file)) {
        if (looksLikeCode(piece.text) && !/\s[a-z]+\s/.test(piece.text)) {
          // Code-like strings still get the dash and emoji checks below, nothing else.
          for (const rule of copyRules.filter((r) => ["dash", "emoji", "arrow-char", "middle-dot", "tick-char", "placeholder"].includes(r.id))) {
            const hit = rule.test(piece.text);
            if (hit && !ignored(piece.line)) findings.push({ rule: rule.id, where: rel, line: piece.line, text: hit });
          }
          continue;
        }
        for (const rule of copyRules) {
          const hit = rule.test(piece.text);
          if (hit && !ignored(piece.line) && !findings.some((f) => f.rule === rule.id && f.where === rel && f.line === piece.line))
            findings.push({ rule: rule.id, where: rel, line: piece.line, text: hit });
        }
      }
    }
  }
  return files.length;
}

/* ---------- the database ---------- */

type Row = Record<string, unknown>;

function leaves(value: unknown, trail: string, out: { path: string; text: string }[]) {
  if (typeof value === "string") out.push({ path: trail, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => leaves(v, `${trail}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) leaves(v, `${trail}.${k}`, out);
}

const dbSources: { table: string; label: string; columns: string[]; key: string }[] = [
  { table: "site_settings", label: "settings", columns: ["value"], key: "key" },
  { table: "projects", label: "project", columns: ["title", "summary", "role", "other_work_line", "links_note", "seo_title", "seo_description"], key: "slug" },
  { table: "project_sections", label: "section", columns: ["heading", "body_md"], key: "id" },
  { table: "project_media", label: "media", columns: ["alt", "caption", "long_description", "annotations"], key: "id" },
  { table: "experience", label: "experience", columns: ["role", "organisation", "location", "description_md"], key: "id" },
  { table: "education", label: "education", columns: ["degree", "field", "institution", "coursework", "description_md"], key: "id" },
  { table: "skills", label: "skill", columns: ["name"], key: "slug" },
  { table: "skill_categories", label: "category", columns: ["name"], key: "slug" },
  { table: "certifications", label: "certificate", columns: ["name", "issuer", "description", "image_alt"], key: "id" },
];

async function scanDatabase(findings: Finding[]): Promise<{ scanned: number } | { error: string }> {
  const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
  if (!url) return { error: "DATABASE_URL_DIRECT is not set" };
  const sql = postgres(url, { max: 1, connect_timeout: 5 });
  let scanned = 0;
  try {
    for (const source of dbSources) {
      const rows = (await sql.unsafe(`select ${source.key}::text as _key, ${source.columns.join(", ")} from ${source.table}`)) as unknown as Row[];
      for (const row of rows) {
        for (const column of source.columns) {
          const found: { path: string; text: string }[] = [];
          leaves(row[column], column, found);
          for (const piece of found) {
            scanned++;
            for (const rule of copyRules) {
              if (rule.id === "placeholder") continue; // [TBD] is hidden by the components, not stored.
              const hit = rule.test(piece.text);
              if (hit) findings.push({ rule: rule.id, where: `db:${source.label}:${String(row._key)}`, text: `${piece.path}: ${hit}` });
            }
          }
        }
      }
    }
    return { scanned };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  } finally {
    await sql.end({ timeout: 2 });
  }
}

/* ---------- package.json ---------- */

async function scanPackage(findings: Finding[]) {
  const raw = await readFile(path.join(ROOT, "package.json"), "utf8").catch(() => "{}");
  const pkg = JSON.parse(raw) as Record<string, Record<string, string> | undefined>;
  const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  for (const name of names) {
    if (/^lucide/.test(name)) findings.push({ rule: "lucide", where: "package.json", text: name });
    if (/^(?:geist|@fontsource(?:-variable)?\/(?:inter|geist|poppins|montserrat|manrope|outfit|sora|dm-sans|space-grotesk|plus-jakarta-sans|bricolage-grotesque))$/.test(name))
      findings.push({ rule: "font", where: "package.json", text: name });
  }
}

/* ---------- run ---------- */

async function main() {
  const findings: Finding[] = [];
  const fileCount = await scanSource(findings);
  await scanPackage(findings);
  let dbNote = "skipped (--no-db)";
  let dbFailed = false;
  if (!flag("no-db")) {
    const result = await scanDatabase(findings);
    if ("error" in result) {
      dbNote = `not scanned (${result.error})`;
      dbFailed = flag("require-db");
    } else dbNote = `${result.scanned} text values`;
  }

  const shown = only ? findings.filter((f) => f.rule === only) : findings;
  if (flag("json")) {
    console.log(JSON.stringify({ files: fileCount, database: dbNote, findings: shown }, null, 2));
  } else {
    const rules = [...styleRules, ...copyRules];
    const byRule = new Map<string, Finding[]>();
    for (const f of shown) byRule.set(f.rule, [...(byRule.get(f.rule) ?? []), f]);
    for (const [id, list] of byRule) {
      const why = rules.find((r) => r.id === id)?.why ?? "";
      console.log(`\n${id} (${list.length}): ${why}`);
      for (const f of list) console.log(`  ${f.where}${f.line ? `:${f.line}` : ""}  ${f.text.length > 90 ? `${f.text.slice(0, 87)}...` : f.text}`);
    }
    console.log(`\nvibe-check: ${shown.length} finding${shown.length === 1 ? "" : "s"} in ${byRule.size} rule${byRule.size === 1 ? "" : "s"}. Scanned ${fileCount} source files; database ${dbNote}.`);
    if (dbFailed) console.log("The database was required but could not be read.");
  }
  process.exit(shown.length > 0 || dbFailed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(2);
});
