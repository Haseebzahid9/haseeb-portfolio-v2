import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { IMAGE_MAX_BYTES } from "@/lib/schemas/admin";
import { siteImageUrl } from "@/lib/media";
import type { Database } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { BadRequestError, UnsupportedMediaError, ValidationError } from "@/server/errors";
import { download, sniff } from "@/server/services/media";
import { assertWithinLimit, recordHit } from "@/server/services/rate-limit";
import { BUCKETS, getStorage } from "@/server/storage";

/**
 * The owner's own account: changing the password (current password, then a code sent to the admin email) and the
 * profile photo. Wrong passwords and codes are rate limited.
 */
const ATTEMPTS = { limit: 5, windowSeconds: 15 * 60 };
const CODES = { limit: 5, windowSeconds: 60 * 60 };

type Owner = { userId: string; email: string };

// Throwaway clients: checking a password or a code must never touch the cookies of the signed-in session.
function client(key: "anon" | "service") {
  const env = getEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, key === "anon" ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY : env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function checkPassword(db: Database, owner: Owner, password: string) {
  const key = `account:password:${owner.userId}`;
  await assertWithinLimit(db, key, ATTEMPTS);
  const auth = client("anon");
  const { data, error } = await auth.auth.signInWithPassword({ email: owner.email, password });
  if (error || data.user?.id !== owner.userId) {
    await recordHit(db, key, ATTEMPTS.windowSeconds);
    throw new ValidationError({ currentPassword: "That is not your current password." });
  }
}

/** Step 1: after the current password, email a one-time code to the admin address. */
export async function sendPasswordCode(db: Database, owner: Owner, currentPassword: string) {
  await checkPassword(db, owner, currentPassword);
  const key = `account:code:${owner.userId}`;
  await assertWithinLimit(db, key, CODES);
  await recordHit(db, key, CODES.windowSeconds);
  const { error } = await client("anon").auth.signInWithOtp({ email: owner.email, options: { shouldCreateUser: false } });
  if (error) throw new BadRequestError("The code could not be emailed. Wait a minute and try again.");
}

/** Step 2: both the current password and the emailed code must be right before the password changes. */
export async function changePassword(db: Database, owner: Owner, input: { currentPassword: string; code: string; newPassword: string }) {
  await checkPassword(db, owner, input.currentPassword);
  const key = `account:otp:${owner.userId}`;
  await assertWithinLimit(db, key, ATTEMPTS);
  const { data, error } = await client("anon").auth.verifyOtp({ email: owner.email, token: input.code, type: "email" });
  if (error || data.user?.id !== owner.userId) {
    await recordHit(db, key, ATTEMPTS.windowSeconds);
    throw new ValidationError({ code: "That code is wrong or has expired." });
  }
  const updated = await client("service").auth.admin.updateUserById(owner.userId, { password: input.newPassword });
  if (updated.error) throw new BadRequestError("The password could not be changed. Try a different one.");
}

const AVATAR = /^avatars\/[0-9a-f-]{36}$/;

/** The address of the owner's profile photo, or null when none has been uploaded. */
export async function readAvatarUrl(userId: string): Promise<string | null> {
  const { data } = await client("service").auth.admin.getUserById(userId);
  const base: unknown = data.user?.user_metadata?.avatar;
  // The user can edit their own metadata, so only the exact shape this service writes is trusted.
  return typeof base === "string" && AVATAR.test(base) ? siteImageUrl(base) : null;
}

export async function setAvatar(userId: string, stagingPath: string) {
  const raw = await download(BUCKETS.staging, stagingPath, IMAGE_MAX_BYTES);
  const type = sniff(raw);
  if (!type || type === "pdf") throw new UnsupportedMediaError("Use a JPEG, PNG, WebP or AVIF image.");
  // Square, upright and without the camera's hidden data.
  const picture = await sharp(raw).rotate().resize(256, 256, { fit: "cover", position: "attention" }).webp({ quality: 88 }).toBuffer();
  const base = `avatars/${randomUUID()}`;
  const stored = await getStorage().from("site").upload(`${base}.webp`, picture, { contentType: "image/webp" });
  if (stored.error) throw new BadRequestError("Could not store the photo. Try again.");
  const updated = await client("service").auth.admin.updateUserById(userId, { user_metadata: { avatar: base } });
  if (updated.error) throw new BadRequestError("Could not save the photo. Try again.");
  await getStorage().from(BUCKETS.staging).remove([stagingPath]);
  return { url: siteImageUrl(base) };
}

/** Back to the photo that came with the site. */
export async function removeAvatar(userId: string) {
  const updated = await client("service").auth.admin.updateUserById(userId, { user_metadata: { avatar: null } });
  if (updated.error) throw new BadRequestError("Could not remove the photo. Try again.");
  return { url: null };
}
