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
            <rect x="6" y="4" width="7" height="40" fill={c.ink} />
            <rect x="35" y="4" width="7" height="40" fill={c.ink} />
            <rect x="13" y="23" width="22" height="2" fill={c.ink} />
            <rect x="19" y="19" width="10" height="10" fill={c.accent} />
          </svg>
          <div style={{ fontSize: 36, fontWeight: 700 }}>{name}</div>
        </div>
      </div>
    </div>
  );
}
