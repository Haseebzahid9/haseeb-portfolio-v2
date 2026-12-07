import { DiagramPlate } from "@/components/public/DiagramPlate";
import { Lightbox } from "@/components/ui/Lightbox";
import { ScreenshotMat } from "@/components/public/ScreenshotMat";
import { Tbd } from "@/components/public/Tbd";
import { cn } from "@/lib/cn";
import { imageSrcSet, imageUrl, type MediaAsset } from "@/lib/media";
import { sectionHeadings, type SectionType } from "@/lib/sections";
import type { CaseStudy } from "@/server/content";

/** One uploaded image at its real proportions. Decorative images get an empty alt (FR-022). */
export function MediaImage({ asset, sizes, priority = false }: { asset: MediaAsset; sizes: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Derivatives are already sized WebP files in storage.
    <img
      src={imageUrl(asset.base, 1280)}
      srcSet={imageSrcSet(asset.base, asset.width)}
      sizes={sizes}
      width={asset.width}
      height={asset.height}
      alt={asset.isDecorative ? "" : (asset.alt ?? "")}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className="block h-auto w-full"
    />
  );
}

/** An uploaded asset in its frame: diagrams on a plate with notes, everything else on a mat (UI_UX 7.11). */
export function MediaFigure({ asset, priority = false }: { asset: MediaAsset; priority?: boolean }) {
  const caption = asset.caption ?? undefined;
  if (asset.kind === "diagram") {
    return (
      <DiagramPlate caption={caption} annotations={asset.annotations}>
        <MediaImage asset={asset} sizes="(min-width: 1240px) 1160px, 100vw" priority={priority} />
        {asset.longDescription ? <p className="sr-only">{asset.longDescription}</p> : null}
      </DiagramPlate>
    );
  }
  return (
    <ScreenshotMat caption={caption}>
      <MediaImage asset={asset} sizes="(min-width: 1240px) 1160px, 100vw" priority={priority} />
    </ScreenshotMat>
  );
}

type Section = CaseStudy["sections"][number];

function Blocks({ section, media }: { section: Section; media: MediaAsset[] }) {
  return section.blocks.map((block, index) => {
    if (block.type === "html") {
      // Sanitised on the server against an allow-list (SEC-09); this is the only place HTML is injected.
      return <div key={index} className="prose-body prose-sidenotes" dangerouslySetInnerHTML={{ __html: block.html }} />;
    }
    if (block.type === "code") {
      return (
        <div key={index} className="min-w-0 max-w-reading overflow-x-auto" tabIndex={0} role="region" aria-label="Code">
          <div dangerouslySetInnerHTML={{ __html: block.html }} />
        </div>
      );
    }
    const asset = media.find((m) => m.id === block.id);
    return asset ? (
      <MediaFigure key={index} asset={asset} />
    ) : (
      <p key={index}>
        <Tbd>Image not found</Tbd>
      </p>
    );
  });
}

export const sectionAnchor = (section: Pick<Section, "id">) => `section-${section.id.slice(0, 8)}`;

export function sectionTitle(section: Pick<Section, "type" | "heading">): string {
  return section.heading?.trim() || sectionHeadings[section.type as SectionType] || "More";
}

/** The sections of a case study in the owner's order, headings on columns 2 to 8 (UI_UX 9.2). */
export function CaseStudyBody({
  project,
  flush = false,
  className,
}: {
  project: CaseStudy;
  /** Set where a contents column already indents the text. */
  flush?: boolean;
  className?: string;
}) {
  const gallery = project.media.filter((m) => m.kind === "gallery");
  return (
    <div className={cn("flex flex-col gap-s8 lg:gap-s9", className)}>
      {project.sections.map((section) => (
        <section key={section.id} id={sectionAnchor(section)} aria-labelledby={`${sectionAnchor(section)}-heading`}>
          <div className="grid gap-s5 lg:grid-cols-12 lg:gap-x-s5">
            <div className={cn("flex min-w-0 flex-col gap-s5", flush ? "lg:col-span-12" : "lg:col-span-10 lg:col-start-2")}>
              <h2 id={`${sectionAnchor(section)}-heading`} className="text-heading wrap-break-word">
                {sectionTitle(section)}
              </h2>
              <Blocks section={section} media={project.media} />
              {section.type === "gallery" && gallery.length && !section.blocks.some((b) => b.type === "media") ? (
                <ul className="grid gap-s5 md:grid-cols-2">
                  {gallery.map((asset) => (
                    <li key={asset.id}>
                      <Lightbox
                        src={imageUrl(asset.base, 1920)}
                        thumbSrc={imageUrl(asset.base, 640)}
                        alt={asset.alt ?? project.title}
                        caption={asset.caption ?? undefined}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
