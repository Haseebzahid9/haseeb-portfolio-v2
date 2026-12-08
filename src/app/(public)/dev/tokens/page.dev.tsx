import { notFound } from "next/navigation";
import { Button } from "@/components/public/Button";
import { DiagramPlate } from "@/components/public/DiagramPlate";
import { Field, TextareaField } from "@/components/public/Field";
import { ScreenshotMat } from "@/components/public/ScreenshotMat";
import { SpecBlock } from "@/components/public/SpecBlock";
import { StatusMarker, type ProjectStatus } from "@/components/public/StatusMarker";
import { TextLink } from "@/components/public/TextLink";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { Tag } from "@/components/ui/Tag";
import { TechLogo } from "@/components/ui/TechLogo";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { List } from "@phosphor-icons/react/dist/ssr/List";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { Demos } from "./Demos";

export const metadata = { title: "Design tokens", robots: { index: false, follow: false } };

const colours = [
  ["paper", "bg-paper"],
  ["surface", "bg-surface"],
  ["sunken", "bg-sunken"],
  ["ink", "bg-ink"],
  ["ink-2", "bg-ink-2"],
  ["ink-3", "bg-ink-3"],
  ["rule", "bg-rule"],
  ["control", "bg-control"],
  ["accent", "bg-accent"],
  ["accent-strong", "bg-accent-strong"],
  ["accent-wash", "bg-accent-wash"],
  ["note", "bg-note"],
  ["success", "bg-success"],
  ["danger", "bg-danger"],
  ["navy", "bg-navy"],
  ["on-navy", "bg-on-navy"],
  ["on-navy-2", "bg-on-navy-2"],
  ["teal-on-navy", "bg-teal-on-navy"],
  ["navy-rule", "bg-navy-rule"],
] as const;

const spacing = [
  ["space-1", "w-s1"],
  ["space-2", "w-s2"],
  ["space-3", "w-s3"],
  ["space-4", "w-s4"],
  ["space-5", "w-s5"],
  ["space-6", "w-s6"],
  ["space-7", "w-s7"],
  ["space-8", "w-s8"],
  ["space-9", "w-s9"],
  ["space-10", "w-s10"],
] as const;

const type = [
  ["display", "text-display"],
  ["title", "text-title"],
  ["heading", "text-heading"],
  ["subheading", "text-subheading"],
  ["lead", "text-lead"],
  ["body-long", "text-body-long"],
  ["body", "text-body"],
  ["small", "text-small"],
  ["label", "text-label"],
] as const;

const statuses: ProjectStatus[] = ["shipped", "in_progress", "prototype", "coursework", "archived"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-rule py-s8">
      <h2 className="mb-s6 text-heading">{title}</h2>
      {children}
    </section>
  );
}

