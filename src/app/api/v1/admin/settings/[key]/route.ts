import { revalidateTag } from "next/cache";
import { z } from "zod";
import { adminSettingKeys, type AdminSettingKey } from "@/lib/schemas/settings";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { writeAdminSetting } from "@/server/services/admin-settings";

const bodySchema = z.object({ expectedUpdatedAt: z.string().nullable(), value: z.unknown() });

/** PUT /api/v1/admin/settings/{key}: replace one settings group (FR-086 to FR-089). */
export const PUT = adminRoute<"key">("admin.settings.put", async (request, { key }) => {
  if (!(adminSettingKeys as string[]).includes(key)) throw new NotFoundError("Unknown settings group.");
  const admin = await requireAdmin();
  const { expectedUpdatedAt, value } = await parseBody(bodySchema, request);
  const result = await writeAdminSetting(getDb(), key as AdminSettingKey, value, expectedUpdatedAt, admin.userId);
  revalidateTag("settings", "max");
  return ok(result);
});
