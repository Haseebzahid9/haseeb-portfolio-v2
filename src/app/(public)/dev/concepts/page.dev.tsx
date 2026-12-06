import { Archivo, Bitter, Familjen_Grotesk, Newsreader } from "next/font/google";
import { mainProjects } from "@/lib/projects";
import { getCertifications, getExperience, getProjects, getSettings, getSkillGroups } from "@/server/content";
import { ConceptFrame } from "./ConceptFrame";
import { FontRow, HeroA, HeroB, PlateSide, PlateStrip, type FontCandidate } from "./variants";

export const metadata = { title: "Concepts (Task 3)", robots: { index: false, follow: false } };

// Four display candidates, none from the excluded list in Addendum 02 section 2, row 10. Each is a variable font.
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-cand-newsreader", axes: ["opsz"], display: "swap" });
const bitter = Bitter({ subsets: ["latin"], variable: "--font-cand-bitter", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-cand-archivo", axes: ["wdth"], display: "swap" });
const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-cand-familjen", display: "swap" });

const fonts: FontCandidate[] = [
  {
    key: "newsreader",
    name: "Newsreader",
    traits: "Editorial serif with an optical size axis. Reads like a monograph; the serif sets it apart from the grotesque body.",
    className: newsreader.variable,
    style: { fontOpticalSizing: "auto" },
  },
  {
    key: "bitter",
    name: "Bitter",
    traits: "Slab serif drawn for screens. Sturdy and mechanical, close to the lettering on engineering sheets.",
    className: bitter.variable,
  },
  {
    key: "archivo",
    name: "Archivo, widened",
    traits: "Grotesque with a width axis, set at 112 percent. Wide and flat like drafting lettering, but still a sans.",
    className: archivo.variable,
    style: { fontStretch: "112%" },
  },
  {
    key: "familjen",
    name: "Familjen Grotesk",
    traits: "Humanist grotesque with quirky details. Closest to the body face, so the safest and the least distinct.",
    className: familjen.variable,
  },
];

export default async function ConceptsPage() {
  const [settings, projects, experience, groups, certificates] = await Promise.all([
    getSettings(),
    getProjects(),
    getExperience(),
    getSkillGroups(),
    getCertifications(),
  ]);
  const main = mainProjects(projects);
  const plates = main.slice(0, 2);
  const counts = {
    projects: main.length,
    internships: experience.length,
    technologies: groups.reduce((n, g) => n + g.skills.length, 0),
    certificates: certificates.length,
  };
  const statement = settings.identity?.roleStatement ?? "";

  return (
    <div className={`${fonts.map((f) => f.className).join(" ")} bg-paper`}>
      <header className="container-page py-s8">
        <h1 className="text-title">Concepts for the v2 design</h1>
        <p className="mt-s4 max-w-reading text-body-long text-ink-2">
          Two heroes, two project plates and four display fonts, built from the content in the database. The portrait
          is a placeholder disc because portrait.jpg is not in content/assets yet. Each plate shows a generated cover
          because no project has a screenshot or demo yet. This page exists only in development.
        </p>
        <nav aria-label="Concepts" className="mt-s5">
          <ul className="flex flex-wrap gap-x-s5 gap-y-s2 text-small">
            <li>
              <a className="text-link" href="#heroes">
                Heroes
              </a>
            </li>
            <li>
              <a className="text-link" href="#plates">
                Project plates
              </a>
            </li>
            <li>
              <a className="text-link" href="#fonts">
                Display fonts
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <ConceptFrame options={fonts.map(({ key, name }) => ({ key, name }))}>
        <section id="heroes" aria-labelledby="heroes-h">
          <h2 id="heroes-h" className="container-page border-t border-rule pt-s7 text-heading">
            Hero A: statement beside the drawn portrait
          </h2>
          <HeroA settings={settings} counts={counts} />
          <h2 className="container-page border-t border-rule pt-s7 text-heading">Hero B: the drawing sheet with a title block</h2>
          <HeroB settings={settings} counts={counts} />
        </section>

        <section id="plates" aria-labelledby="plates-h" className="bg-surface">
          <div className="container-page py-s8">
            <h2 id="plates-h" className="text-heading">
              Plate 1: text left, media right
            </h2>
            <div className="mt-s5">
              {plates.map((project, i) => (
                <PlateSide key={project.slug} project={project} number={i + 1} />
              ))}
            </div>
            <h2 className="mt-s8 text-heading">Plate 2: full-width media with a title strip</h2>
            <div className="mt-s5">
              {plates.map((project, i) => (
                <PlateStrip key={project.slug} project={project} number={i + 1} />
              ))}
            </div>
          </div>
        </section>
      </ConceptFrame>

      <section id="fonts" aria-labelledby="fonts-h" className="container-page py-s8">
        <h2 id="fonts-h" className="text-heading">
          Display font candidates at real sizes
        </h2>
        <p className="mt-s3 max-w-reading text-body text-ink-2">
          Body stays Schibsted Grotesk. Each row sets the hero statement at the display size, a project title at the
          heading size, the name at the title size and a line of figures.
        </p>
        <ul className="mt-s6">
          {fonts.map((font) => (
            <FontRow key={font.key} font={font} statement={statement} projectTitle={plates[0]?.title ?? "Project title"} />
          ))}
        </ul>
      </section>
    </div>
  );
}
