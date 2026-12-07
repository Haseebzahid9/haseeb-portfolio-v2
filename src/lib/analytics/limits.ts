/** Limits shared by the browser and the endpoint, kept apart from the schema so the browser skips the validator. */

/** A session ends after 30 minutes without activity. */
export const SESSION_IDLE_MS = 30 * 60 * 1000;
/** Most events one request may carry. */
export const MAX_EVENTS_PER_BATCH = 20;
