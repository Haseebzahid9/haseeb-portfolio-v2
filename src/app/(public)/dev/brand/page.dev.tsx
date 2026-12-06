import { BrandMark, brandVariants, type BrandVariant } from "./marks";

export const metadata = { title: "Brand concepts (Task 4)", robots: { index: false, follow: false } };

const sizes = [16, 32, 56, 128] as const;

function Row({ variant, tone }: { variant: BrandVariant; tone: "default" | "on-navy" }) {
  const navy = tone === "on-navy";
  return (
    <div className={`${navy ? "bg-ink text-paper" : "bg-paper text-ink"} flex flex-wrap items-end gap-s6 p-s5`}>
      {sizes.map((size) => (
        <figure key={size} className="flex flex-col items-start gap-s2">
          <BrandMark variant={variant.key} tone={tone} size={size} />
          <figcaption className={`text-small tabular-nums ${navy ? "text-paper" : "text-ink-2"}`}>{size} px</figcaption>
        </figure>
      ))}
      <div className="flex items-center gap-s3">
        <BrandMark variant={variant.key} tone={tone} size={32} />
        <span className="text-subheading" translate="no">
          Haseeb Raza
        </span>
      </div>
    </div>
  );
}

export default function BrandPage() {
  return (
    <div className="container-page py-s8">
      <h1 className="text-title">H logo concepts</h1>
      <p className="mt-s4 max-w-reading text-body-long text-ink-2">
        No content/assets/logo.svg exists, so these are three H monograms built to Addendum 02 section 3: two vertical
        strokes, a crossbar drawn as a connection line, a solid node at the centre, square ends. Each is shown on paper
        and on navy at 16, 32, 56 and 128 px, with the name beside it. The navy tone uses the teal stand-in colour until
        the navy tokens arrive in Task 5.
      </p>
      <ul className="mt-s7 space-y-s8">
        {brandVariants.map((variant) => (
          <li key={variant.key} className="border-t border-ink pt-s5">
            <h2 className="text-heading">
              {variant.key.toUpperCase()}: {variant.name}
            </h2>
            <p className="mt-s2 max-w-reading text-body text-ink-2">{variant.note}</p>
            <div className="mt-s5 grid border border-ink">
              <Row variant={variant} tone="default" />
              <Row variant={variant} tone="on-navy" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
