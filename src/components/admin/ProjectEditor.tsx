"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson, useUnsavedGuard } from "@/components/admin/api";
import { CheckboxField, FormMessage, SelectField } from "@/components/admin/FormControls";
import { EditorTabs, type Tab } from "@/components/admin/EditorTabs";
import { MediaManager, type AdminMedia } from "@/components/admin/MediaManager";
import { SectionPreview } from "@/components/admin/SectionPreview";
import { Button } from "@/components/public/Button";
import { Field, TextareaField } from "@/components/public/Field";
import { categoryLabels } from "@/lib/projects";
import { sectionHeadings, sectionTypes, type SectionType } from "@/lib/sections";

export type EditorProject = {
  id: string;
  updatedAt: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string;
  status: string | null;
  role: string | null;
  teamSize: number | null;
  periodStart: string | null;
  periodEnd: string | null;
  isOngoing: boolean;
  repoUrl: string | null;
  demoUrl: string | null;
  linksNote: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publication: string;
  sections: { type: string; heading: string | null; bodyMd: string; isVisible: boolean }[];
  skillIds: string[];
  coverMediaId: string | null;
  media: AdminMedia[];
};
export type SkillGroupOption = { name: string; skills: { id: string; name: string }[] };

const statusOptions = [
  { value: "shipped", label: "Shipped" },
  { value: "in_progress", label: "In progress" },
  { value: "prototype", label: "Prototype" },
  { value: "coursework", label: "Coursework" },
  { value: "archived", label: "Archived" },
];

