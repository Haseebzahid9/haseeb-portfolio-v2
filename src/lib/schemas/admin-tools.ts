import { z } from "zod";

export const reviewAreas = ["projects", "experience", "education", "skills", "certificates", "settings"] as const;
export type ReviewArea = (typeof reviewAreas)[number];

export const reviewSchema = z.object({
  area: z.enum(reviewAreas),
  /** A row id, or the settings group key. */
  id: z.string().min(1).max(60),
  needsReview: z.boolean(),
});

export const searchSchema = z.object({ q: z.string().trim().min(2).max(60) });

export type SearchHit = { kind: string; label: string; href: string };
