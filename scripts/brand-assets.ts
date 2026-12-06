/**
 * Writes the favicon set from the H logo geometry (Task 4):
 *   src/app/icon.svg, src/app/icon.png (32 px), src/app/apple-icon.png (180 px), src/app/favicon.ico (32 px PNG inside).
 *
 *   npm run brand-assets
 *
 * The geometry mirrors src/components/brand/Logo.tsx. Icons sit on a paper tile so they stay legible on a dark
 * browser tab. Colours are the token values for ink, accent and paper.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ink = "#1b2b4b";
const accent = "#1f6f8b";
const paper = "#e9eff7";

function svg(inset: number) {
  // The mark is 48 units; inset leaves room around it on the tile.
  const total = 48 + inset * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total}" height="${total}" shape-rendering="crispEdges">
<rect width="${total}" height="${total}" fill="${paper}"/>
<g transform="translate(${inset} ${inset})">
<rect x="6" y="4" width="7" height="40" fill="${ink}"/>
<rect x="35" y="4" width="7" height="40" fill="${ink}"/>
<rect x="13" y="23" width="22" height="2" fill="${ink}"/>
<rect x="19" y="19" width="10" height="10" fill="${accent}"/>
</g>
</svg>
`;
}

async function png(size: number, inset: number) {
  return sharp(Buffer.from(svg(inset)), { density: 384 }).resize(size, size).png().toBuffer();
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
  await writeFile(path.join(dir, "apple-icon.png"), await png(180, 16));
  console.log("Wrote icon.svg, icon.png, favicon.ico and apple-icon.png in src/app");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