/** Details, case-study sections and technologies of one project (FR-061, FR-062). They share one version stamp. */
export function ProjectEditor({ project, skillGroups }: { project: EditorProject; skillGroups: SkillGroupOption[] }) {
  const router = useRouter();
  const [stamp, setStamp] = useState(project.updatedAt);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);

  /* Details */
  const [d, setD] = useState({
    title: project.title,
    slug: project.slug,
    summary: project.summary ?? "",
    category: project.category,
    status: project.status ?? "",
    role: project.role ?? "",
    teamSize: project.teamSize?.toString() ?? "",
    periodStart: project.periodStart ?? "",
    periodEnd: project.periodEnd ?? "",
    isOngoing: project.isOngoing,
    repoUrl: project.repoUrl ?? "",
    demoUrl: project.demoUrl ?? "",
    linksNote: project.linksNote ?? "",
    seoTitle: project.seoTitle ?? "",
    seoDescription: project.seoDescription ?? "",
  });
  const [dErrors, setDErrors] = useState<Record<string, string>>({});
  const [dMsg, setDMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [dBusy, setDBusy] = useState(false);
  const setField = (name: keyof typeof d, value: string | boolean) => {
    setD((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
  };

  async function saveDetails() {
    setDBusy(true);
    setDMsg(null);
    const result = await sendJson<{ updatedAt: string; slug: string }>(`/api/v1/admin/projects/${project.id}`, "PATCH", {
      ...d,
      teamSize: d.teamSize === "" ? null : Number(d.teamSize),
      expectedUpdatedAt: stamp,
    });
    setDBusy(false);
    if (!result.ok) {
      setDErrors(result.fields);
      return setDMsg({ tone: "error", text: result.message });
    }
    setDErrors({});
    setStamp(result.data.updatedAt);
    setDirty(false);
    setDMsg({ tone: "ok", text: "Details saved." });
    router.refresh();
  }

  /* Sections */
  const [sections, setSections] = useState(project.sections);
  const [sErr, setSErr] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [sBusy, setSBusy] = useState(false);
  const editSection = (index: number, patch: Partial<(typeof sections)[number]>) => {
    setSections((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
    setDirty(true);
  };
  const move = (index: number, by: -1 | 1) => {
    setSections((prev) => {
      const next = [...prev];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });
    setDirty(true);
  };

  async function saveSections() {
    setSBusy(true);
    setSErr(null);
    const result = await sendJson<{ updatedAt: string }>(`/api/v1/admin/projects/${project.id}/sections`, "PUT", {
      expectedUpdatedAt: stamp,
      items: sections.map((s) => ({ type: s.type, heading: s.heading ?? "", bodyMd: s.bodyMd, isVisible: s.isVisible })),
    });
    setSBusy(false);
    if (!result.ok) return setSErr({ tone: "error", text: result.message });
    setStamp(result.data.updatedAt);
    setDirty(false);
    setSErr({ tone: "ok", text: "Sections saved." });
    router.refresh();
  }

  /* Technologies */
  const [picked, setPicked] = useState<string[]>(project.skillIds);
  const [tMsg, setTMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [tBusy, setTBusy] = useState(false);

  async function saveSkills() {
    setTBusy(true);
    setTMsg(null);
    const result = await sendJson(`/api/v1/admin/projects/${project.id}/skills`, "PUT", {
      items: picked.map((skillId, index) => ({ skillId, isPrimary: index < 4 })),
    });
    setTBusy(false);
    setTMsg(result.ok ? { tone: "ok", text: "Technologies saved." } : { tone: "error", text: result.ok ? "" : result.message });
    if (result.ok) router.refresh();
  }

  /* Delete */
  const [confirm, setConfirm] = useState("");
  const [delMsg, setDelMsg] = useState("");

  async function remove() {
    const result = await sendJson(`/api/v1/admin/projects/${project.id}`, "DELETE", { confirmTitle: confirm });
    if (!result.ok) return setDelMsg(result.message);
    router.replace("/haseebali1977/projects");
    router.refresh();
  }

  const [tab, setTab] = useState<Tab>("Details");
  const checks = [
    { label: "A summary", done: Boolean(d.summary.trim()) },
    { label: "A visible section", done: sections.some((s) => s.isVisible && s.bodyMd.trim()) },
    { label: "A cover image", done: Boolean(project.coverMediaId) },
  ];

  return (
    <div className="flex max-w-form flex-col gap-s5">
      <ul aria-label="Needed before publishing" className="flex flex-wrap gap-s2">
        {checks.map((check) => (
          <li key={check.label} className={`inline-flex items-center gap-s2 rounded-chip px-s3 py-s1 text-label ${check.done ? "bg-success-wash text-success" : "bg-note-wash text-note"}`}>
            <span aria-hidden="true" className="size-s2 rounded-chip bg-current" />
            {check.label}
            <span className="sr-only">{check.done ? " is there" : " is missing"}</span>
            {check.done ? null : <span aria-hidden="true">missing</span>}
          </li>
        ))}
      </ul>
      <EditorTabs active={tab} onChange={setTab} />
      <div hidden={tab !== "Details" && tab !== "SEO"}>
      <form
        aria-labelledby="details-heading"
        className="flex flex-col gap-s5"
        onSubmit={(e) => {
          e.preventDefault();
          void saveDetails();
        }}
      >
        <h2 id="details-heading" className="text-heading">
          {tab === "SEO" ? "Search and sharing" : "Details"}
        </h2>
        <div hidden={tab === "SEO"} className={tab === "SEO" ? undefined : "flex flex-col gap-s5"}>
        <Field label="Title" required value={d.title} error={dErrors.title} onChange={(e) => setField("title", e.target.value)} />
        <Field label="Address" hint="Lowercase letters, numbers and hyphens. It is the page address." value={d.slug} error={dErrors.slug} onChange={(e) => setField("slug", e.target.value)} />
        <TextareaField label="Summary" hint="Up to 200 characters. Required to publish." value={d.summary} error={dErrors.summary} onChange={(e) => setField("summary", e.target.value)} />
        <SelectField label="Category" value={d.category} options={Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))} onChange={(v) => setField("category", v)} />
        <SelectField label="Status" blank="Not set" value={d.status} options={statusOptions} error={dErrors.status} onChange={(v) => setField("status", v)} />
        <Field label="Your role" value={d.role} error={dErrors.role} onChange={(e) => setField("role", e.target.value)} />
        <Field label="Team size" type="number" min={1} max={50} hint="1 means solo." value={d.teamSize} error={dErrors.teamSize} onChange={(e) => setField("teamSize", e.target.value)} />
        <Field label="Start date" type="date" value={d.periodStart} error={dErrors.periodStart} onChange={(e) => setField("periodStart", e.target.value)} />
        <CheckboxField label="Still ongoing" checked={d.isOngoing} onChange={(v) => setField("isOngoing", v)} />
        {!d.isOngoing ? (
          <Field label="End date" type="date" value={d.periodEnd} error={dErrors.periodEnd} onChange={(e) => setField("periodEnd", e.target.value)} />
        ) : null}
        <Field label="Repository address" type="url" value={d.repoUrl} error={dErrors.repoUrl} onChange={(e) => setField("repoUrl", e.target.value)} />
        <Field label="Live demo address" type="url" value={d.demoUrl} error={dErrors.demoUrl} onChange={(e) => setField("demoUrl", e.target.value)} />
        <Field label="Note about links" hint="Shown when there are no links, for example why a repository is private." value={d.linksNote} error={dErrors.linksNote} onChange={(e) => setField("linksNote", e.target.value)} />
        </div>
        <div hidden={tab !== "SEO"} className={tab === "SEO" ? "flex flex-col gap-s5" : undefined}>
        <Field label="Search title" hint="Up to 60 characters." value={d.seoTitle} error={dErrors.seoTitle} onChange={(e) => setField("seoTitle", e.target.value)} />
        <Field label="Search description" hint="Up to 160 characters." value={d.seoDescription} error={dErrors.seoDescription} onChange={(e) => setField("seoDescription", e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-s4">
          <Button type="submit" loading={dBusy}>
            {tab === "SEO" ? "Save search settings" : "Save details"}
          </Button>
          {dMsg ? <FormMessage tone={dMsg.tone}>{dMsg.text}</FormMessage> : null}
        </div>
      </form>
      </div>

      <div hidden={tab !== "Sections"}>
      <section aria-labelledby="sections-heading" className="flex flex-col gap-s5">
        <h2 id="sections-heading" className="text-heading">
          Case study sections
        </h2>
        <p className="text-small text-ink-2">
          Write in Markdown. Use ![description](media:ID) on its own line for an uploaded image. Footnotes become sidenotes.
        </p>
        {sections.map((s, index) => (
          <div key={index} className="flex flex-col gap-s3 rounded-media border border-rule p-s4">
            <p className="text-small font-medium">Section {index + 1}</p>
            <SelectField label="Type" value={s.type} options={sectionTypes.map((t) => ({ value: t, label: sectionHeadings[t as SectionType] }))} onChange={(v) => editSection(index, { type: v })} />
            <Field label="Heading" hint="Leave blank to use the type's name." value={s.heading ?? ""} onChange={(e) => editSection(index, { heading: e.target.value })} />
            <TextareaField label="Text" value={s.bodyMd} onChange={(e) => editSection(index, { bodyMd: e.target.value })} />
            <SectionPreview markdown={s.bodyMd} number={index + 1} />
            <CheckboxField label="Visible on the page" checked={s.isVisible} onChange={(v) => editSection(index, { isVisible: v })} />
            <div className="flex flex-wrap gap-s2">
              <Button variant="outline" disabled={index === 0} onClick={() => move(index, -1)}>
                Move up
              </Button>
              <Button variant="outline" disabled={index === sections.length - 1} onClick={() => move(index, 1)}>
                Move down
              </Button>
              <Button
                variant="text"
                onClick={() => {
                  setSections((prev) => prev.filter((_, i) => i !== index));
                  setDirty(true);
                }}
              >
                Remove section {index + 1}
              </Button>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-s4">
          <Button
            variant="outline"
            onClick={() => {
              setSections((prev) => [...prev, { type: "custom", heading: "", bodyMd: "", isVisible: true }]);
              setDirty(true);
            }}
          >
            Add section
          </Button>
          <Button loading={sBusy} onClick={saveSections}>
            Save sections
          </Button>
          {sErr ? <FormMessage tone={sErr.tone}>{sErr.text}</FormMessage> : null}
        </div>
      </section>
      </div>

      <div hidden={tab !== "Media"}>
        <MediaManager projectId={project.id} media={project.media} coverId={project.coverMediaId} onStamp={(next) => next && setStamp(next)} />
      </div>

      <div hidden={tab !== "Technologies"}>
      <section aria-labelledby="tech-heading" className="flex flex-col gap-s4">
        <h2 id="tech-heading" className="text-heading">
          Technologies
        </h2>
        <p className="text-small text-ink-2">Up to 12. The first four you tick (in the order shown here) are the primary ones.</p>
        {skillGroups.map((group) => (
          <fieldset key={group.name}>
            <legend className="text-label font-medium text-ink-3">{group.name}</legend>
            <div className="mt-s2 flex flex-wrap gap-x-s5">
              {group.skills.map((skill) => (
                <CheckboxField
                  key={skill.id}
                  label={skill.name}
                  checked={picked.includes(skill.id)}
                  onChange={(on) => setPicked((prev) => (on ? [...prev, skill.id] : prev.filter((id) => id !== skill.id)))}
                />
              ))}
            </div>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-s4">
          <Button loading={tBusy} onClick={saveSkills}>
            Save technologies
          </Button>
          {tMsg ? <FormMessage tone={tMsg.tone}>{tMsg.text}</FormMessage> : null}
        </div>
      </section>
      </div>

      <div hidden={tab !== "Delete"}>
      <section aria-labelledby="delete-heading" className="flex flex-col gap-s4">
        <h2 id="delete-heading" className="text-heading">
          Delete project
        </h2>
        <Field label={`Type the title to confirm: ${project.title}`} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <div className="flex flex-wrap items-center gap-s4">
          <Button variant="danger" disabled={confirm !== project.title} onClick={remove}>
            Delete this project
          </Button>
          {delMsg ? <FormMessage tone="error">{delMsg}</FormMessage> : null}
        </div>
      </section>
      </div>
    </div>
  );
}
