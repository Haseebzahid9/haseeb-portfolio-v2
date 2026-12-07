import { z } from "zod";

/** Events recorded by the first-party analytics (Addendum 02 section 7). */
export const analyticsEventNames = [
  "page_view",
  "page_leave",
  "section_view",
  "project_sheet_open",
  "project_sheet_close",
  "demo_play",
  "resume_view",
  "resume_download",
  "outbound_click",
  "contact_submit",
  "assistant_open",
  "assistant_question",
  "filter_use",
] as const;

export type AnalyticsEventName = (typeof analyticsEventNames)[number];

/** A session ends after 30 minutes without activity. */
export const SESSION_IDLE_MS = 30 * 60 * 1000;
/** Most events one request may carry. */
export const MAX_EVENTS_PER_BATCH = 20;

const path = z
  .string()
  .max(300)
  .regex(/^\/[^\s]*$/, "Must be a site path.");
const label = z.string().trim().min(1).max(120);

export const analyticsEventSchema = z.object({
  name: z.enum(analyticsEventNames),
  path,
  /** Project slug for sheet, demo and project page events. */
  project: z
    .string()
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  /** Section id for section_view. */
  section: label.optional(),
  /** Outbound host, filter name or other short value, never free text typed by the visitor. */
  target: label.optional(),
  /** Time on a page or in a sheet. Capped at one day. */
  durationMs: z.number().int().min(0).max(86_400_000).optional(),
  /** Deepest scroll position reached, 0 to 100. */
  scrollPct: z.number().int().min(0).max(100).optional(),
});

export type AnalyticsEventInput = z.infer<typeof analyticsEventSchema>;

/** Body of POST /api/v1/analytics/collect. Landing details are sent with the first event of a session. */
export const collectSchema = z.object({
  visitorId: z.uuid(),
  sessionId: z.uuid(),
  events: z.array(analyticsEventSchema).min(1).max(MAX_EVENTS_PER_BATCH),
  referrer: z.string().max(500).optional(),
  utm: z
    .object({
      source: label.optional(),
      medium: label.optional(),
      campaign: label.optional(),
    })
    .optional(),
  screen: z.number().int().min(0).max(10_000).optional(),
});

export type CollectInput = z.infer<typeof collectSchema>;
