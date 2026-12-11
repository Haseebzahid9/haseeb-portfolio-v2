import { Broadcast } from "@phosphor-icons/react/dist/ssr/Broadcast";
import { ChatText } from "@phosphor-icons/react/dist/ssr/ChatText";
import { Envelope } from "@phosphor-icons/react/dist/ssr/Envelope";
import { Hammer } from "@phosphor-icons/react/dist/ssr/Hammer";
import { IdentificationCard } from "@phosphor-icons/react/dist/ssr/IdentificationCard";
import { LinkSimple } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import { Rows } from "@phosphor-icons/react/dist/ssr/Rows";
import { SlidersHorizontal } from "@phosphor-icons/react/dist/ssr/SlidersHorizontal";
import { EditCard } from "@/components/admin/EditCard";
import { ImageSlot } from "@/components/admin/ImageSlot";
import { settingsSpec } from "@/lib/admin-settings-spec";
import { adminSettingKeys } from "@/lib/schemas/settings";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { siteSettings } from "@/server/db/schema";
import { readSettings } from "@/server/services/public-content";

export const metadata = { title: "Settings" };
export const instant = false;

const icons: Record<string, typeof Rows> = {
  identity: IdentificationCard,
  availability: Broadcast,
  currently: Hammer,
  contact: Envelope,
  social: LinkSimple,
  footer: Rows,
  assistant: ChatText,
};

export default async function SettingsPage() {
  await requireAdminPage();
  const db = getDb();
  const [{ portrait }, saved] = await Promise.all([
    readSettings(db),
    db.select({ key: siteSettings.key, needsReview: siteSettings.needsReview }).from(siteSettings),
  ]);
  const status = (key: string) => {
    const row = saved.find((item) => item.key === key);
    return row ? (row.needsReview ? "Needs your review" : "Reviewed") : "Using the defaults";
  };
  return (
    <>
      <h1 className="text-title">Settings</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">Everything on the public site is edited here. Choose a card to change it.</p>
      <ul className="mt-s6 grid gap-s4 md:grid-cols-2 xl:grid-cols-3">
        {adminSettingKeys.map((key) => {
          const Icon = icons[key] ?? SlidersHorizontal;
          return (
            <li key={key} className="flex min-w-0">
              <EditCard href={`/haseebali1977/settings/${key}`} icon={<Icon size={20} />} title={settingsSpec[key].title} description={settingsSpec[key].intro} status={status(key)} />
            </li>
          );
        })}
      </ul>
      <div className="mt-s6 max-w-form">
        <ImageSlot target="portrait" label="Your portrait (hero)" base={portrait?.base ?? null} />
      </div>
    </>
  );
}