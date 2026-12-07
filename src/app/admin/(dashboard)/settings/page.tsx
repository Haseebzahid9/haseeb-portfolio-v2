import Link from "next/link";
import { ImageSlot } from "@/components/admin/ImageSlot";
import { settingsSpec } from "@/lib/admin-settings-spec";
import { adminSettingKeys } from "@/lib/schemas/settings";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { readSettings } from "@/server/services/public-content";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  await requireAdminPage();
  const portrait = (await readSettings(getDb())).portrait;
  return (
    <>
      <h1 className="text-title">Settings</h1>
      <div className="mt-s5 max-w-form">
        <ImageSlot target="portrait" label="Your portrait (hero)" base={portrait?.base ?? null} />
      </div>
      <ul className="mt-s5 max-w-2xl divide-y divide-rule border-y border-rule">
        {adminSettingKeys.map((key) => (
          <li key={key}>
            <Link href={`/admin/settings/${key}`} className="block py-s3">
              <span className="font-medium">{settingsSpec[key].title}</span>
              <span className="block text-small text-ink-2">{settingsSpec[key].intro}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
