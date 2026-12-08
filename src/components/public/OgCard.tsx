import { ogPalette as c } from "@/lib/og-palette";

/** The 1200 by 630 sharing card (FR-096): plain paper, a rule, the title, a label and the name. No gradients. */
export function OgCard({ title, label, name }: { title: string; label?: string; name: string }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: c.paper, padding: "72px 80px", color: c.ink }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ width: 96, height: 6, background: c.accent }} />
        {label ? <div style={{ fontSize: 32, color: c.ink2 }}>{label}</div> : null}
        <div style={{ fontSize: title.length > 48 ? 60 : 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>{title}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: `2px solid ${c.rule}`, paddingTop: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* The H logo, drawn with the same geometry as the Logo component (the renderer cannot use CSS classes). */}
          <svg width="56" height="56" viewBox="0 0 48 48">
            <rect x="0.5" y="0.5" width="47" height="47" rx="12" fill={c.logo} stroke={c.logoEdge} strokeWidth={1} />
            <g transform="translate(24 24) scale(0.62) translate(-22.5 -24)">
              <path d="M10 36L36 21V27L10 42Z" fill={c.onLogo} />
              <path d="M2 44C6 31 11 17 19 4C19 15 16 30 11 44Z" fill={c.onLogo} />
              <path d="M26 44C30 31 35 17 43 4C43 15 40 30 35 44Z" fill={c.onLogo} />
            </g>
          </svg>
          <div style={{ fontSize: 36, fontWeight: 700 }}>{name}</div>
        </div>
      </div>
    </div>
  );
}
