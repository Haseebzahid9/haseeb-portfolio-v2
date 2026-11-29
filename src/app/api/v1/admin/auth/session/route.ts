import { requireAdmin } from "@/server/auth/requireAdmin";
import { ok, withRoute } from "@/server/http/envelope";

/** GET /api/v1/admin/auth/session: who is signed in. TOTP enrolment (P1) will set mfaEnrolled. */
export const GET = withRoute("admin.auth.session", async () => {
  const admin = await requireAdmin();
  return ok({ email: admin.email, mfaEnrolled: false });
});
