import { describe, expect, it } from "vitest";
import { activityKind, itemIdOf } from "@/lib/activity";
import { passwordChangeSchema } from "@/lib/schemas/account";

describe("activity list", () => {
  it("sorts events into kinds and finds the changed item", () => {
    expect(activityKind("admin.auth.login_failed")).toBe("failed");
    expect(activityKind("admin.projects.delete")).toBe("removed");
    expect(activityKind("admin.media.create")).toBe("uploaded");
    expect(activityKind("admin.account.password")).toBe("security");
    expect(activityKind("admin.settings.put")).toBe("edited");
    expect(itemIdOf("projects/abc/publish")).toBe("abc");
    expect(itemIdOf("search")).toBeNull();
  });
});

describe("password change (SEC-01)", () => {
  const good = { currentPassword: "old-password-123456", code: "123456", newPassword: "a-much-longer-new-one", confirmPassword: "a-much-longer-new-one" };
  const fails = (extra: Partial<typeof good>) => passwordChangeSchema.safeParse({ ...good, ...extra }).success;

  it("needs a six digit code, 14 characters, a match and a different password", () => {
    expect(passwordChangeSchema.safeParse(good).success).toBe(true);
    expect(fails({ code: "12345" })).toBe(false);
    expect(fails({ newPassword: "short-one", confirmPassword: "short-one" })).toBe(false);
    expect(fails({ confirmPassword: "something-else-entirely" })).toBe(false);
    expect(fails({ newPassword: good.currentPassword, confirmPassword: good.currentPassword })).toBe(false);
    expect(fails({ currentPassword: "" })).toBe(false);
  });
});
