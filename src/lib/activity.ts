/** Plain words for the admin activity record. */
const labels: Record<string, string> = {
  "admin.auth.login": "Signed in",
  "admin.auth.login_failed": "A sign-in failed",
  "admin.auth.logout": "Signed out",
  "admin.content.create": "Added an item",
  "admin.content.update": "Edited an item",
  "admin.content.delete": "Deleted an item",
  "admin.content.order": "Changed the order",
  "admin.media.create": "Uploaded an image",
  "admin.media.video": "Uploaded a demo video",
  "admin.images.set": "Uploaded a picture",
  "admin.images.delete": "Removed a picture",
  "admin.media.patch": "Edited an image",
  "admin.media.delete": "Deleted an image",
  "admin.messages.patch": "Updated a message",
  "admin.messages.delete": "Deleted a message",
  "admin.projects.create": "Created a project",
  "admin.projects.patch": "Edited a project",
  "admin.projects.sections": "Edited project sections",
  "admin.projects.skills": "Changed project technologies",
  "admin.projects.publish": "Published a project",
  "admin.projects.unpublish": "Unpublished a project",
  "admin.projects.delete": "Deleted a project",
  "admin.projects.featured": "Changed the home page projects",
  "admin.preview": "Previewed a section",
  "admin.resumes.create": "Uploaded a CV",
  "admin.resumes.current": "Changed the current CV",
  "admin.resumes.delete": "Deleted a CV",
  "admin.settings.put": "Saved settings",
  "admin.review": "Changed a review mark",
  "admin.account.code": "Asked for a password code",
  "admin.account.password": "Changed the password",
  "admin.account.avatar": "Changed the profile photo",
};

/** Reads and the upload ticket that precedes every upload are not changes. */
export const isRecorded = (action: string) => action in labels;

/** "projects/<id>/publish" says which list; the id itself means nothing to a reader. */
export function describeActivity(action: string, target: string): string {
  const label = labels[action] ?? action;
  const [area, second] = target.split("/");
  const detail = area === "settings" ? second : action.startsWith("admin.content.") ? area : "";
  return detail ? `${label}: ${detail.replace(/[-_]/g, " ")}` : label;
}

export type ActivityKind = "signin" | "failed" | "security" | "added" | "uploaded" | "removed" | "edited";

/** What sort of event this is, for its icon in the activity list. */
export function activityKind(action: string): ActivityKind {
  if (action === "admin.auth.login_failed") return "failed";
  if (action.startsWith("admin.auth.")) return "signin";
  if (action.startsWith("admin.account.")) return "security";
  if (/delete|unpublish/.test(action)) return "removed";
  if (/media\.(create|video)|images\.set|resumes\.create/.test(action)) return "uploaded";
  if (/\.create/.test(action)) return "added";
  return "edited";
}

/** The changed item's id, or the settings group, from a target such as "projects/<id>/publish". */
export function itemIdOf(target: string): string | null {
  return target.split("/")[1] ?? null;
}
