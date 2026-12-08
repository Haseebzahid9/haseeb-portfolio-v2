import "server-only";
import { monthRange, yearRange } from "@/lib/format";
import type { AssistantSource } from "@/lib/schemas/assistant";
import type { Database } from "@/server/db/client";
import * as read from "@/server/services/public-content";

export type ContextBundle = { text: string; sources: ({ id: string } & AssistantSource)[] };

const MAX_CHARS = 60_000;

/**
 * Everything the guide may answer from: published and visible content only (FR-103), each block labelled with a
 * source id. Phone numbers and email addresses are removed; the guide sends people to the contact page instead.
 */
export async function buildContext(db: Database): Promise<ContextBundle> {
  const [settings, summaries, experience, education, skillGroups, certificates] = await Promise.all([
    read.readSettings(db),
    read.listPublishedProjects(db),
    read.listExperience(db),
    read.listEducation(db),
    read.listSkillGroups(db),
    read.listCertifications(db),
  ]);
  const sources: ContextBundle["sources"] = [];
  const blocks: string[] = [];
  const add = (title: string, url: string, lines: (string | null | undefined | false)[]) => {
    const body = lines.filter(Boolean).join("\n");
    if (!body) return;
    const id = `S${sources.length + 1}`;
    sources.push({ id, title, url });
    blocks.push(`[${id}] ${title}\n${body}`);
  };

  const identity = settings.identity;
  add("About", "/about", [
    identity?.displayName && `Name: ${identity.displayName}`,
    identity?.roleStatement,
    identity?.heroIntro,
    identity?.bioMd ?? identity?.intro,
    identity?.programme && `Studying: ${identity.programme}${identity.institution ? `, ${identity.institution}` : ""}`,
    identity?.location && `Location: ${identity.location}`,
    identity?.languages?.length ? `Languages spoken: ${identity.languages.join(", ")}` : null,
    identity?.softSkills?.length ? `Soft skills: ${identity.softSkills.join(", ")}` : null,
    ...(identity?.activities?.map((a) => `Activity: ${a.role}, ${a.organisation}`) ?? []),
    settings.availability && `Open to: ${settings.availability.state.replace("_", " ")} ${settings.availability.detail ?? ""}`,
    ...(settings.currently?.items.map((item) => `Currently building: ${item.text}`) ?? []),
  ]);
  add("Experience", "/about#experience", [
    ...experience.map((e) =>
      [
        `${e.role} at ${e.organisation} (${monthRange(e.startMonth, e.endMonth, e.isCurrent) ?? "dates not stated"})`,
        e.description,
        e.technologies.length ? `Technologies: ${e.technologies.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  ]);
  add("Education", "/about", [
    ...education.map((e) =>
      [e.degree, e.field, e.institution, yearRange(e.startYear ? `${e.startYear}-01-01` : null, e.endYear ? `${e.endYear}-01-01` : null, false)]
        .filter(Boolean)
        .join(", "),
    ),
  ]);
  add("Technologies", "/about#technologies", skillGroups.map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`));
  add("Certificates", "/#certificates", certificates.map((c) => `${c.name}, ${c.issuer}`));
  add("Contact", "/contact", ["Visitors can send a message with the form on the contact page. The CV is on /resume."]);

  for (const summary of summaries) {
    const detail = await read.readProject(db, summary.slug);
    add(summary.title, `/projects/${summary.slug}`, [
      summary.summary,
      summary.technologies.length ? `Technologies: ${summary.technologies.map((t) => t.name).join(", ")}` : "",
      summary.role && `Role: ${summary.role}`,
      summary.repoUrl && `Repository: ${summary.repoUrl}`,
      summary.demoUrl && `Live demo: ${summary.demoUrl}`,
      ...(detail?.sections.map((section) => section.bodyMd.slice(0, 2000)) ?? []),
    ]);
  }

  const text = blocks
    .join("\n\n")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email removed]")
    .replace(/(?:\+92|\b0)3\d{2}[\s-]?\d{7}\b/g, "[phone removed]")
    .slice(0, MAX_CHARS);
  return { text, sources };
}

const CACHE_MS = 5 * 60 * 1000;
let cached: { at: number; value: ContextBundle } | null = null;

/** The bundle is rebuilt at most every five minutes per server instance. */
export async function getContext(db: Database, now = Date.now()): Promise<ContextBundle> {
  if (cached && now - cached.at < CACHE_MS) return cached.value;
  cached = { at: now, value: await buildContext(db) };
  return cached.value;
}
