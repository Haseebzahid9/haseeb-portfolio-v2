import { randomUUID } from "node:crypto";
import { createAnswerFilter } from "@/lib/assistant/answer";
import { assistantRequestSchema } from "@/lib/schemas/assistant";
import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { AppError, RateLimitError } from "@/server/errors";
import { logEvent, ok, parseBody, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { clientIp, hashValue } from "@/server/http/ip";
import { logExchange, readAssistantSettings } from "@/server/services/assistant";
import { getContext } from "@/server/services/assistant-context";
import { gemini } from "@/server/services/assistant-provider";
import { assertWithinLimit, currentCount, recordHit } from "@/server/services/rate-limit";

const PER_TEN_MINUTES = { limit: 10, windowSeconds: 10 * 60 }; // FR-106
const PER_DAY = { limit: 50, windowSeconds: 24 * 60 * 60 };
const TIMEOUT_MS = 20_000; // FR-107

const unavailable = () =>
  new AppError(503, "UNAVAILABLE", "The guide is not available right now. Use the contact page instead.");
const failure = (error: unknown) =>
  error instanceof AppError
    ? error
    : error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
      ? new AppError(504, "TIMEOUT", "The guide took too long to answer. Try again.")
      : new AppError(502, "UPSTREAM_ERROR", "The guide could not answer just now. Try again.");

/**
 * POST /api/v1/assistant (FR-100 to FR-110, API 6.9). Streams server-sent events "token", "sources" and "done", or
 * returns one JSON answer when the caller asks for application/json. Switched off, no key, or over the global daily
 * cap: 503.
 */
export const POST = withRoute("assistant.ask", async (request) => {
  assertSameOrigin(request);
  const body = await parseBody(assistantRequestSchema, request);
  const env = getEnv();
  const db = getDb();
  const settings = await readAssistantSettings(db);
  if (!settings.enabled || !env.GEMINI_API_KEY) throw unavailable();

  const bucket = hashValue(clientIp(request), env.IP_HASH_SALT);
  await assertWithinLimit(db, `assistant:10m:${bucket}`, PER_TEN_MINUTES);
  await assertWithinLimit(db, `assistant:day:${bucket}`, PER_DAY);
  if ((await currentCount(db, "assistant:global", PER_DAY.windowSeconds)) >= settings.dailyCap) throw unavailable();
  // Counted before the provider is called, so failures and parallel requests cannot run up the bill.
  if ((await recordHit(db, "assistant:global", PER_DAY.windowSeconds)) > settings.dailyCap) throw unavailable();
  if ((await recordHit(db, `assistant:10m:${bucket}`, PER_TEN_MINUTES.windowSeconds)) > PER_TEN_MINUTES.limit) {
    throw new RateLimitError(PER_TEN_MINUTES.windowSeconds);
  }
  await recordHit(db, `assistant:day:${bucket}`, PER_DAY.windowSeconds);

  const context = await getContext(db);
  const generate = gemini(env.GEMINI_API_KEY, env.GEMINI_MODEL);
  const messageId = randomUUID();
  const started = Date.now();

  /** Runs one exchange, passing visible text to `emit`, and logs it whatever happens. */
  async function run(emit: (text: string) => void) {
    const filter = createAnswerFilter(context.sources);
    let answer = "";
    let usage = { input: null as number | null, output: null as number | null };
    const say = (text: string) => {
      if (!text) return;
      answer += text;
      emit(text);
    };
    let error: AppError | null = null;
    let result = { refused: false, sources: [] as { title: string; url: string }[] };
    try {
      const parts = generate({
        context: context.text,
        history: body.history,
        question: body.question,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      for await (const part of parts) {
        if ("usage" in part) usage = part.usage;
        else say(filter.push(part.text));
      }
      const end = filter.finish();
      say(end.text);
      result = end;
      if (!answer) error = failure(null);
    } catch (caught) {
      error = failure(caught);
      logEvent("error", { route: "assistant.ask", code: error.code });
    }
    await logExchange(db, {
      id: messageId,
      conversationId: body.conversationId,
      question: body.question,
      answer,
      refused: result.refused,
      errorCode: error?.code ?? null,
      latencyMs: Date.now() - started,
      inputTokens: usage.input,
      outputTokens: usage.output,
    }).catch(() => logEvent("error", { route: "assistant.ask", code: "LOG_FAILED" }));
    return { answer, error, ...result };
  }

  if (request.headers.get("accept")?.includes("application/json")) {
    const { answer, error, sources, refused } = await run(() => undefined);
    if (error) throw error;
    return ok({ answer, sources, refused, messageId });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          // The visitor closed the panel; the exchange is still finished and logged.
        }
      };
      const { error, sources, refused } = await run((text) => send("token", { text }));
      if (error) send("error", { code: error.code, message: error.message });
      else {
        send("sources", { items: sources });
        send("done", { messageId, refused });
      }
      try {
        controller.close();
      } catch {
        // Already closed by the browser.
      }
    },
  });
  return new Response(stream, {
    headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store" },
  });
});
