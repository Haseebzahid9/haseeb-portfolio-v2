import { Familjen_Grotesk, Hanken_Grotesk, Instrument_Sans, Schibsted_Grotesk } from "next/font/google";
import { Brain } from "@phosphor-icons/react/dist/ssr/Brain";
import { Buildings } from "@phosphor-icons/react/dist/ssr/Buildings";
import { Certificate } from "@phosphor-icons/react/dist/ssr/Certificate";
import { Database } from "@phosphor-icons/react/dist/ssr/Database";
import { Folders } from "@phosphor-icons/react/dist/ssr/Folders";
import { GraduationCap } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { AdminPanel, AdminStat, CertificateCard, Chip, EducationCard, ExperienceCard, ResumeCard, TechGroupCard } from "@/components/ui/Cards";
import { MotionDemos } from "./MotionDemos";

export const metadata = { title: "Design system v4", robots: { index: false, follow: false } };

const schibsted = Schibsted_Grotesk({ subsets: ["latin"], display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], display: "swap" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap" });

const fonts = [
  { id: "A", name: "Schibsted Grotesk 800", note: "Same file as the body text", family: schibsted.style.fontFamily, weight: 800 },
  { id: "B", name: "Hanken Grotesk 800", note: "One extra font file", family: hanken.style.fontFamily, weight: 800 },
  { id: "C", name: "Instrument Sans 700", note: "One extra font file, stops at 700", family: instrument.style.fontFamily, weight: 700 },
  { id: "D", name: "Familjen Grotesk 700", note: "One extra font file, stops at 700", family: familjen.style.fontFamily, weight: 700 },
];

function Specimen({ family, weight, mobile }: { family: string; weight: number; mobile: boolean }) {
  const head = { fontFamily: family, fontWeight: weight, letterSpacing: "-0.025em" };
  return (
    <div className={mobile ? "w-full max-w-96 rounded-card border border-rule bg-paper p-s5" : "min-w-0 flex-1 rounded-card border border-rule bg-paper p-s6"}>
      <p style={head} className="flex flex-wrap gap-s4 text-small">
        <span>Home</span>
        <span>About</span>
        <span>Projects</span>
        <span>Resume</span>
      </p>
      <p style={{ ...head, fontSize: mobile ? 40 : 64, lineHeight: 1.05 }} className="mt-s5">
        Haseeb Raza
      </p>
      <p style={{ ...head, fontSize: mobile ? 22 : 28, lineHeight: 1.2 }} className="mt-s3">
        I build web applications from the database up.
      </p>
      <p className="mt-s4 max-w-reading text-body">
        I am a Computer Science student at FAST-NUCES in Lahore. I have worked as a backend intern at NexAppra Software House and as a React intern at Amrood Labs.
      </p>
      <p className="mt-s5 text-label text-accent">Selected projects</p>
      <p style={{ ...head, fontSize: mobile ? 28 : 36, lineHeight: 1.15 }}>EYEON threat detection</p>
      <p style={head} className="mt-s4 text-subheading">
        Backend Web Developer Intern
      </p>
      <p className="font-mono text-label text-ink-3">June 2026 to August 2026</p>
      <p className="mt-s4">
        <span className="inline-block rounded-button bg-accent px-s5 py-s3 text-label text-on-accent">See my projects</span>
      </p>
      <p style={head} className="mt-s5 border-t border-rule pt-s4 text-heading">
        Dashboard
      </p>
    </div>
  );
}

const section = "mx-auto w-full max-w-page px-margin-base py-section lg:px-margin-lg";

export default function DesignPage() {
  return (
    <div>
      <div className={section}>
        <h1 className="text-title">Design system v4</h1>
        <p className="mt-s3 max-w-reading text-body">Pick a heading font by its letter, then check the cards and the motion. Nothing on the live pages changes until you approve.</p>

        <h2 className="mt-s8 text-heading">1. Heading fonts</h2>
        {fonts.map((font) => (
          <div key={font.id} id={`font-${font.id}`} className="mt-s6">
            <p className="mb-s3 text-body font-semibold">
              {font.id}: {font.name}. <span className="font-normal text-ink-2">{font.note}.</span>
            </p>
            <div className="flex flex-col items-start gap-s4 lg:flex-row">
              <Specimen family={font.family} weight={font.weight} mobile={false} />
              <Specimen family={font.family} weight={font.weight} mobile />
            </div>
          </div>
        ))}
      </div>

      <div id="cards" className="bg-paper">
        <div className={section}>
          <h2 className="text-heading">2. Cards</h2>
          <p className="mt-s2 text-small text-ink-2">Hover or touch a card: 4px lift, teal border, stronger shadow, icon circle fills.</p>
          <div className="mt-s5 grid items-start gap-s5 lg:grid-cols-2">
            <ExperienceCard
              active
              icon={<Buildings size={20} />}
              role="Backend Web Developer Intern"
              company="NexAppra Software House"
              type="Internship"
              dates="June 2026 to August 2026"
              location="Lahore"
              bullets={["Developed and maintained RESTful APIs using Node.js and Express.js", "Implemented server-side logic, authentication and SQL queries"]}
              stack={["Node.js", "Express.js", "SQL"]}
            />
            <EducationCard
              icon={<GraduationCap size={20} />}
              degree="BS Computer Science"
              institution="FAST-NUCES"
              years="2023 to 2027 (expected)"
              coursework={["Data Structures", "Databases", "Operating Systems", "Computer Networks", "Artificial Intelligence", "Information Security"]}
            />
          </div>
          <div className="mt-s5 grid gap-s5 md:grid-cols-3">
            <CertificateCard icon={<Certificate size={20} />} name="Technical SEO Course" issuer="Semrush" />
            <CertificateCard icon={<Certificate size={20} />} name="SkillUP in Excel 2019" issuer="EDUCBA" />
            <TechGroupCard icon={<Database size={20} />} category="Databases" items={[{ name: "MongoDB", usedIn: "Recruitment Management System" }, { name: "MySQL", usedIn: "Banking Management System" }]} />
          </div>
          <div className="mt-s5">
            <ResumeCard
              updated="Last updated December 2026"
              preview={
                <div className="flex aspect-[3/4] flex-col gap-s2 p-s4" aria-hidden="true">
                  {[3, 5, 4, 5, 2, 5, 4, 3].map((n, i) => (
                    <span key={i} className="h-2 rounded-chip bg-rule" style={{ width: `${n * 20}%` }} />
                  ))}
                </div>
              }
              actions={
                <>
                  <span className="rounded-button bg-accent px-s5 py-s3 text-label text-on-accent">View</span>
                  <span className="rounded-button border border-control px-s5 py-s3 text-label">Download</span>
                </>
              }
            />
          </div>

          <h3 className="mt-s7 text-subheading">Admin</h3>
          <div className="mt-s4 grid gap-s4 md:grid-cols-3">
            <AdminStat icon={<Folders size={20} />} label="Published projects" value="20" note="From the database today" />
            <AdminStat icon={<Certificate size={20} />} label="Certificates" value="4" note="Visible on the site" />
            <AdminStat icon={<Brain size={20} />} label="Featured" value="4 of 4" note="EYEON first" />
          </div>
          <div className="mt-s4">
            <AdminPanel title="Status labels" action={<Chip>Preview</Chip>}>
              <div className="flex flex-wrap gap-s3">
                {[
                  ["Shipped", "bg-success-wash text-success"],
                  ["Prototype", "bg-note-wash text-note"],
                  ["In progress", "bg-accent-wash text-accent-strong"],
                  ["Coursework", "bg-sunken text-ink-2"],
                ].map(([label, tone]) => (
                  <span key={label} className={`inline-flex items-center gap-s2 rounded-chip px-s3 py-s1 text-label ${tone}`}>
                    <span aria-hidden="true" className="size-2 rounded-chip bg-current" />
                    {label}
                  </span>
                ))}
              </div>
            </AdminPanel>
          </div>
        </div>
      </div>

      <div id="motion" className={section}>
        <h2 className="text-heading">3. Motion</h2>
        <p className="mt-s2 mb-s6 text-small text-ink-2">With reduced motion turned on, nothing moves: only fades remain.</p>
        <MotionDemos />
      </div>
    </div>
  );
}
