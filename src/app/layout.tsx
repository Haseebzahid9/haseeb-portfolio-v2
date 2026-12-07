import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { heroSeenScript } from "@/lib/hero";
import "./globals.css";

// NFR-005: self-hosted through next/font, Latin subset, swap, three families.
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

// Display face for statements and titles (Task 3 choice). Variable font with the optical size axis.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

// Title and description use only facts verified in RESEARCH_REFERENCES section 1.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Haseeb Raza", template: "%s | Haseeb Raza" },
  description: "Computer science student at FAST-NUCES in Lahore.",
};

// Zoom is never disabled (NFR-029).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script may add an attribute to <html> before React loads.
    <html lang="en" data-scroll-behavior="smooth" className={`${schibsted.variable} ${jetbrains.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: heroSeenScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">{children}</body>
    </html>
  );
}
