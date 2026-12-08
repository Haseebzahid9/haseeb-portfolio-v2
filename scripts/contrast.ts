/**
 * Prints the WCAG contrast of every text and background pair in src/styles/tokens.css and exits 1 if one misses its
 * target (4.5 for text, 3 for borders and other non-text marks).
 *
 *   npm run contrast
 */
import { readFileSync } from "node:fs";

const css = readFileSync("src/styles/tokens.css", "utf8");
const color = (name: string) => {
  const match = css.match(new RegExp("--color-" + name + ": *(#[0-9a-fA-F]{6})"));
  if (!match) throw new Error(`Token --color-${name} not found`);
  return match[1];
};

const channel = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

type Pair = { fg: string; bg: string; use: string; min?: number };
const text = 4.5;
const mark = 3;
const pairs: Pair[] = [
  ...["paper", "surface", "sunken"].flatMap((bg) => [
    { fg: "ink", bg, use: "body text" },
    { fg: "ink-2", bg, use: "secondary text" },
    { fg: "ink-3", bg, use: "tertiary text and labels" },
  ]),
  { fg: "accent", bg: "paper", use: "links and accent text" },
  { fg: "accent", bg: "surface", use: "links and accent text" },
  { fg: "accent-strong", bg: "paper", use: "link hover" },
  { fg: "accent-strong", bg: "accent-wash", use: "selected tag text" },
  { fg: "ink", bg: "accent-wash", use: "selected tag text" },
  { fg: "on-accent", bg: "accent", use: "primary button" },
  { fg: "on-accent", bg: "accent-strong", use: "primary button hover" },
  { fg: "success", bg: "success-wash", use: "status: shipped" },
  { fg: "note", bg: "note-wash", use: "status: prototype" },
  { fg: "accent-strong", bg: "accent-wash", use: "status: in progress" },
  { fg: "ink-2", bg: "sunken", use: "status: coursework" },
  { fg: "danger", bg: "paper", use: "error text" },
  { fg: "danger", bg: "surface", use: "error text" },
  { fg: "success", bg: "paper", use: "success text and availability dot" },
  { fg: "note", bg: "paper", use: "annotation text" },
  { fg: "on-accent", bg: "danger", use: "danger button" },
  { fg: "control", bg: "paper", use: "input and button border", min: mark },
  { fg: "control", bg: "surface", use: "input and button border", min: mark },
  { fg: "accent", bg: "paper", use: "focus ring", min: mark },
  { fg: "on-navy", bg: "navy", use: "text on navy" },
  { fg: "on-navy-2", bg: "navy", use: "secondary text on navy" },
  { fg: "teal-on-navy", bg: "navy", use: "links and accents on navy" },
  { fg: "navy", bg: "teal-on-navy", use: "primary button on navy" },
  { fg: "navy-rule", bg: "navy", use: "rules on navy (decorative)", min: 1.5 },
  { fg: "on-navy-2", bg: "navy-rule", use: "outlined tag on navy" },
];

let failed = 0;
console.log("| Foreground | Background | Use | Ratio | Target | Result |");
console.log("| --- | --- | --- | --- | --- | --- |");
for (const { fg, bg, use, min = text } of pairs) {
  const value = ratio(color(fg), color(bg));
  const ok = value >= min;
  if (!ok) failed += 1;
  console.log(`| ${fg} ${color(fg)} | ${bg} ${color(bg)} | ${use} | ${value.toFixed(2)} | ${min} | ${ok ? "pass" : "FAIL"} |`);
}
console.log(`\n${pairs.length - failed} of ${pairs.length} pairs pass.`);
process.exit(failed ? 1 : 0);
