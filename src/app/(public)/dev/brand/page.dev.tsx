import { Logo } from "@/components/brand/Logo";
import { LauncherMark } from "@/components/brand/LauncherMark";

export const metadata = { title: "Brand (Task 4)", robots: { index: false, follow: false } };

const sizes = [16, 32, 56, 128] as const;

/** The chosen H logo (variant B) in every place it is used. Dev only. */
export default function BrandPage() {
  return (
    <div className="container-page py-s8">
      <h1 className="text-title">H logo</h1>
      <p className="mt-s4 max-w-reading text-body-long text-ink-2">
        Variant B: heavy strokes, a thin connection line and a square node. Shown on paper and on navy at 16, 32, 56 and
        128 px, then as the wordmark, the launcher face and the browser icons.
      </p>

      <h2 className="mt-s7 border-t border-ink pt-s5 text-heading">Mark</h2>
      <div className="mt-s5 grid border border-ink">
        {(["default", "on-navy"] as const).map((tone) => (
          <div
            key={tone}
            className={`${tone === "on-navy" ? "bg-ink text-paper" : "bg-paper text-ink-2"} flex flex-wrap items-end gap-s6 p-s5`}
          >
            {sizes.map((size) => (
              <figure key={size} className="flex flex-col items-start gap-s2">
                <Logo tone={tone} size={size} />
                <figcaption className="text-small tabular-nums">{size} px</figcaption>
              </figure>
            ))}
            <Logo variant="wordmark" tone={tone} size={28} />
          </div>
        ))}
      </div>

      <h2 className="mt-s7 border-t border-ink pt-s5 text-heading">Launcher face and icons</h2>
      <div className="mt-s5 flex flex-wrap items-end gap-s6">
        <figure className="flex flex-col items-start gap-s2">
          <LauncherMark />
          <figcaption className="text-small text-ink-2">Launcher, 56 px</figcaption>
        </figure>
        {[
          ["/icon.png", 32, "Favicon, 32 px"],
          ["/apple-icon.png", 180, "Apple icon, 180 px"],
        ].map(([src, width, caption]) => (
          <figure key={src} className="flex flex-col items-start gap-s2">
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed files from the app folder, shown at their own size */}
            <img src={src as string} width={width as number} height={width as number} alt="" />
            <figcaption className="text-small text-ink-2">{caption as string}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
