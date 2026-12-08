import { AvatarForm, PasswordForm } from "@/components/admin/AccountForms";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { readAvatarUrl } from "@/server/services/account";

export const metadata = { title: "Account" };
export const instant = false;

/** The owner's profile photo and password. */
export default async function AccountPage() {
  const admin = await requireAdminPage();
  const avatar = await readAvatarUrl(admin.userId);
  return (
    <>
      <h1 className="text-title">Account</h1>
      <p className="mt-s3 text-body text-ink-2">Signed in as {admin.email}</p>
      <div className="mt-s6 grid max-w-4xl items-start gap-s5 lg:grid-cols-2">
        <AvatarForm url={avatar ?? "/admin-profile.jpeg"} custom={Boolean(avatar)} />
        <PasswordForm email={admin.email} />
      </div>
    </>
  );
}
