import Link from "next/link";
import { notFound } from "next/navigation";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { settingsSpec } from "@/lib/admin-settings-spec";
import { adminSettingKeys, type AdminSettingKey } from "@/lib/schemas/settings";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { readAdminSetting } from "@/server/services/admin-settings";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsGroupPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdminPage();
  const { key } = await params;
  if (!(adminSettingKeys as string[]).includes(key)) notFound();
  const spec = settingsSpec[key as AdminSettingKey];
  const { value, updatedAt } = await readAdminSetting(getDb(), key as AdminSettingKey);
  return (
    <>
      <p className="text-small">
        <Link href="/haseebali1977/settings" className="text-link">
          Settings
        </Link>
      </p>
      <h1 className="mt-s3 text-title">{spec.title}</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">{spec.intro}</p>
      <div className="mt-s6 max-w-2xl rounded-card border border-rule bg-surface p-s5 shadow-card">
        <SettingsForm settingKey={key} spec={spec} initial={value} updatedAt={updatedAt} />
      </div>
    </>
  );
}
