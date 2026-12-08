/**
 * Writes the favicon set from the H logo geometry (Task 4):
 *   src/app/icon.svg, src/app/icon.png (32 px), src/app/apple-icon.png (180 px), src/app/favicon.ico (32 px PNG inside).
 *
 *   npm run brand-assets
 *
 * The geometry mirrors src/components/brand/Logo.tsx: the near-white H on a navy rounded square. Tab icons
 * are transparent outside the square. Colours are the token values for logo, logo-edge, on-logo and paper.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const disc = "#1b2b4b";
const edge = "#3a4d70";
const mark = "#f6f9fc";
const paper = "#e9eff7";

function svg(inset: number, tile = false) {
  // The mark is 48 units; inset leaves room around it on the tile.
  const total = 48 + inset * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total}" height="${total}">
${tile ? `<rect width="${total}" height="${total}" fill="${paper}"/>
` : ""}<g transform="translate(${inset} ${inset})">
<rect x="0.5" y="0.5" width="47" height="47" rx="12" fill="${disc}" stroke="${edge}" stroke-width="1"/>
<g transform="translate(24 24) scale(0.62) translate(-22.5 -24)">
<path d="M10 36L36 21V27L10 42Z" fill="${mark}"/>
<path d="M2 44C6 31 11 17 19 4C19 15 16 30 11 44Z" fill="${mark}"/>
<path d="M26 44C30 31 35 17 43 4C43 15 40 30 35 44Z" fill="${mark}"/>
</g>
</g>
</svg>
`;
}

async function png(size: number, inset: number, tile = false) {
  return sharp(Buffer.from(svg(inset, tile)), { density: 384 }).resize(size, size).png().toBuffer();
}

/** An ICO file holding one PNG image, which every current browser reads. */
function ico(pngData: Buffer, size: number) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(1, 4);
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(pngData.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, pngData]);
}

async function main() {
  const dir = path.join("src", "app");
  const small = await png(32, 0);
  await writeFile(path.join(dir, "icon.svg"), svg(0));
  await writeFile(path.join(dir, "icon.png"), small);
  await writeFile(path.join(dir, "favicon.ico"), ico(small, 32));
  // The home screen icon gets padding because the system crops it to a rounded square.
  await writeFile(path.join(dir, "apple-icon.png"), await png(180, 4, true));
  console.log("Wrote icon.svg, icon.png, favicon.ico and apple-icon.png in src/app");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
