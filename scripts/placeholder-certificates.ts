import { isNull } from "drizzle-orm";
import sharp from "sharp";
import { getDb } from "@/server/db/client";
import { certifications } from "@/server/db/schema";
import { setImage } from "@/server/services/site-images";
import { BUCKETS, getStorage } from "@/server/storage";

// Fills every certificate that has no picture with a clearly marked placeholder, so the layout can be reviewed before
// the real certificate scans are uploaded in Admin > Certificates. Skips certificates that already have a picture.
//   node --env-file-if-exists=.env.local --conditions=react-server --import tsx scripts/placeholder-certificates.ts
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function svg(name: string, issuer: string) {
  const title = wrap(name, 26)
    .map((l, i) => `<text x="800" y="${520 + i * 80}" text-anchor="middle" font-family="Georgia, serif" font-size="64" fill="#1f2a37">${esc(l)}</text>`)
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
  <rect width="1600" height="1200" fill="#ffffff"/>
  <rect x="60" y="60" width="1480" height="1080" fill="none" stroke="#9aa5b1" stroke-width="6"/>
  <rect x="90" y="90" width="1420" height="1020" fill="none" stroke="#cbd2d9" stroke-width="2"/>
  <text x="800" y="260" text-anchor="middle" font-family="Georgia, serif" font-size="84" fill="#52606d">Certificate</text>
  <text x="800" y="360" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#7b8794" letter-spacing="6">PLACEHOLDER IMAGE</text>
  ${title}
  <text x="800" y="840" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" fill="#52606d">${esc(issuer)}</text>
  <text x="800" y="1010" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="#7b8794">Replace with the real certificate in Admin, Certificates</text>
</svg>`);
}

async function main() {
  const db = getDb();
  const rows = await db
    .select({ id: certifications.id, name: certifications.name, issuer: certifications.issuer })
    .from(certifications)
    .where(isNull(certifications.imageBase));
  for (const row of rows) {
    const png = await sharp(svg(row.name, row.issuer)).png().toBuffer();
    const stagingPath = `placeholder/${row.id}.png`;
    const { error } = await getStorage().from(BUCKETS.staging).upload(stagingPath, png, { contentType: "image/png", upsert: true });
    if (error) throw new Error(error.message);
    await setImage(db, { target: "certificate-image", id: row.id, stagingPath, alt: `Placeholder image for the ${row.name} certificate` });
    console.log(`placeholder added: ${row.name}`);
  }
  if (!rows.length) console.log("Every certificate already has a picture.");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
