import { CardShell, Chip } from "@/components/ui/Cards";
import { TechMark } from "@/components/ui/TechLogo";
import { Button } from "@/components/public/Button";
import type { PublicSettings } from "@/lib/schemas/settings";

type Identity = NonNullable<PublicSettings["identity"]>;

/** A badge shows YOLO; its logo is looked up under the model's full name. */
const logoName: Record<string, string> = { YOLO: "YOLO11s" };

/** The four areas of expertise as equal cards (2 by 2 from 640 px), written by the owner in the admin. */
export function Expertise({ items }: { items?: Identity["expertise"] }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby="expertise-heading">
      <h2 id="expertise-heading" className="text-heading">
        Areas of expertise
      </h2>
      <ul className="mt-s4 grid gap-s4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.title} className="flex min-w-0">
            <CardShell className="w-full gap-s2 p-s4">
              <h3 className="text-subheading">{item.title}</h3>
              <p className="text-small text-ink-2">{item.text}</p>
            </CardShell>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Compact colour badges, the same marks as the full Technologies section. */
export function Toolkit({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby="toolkit-heading">
      <h2 id="toolkit-heading" className="text-heading">
        Technical toolkit
      </h2>
      <ul className="mt-s4 flex flex-wrap gap-s2">
        {items.map((name) => (
          <li key={name}>
            <Chip className="min-h-target-fine pointer-coarse:min-h-target">
              <TechMark name={logoName[name] ?? name} />
              {name}
            </Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What is in progress now: short labelled blocks. */
export function WorkingOn({ items }: { items?: Identity["focus"] }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby="working-heading">
      <h2 id="working-heading" className="text-heading">
        Currently working on
      </h2>
      <ul className="mt-s4 grid gap-s3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label} className="flex min-w-0">
            <CardShell interactive={false} className="w-full gap-s1 p-s4">
              <p className="text-label text-ink-3">{item.label}</p>
              <p className="text-body">{item.text}</p>
            </CardShell>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A slim invitation at the end of the page. The availability line comes from Settings, Availability. */
export function ContactInvite({ availability }: { availability: string | null }) {
  return (
    <section aria-labelledby="invite-heading" className="container-page py-s7 lg:py-s8">
      <div className="flex flex-col items-start justify-between gap-s5 rounded-card border border-rule bg-surface p-s5 shadow-card sm:flex-row sm:items-center lg:px-s6">
        <div className="min-w-0">
          <h2 id="invite-heading" className="text-heading">
            Get in touch
          </h2>
          <p className="mt-s1 max-w-reading text-body text-ink-2">
            {availability ? `${availability}. ` : ""}Recruiters and collaborators are welcome to write.
          </p>
        </div>
        <Button href="/contact" className="shrink-0">
          Contact me
        </Button>
      </div>
    </section>
  );
}
