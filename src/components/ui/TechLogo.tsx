import { BracketsCurly } from "@phosphor-icons/react/dist/ssr/BracketsCurly";
import { Buildings } from "@phosphor-icons/react/dist/ssr/Buildings";
import { Certificate } from "@phosphor-icons/react/dist/ssr/Certificate";
import { ChartLine } from "@phosphor-icons/react/dist/ssr/ChartLine";
import { ChatCircleText } from "@phosphor-icons/react/dist/ssr/ChatCircleText";
import { Database } from "@phosphor-icons/react/dist/ssr/Database";
import { Eye } from "@phosphor-icons/react/dist/ssr/Eye";
import { GraduationCap } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { Key } from "@phosphor-icons/react/dist/ssr/Key";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { PlugsConnected } from "@phosphor-icons/react/dist/ssr/PlugsConnected";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { TreeStructure } from "@phosphor-icons/react/dist/ssr/TreeStructure";

import * as marks from "@/components/ui/simple-icons";
import { cn } from "@/lib/cn";
import { techSourceFor, type Concept } from "@/lib/tech-icons";

const concepts: Record<Concept, typeof Database> = {
  api: PlugsConnected,
  database: Database,
  security: ShieldCheck,
  key: Key,
  vision: Eye,
  graph: ChartLine,
  language: ChatCircleText,
  search: MagnifyingGlass,
  tree: TreeStructure,
  code: BracketsCurly,
};

const organisations = { company: Buildings, university: GraduationCap, certificate: Certificate } as const;
export type OrganisationKind = keyof typeof organisations;

type MarkProps = { size?: number; className?: string };

/** A Phosphor icon on an accent-wash rounded square, for anything that has no logo. */
function Washed({ icon: Icon, size, className }: { icon: typeof Database; size: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid shrink-0 place-items-center rounded-media bg-accent-wash text-accent-strong", className)} style={{ width: size, height: size }}>
      <Icon size={Math.round(size * 0.7)} />
    </span>
  );
}

/** Decorative image: the name is always written beside it. */
function Picture({ src, size, className }: { src: string; size: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small static SVGs and already resized uploads
  return <img src={src} alt="" width={size} height={size} loading="lazy" className={cn("shrink-0 object-contain", className)} style={{ width: size, height: size }} />;
}

/** A technology mark in its own colours: an uploaded logo, a Devicon, a Simple Icon, or a concept icon. */
export function TechMark({ name, logoUrl, size = 20, className }: MarkProps & { name: string; logoUrl?: string | null }) {
  if (logoUrl) return <Picture src={logoUrl} size={size} className={className} />;
  const source = techSourceFor(name);
  if ("devicon" in source) return <Picture src={`/tech/${source.devicon}.svg`} size={size} className={className} />;
  if ("simple" in source) {
    const mark = (marks as Record<string, { path: string; hex: string }>)[source.simple];
    return (
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={size} height={size} fill={`#${mark.hex}`} className={cn("shrink-0", className)}>
        <path d={mark.path} />
      </svg>
    );
  }
  return <Washed icon={concepts[source.concept]} size={size} className={className} />;
}

/** A company, university or certificate issuer: its uploaded logo, otherwise an icon by type. */
export function OrgMark({ kind, logoUrl, size = 40, className }: MarkProps & { kind: OrganisationKind; logoUrl?: string | null }) {
  return logoUrl ? <Picture src={logoUrl} size={size} className={className} /> : <Washed icon={organisations[kind]} size={size} className={className} />;
}

export function TechLogo({ name, logoUrl, className }: { name: string; logoUrl?: string | null; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-s2 text-small text-ink-2", className)}>
      <TechMark name={name} logoUrl={logoUrl} />
      {name}
    </span>
  );
}