import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";

/**
 * Serves the CV from content/assets when no database is configured (local runs). With a database, /resume uses a
 * signed storage URL instead and this route answers 404, so it is never a second public copy in production.
 */
export async function GET() {
  await connection();
  if (process.env.DATABASE_URL && process.env.CONTENT_FALLBACK !== "empty") return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(path.join(process.cwd(), "content", "assets", "Haseeb-Raza-Resume.pdf"));
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Haseeb-Raza-Resume.pdf"',
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
