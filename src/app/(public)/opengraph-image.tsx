import { ImageResponse } from "next/og";
import { OgCard } from "@/components/public/OgCard";
import { getSettings } from "@/server/content";

export const alt = "Haseeb Raza";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default sharing image: name and hero statement from the settings (ROADMAP section 3). */
export default async function Image() {
  const settings = await getSettings();
  const name = settings.identity?.displayName ?? "Haseeb Raza";
  return new ImageResponse(<OgCard title={settings.identity?.roleStatement ?? name} name={name} />, size);
}
