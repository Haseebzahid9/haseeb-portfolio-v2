import Link from "next/link";
import { settingsSpec } from "@/lib/admin-settings-spec";
import { adminSettingKeys } from "@/lib/schemas/settings";
import { requireAdminPage } from "@/server/auth/requireAdmin";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  await requireAdminPage();
  return (
    <>
      <h1 className="text-title">Settings</h1>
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