// Development page: it exists only outside production (roadmap Phase 1).
export default function TokensPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="container-page py-s9">
      <h1 className="text-title">Design tokens</h1>
      <p className="mt-s4 max-w-reading text-lead text-ink-2">
        Every value comes from tokens.css. Add ?grid=1 to the address to see the column grid.
      </p>

      <Section title="Colour">
        <ul className="grid grid-cols-2 gap-s5 md:grid-cols-4 lg:grid-cols-7">
          {colours.map(([name, cls]) => (
            <li key={name}>
              <div className={`${cls} h-s8 rounded-media border border-rule`} />
              <p className="mt-s2 text-small">{name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Spacing">
        <ul className="flex flex-col gap-s2">
          {spacing.map(([name, cls]) => (
            <li key={name} className="flex items-center gap-s4">
              <span className="tabular w-s9 text-small text-ink-2">{name}</span>
              <div className={`${cls} h-s3 bg-accent`} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <ul className="flex flex-col gap-s5">
          {type.map(([name, cls]) => (
            <li key={name}>
              <p className="text-label text-ink-3">{name}</p>
              <p className={cls}>I build web applications from the database up.</p>
            </li>
          ))}
          <li>
            <p className="text-label text-ink-3">code</p>
            <pre tabIndex={0} aria-label="Code sample" className="rounded-media bg-sunken p-s4">
              <code>const slug = title.toLowerCase();</code>
            </pre>
          </li>
        </ul>
      </Section>

      <Section title="Radius (no shadows)">
        <ul className="flex flex-wrap gap-s6 text-small">
          <li className="flex h-s9 w-s9 items-center justify-center rounded-media border border-control">0</li>
          <li className="flex h-s9 w-s9 items-center justify-center rounded-button border border-control">2</li>
        </ul>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-s4">
          <Button>View projects</Button>
          <Button variant="outline">Contact</Button>
          <Button variant="text">Copy email</Button>
          <Button variant="danger">Delete</Button>
          <Button loading>Sending…</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Links">
        <p className="max-w-reading text-body-long">
          A link in prose looks <TextLink href="/projects">like this</TextLink>, and an external one{" "}
          <TextLink href="https://github.com/Haseebzahid9" external>
            like this
          </TextLink>
          .
        </p>
      </Section>

      <Section title="Status markers">
        <ul className="flex flex-wrap gap-s6">
          {statuses.map((s) => (
            <li key={s}>
              <StatusMarker status={s} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Spec block">
        <SpecBlock
          className="max-w-form"
          items={[
            { term: "Role", value: "Sample" },
            { term: "Period", value: "Sample" },
            { term: "Stack", value: "Sample" },
            { term: "Status", value: <StatusMarker status="in_progress" /> },
          ]}
        />
      </Section>

      <Section title="Diagram plate and screenshot mat">
        <div className="grid gap-s6 lg:grid-cols-2">
          <DiagramPlate
            caption="Placeholder diagram with two notes."
            annotations={[
              { n: 1, x: 0.25, y: 0.4, note: "First note." },
              { n: 2, x: 0.7, y: 0.6, note: "Second note." },
            ]}
          >
            <div role="img" aria-label="Empty placeholder for a diagram" className="aspect-video bg-sunken" />
          </DiagramPlate>
          <ScreenshotMat caption="Placeholder screenshot.">
            <div role="img" aria-label="Empty placeholder for a screenshot" className="aspect-video bg-surface" />
          </ScreenshotMat>
        </div>
      </Section>

      <Section title="Fields">
        <div className="flex max-w-form flex-col gap-s5">
          <Field label="Name" required hint="Two to 100 characters." autoComplete="name" />
          <Field label="Email" required type="email" error="Enter a valid email address." defaultValue="sara@" />
          <TextareaField label="Message" required />
        </div>
      </Section>
      <Section title="Icons (Phosphor)">
        <ul className="flex flex-wrap items-center gap-s6 text-small">
          {[List, X, EnvelopeSimple, DownloadSimple, ArrowSquareOut].map((glyph, i) => (
            <li key={i} className="flex items-center gap-s3">
              <Icon icon={glyph} />
              <Icon icon={glyph} size="inline" />
            </li>
          ))}
          <li className="text-ink-2">Left: light, 20 px. Right: regular, 16 px.</li>
        </ul>
      </Section>

      <Section title="Technology logos (Devicon, Simple Icons, concept icons)">
        <ul className="flex flex-wrap gap-x-s5 gap-y-s3">
          {["Python", "Flask", "React.js", "SQLite", "FastAPI", "YOLO11s", "BoT-SORT", "SHA-256"].map((name) => (
            <li key={name}>
              <TechLogo name={name} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Tags, tabs, dialog, sheet and tooltip">
        <div className="mb-s5 flex flex-wrap gap-s2">
          <Tag>Computer vision</Tag>
          <Tag>Web application</Tag>
          <div className="bg-navy p-s2">
            <Tag tone="on-navy">On navy</Tag>
          </div>
        </div>
        <Demos />
      </Section>

      <Section title="Skeleton and reveal">
        <div className="grid max-w-form gap-s5">
          <Skeleton className="h-s8 w-full" />
          <SkeletonText lines={3} />
          <Reveal>
            <p className="text-body">This block fades in and rises 12 px once. With reduced motion it is just there.</p>
          </Reveal>
        </div>
      </Section>

      <Section title="Section bands">
        <div className="border border-rule">
          <div className="bg-paper p-s5 text-body">Paper</div>
          <div className="bg-surface p-s5 text-body">Surface</div>
          <div className="bg-navy p-s5 text-body text-on-navy">
            Navy band with <a className="text-teal-on-navy underline" href="#">a link</a>
            <div className="mt-s4 flex gap-s3">
              <Button tone="on-navy">Primary</Button>
              <Button tone="on-navy" variant="outline">
                Outline
              </Button>
              <Button tone="on-navy" variant="text">
                Text
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
