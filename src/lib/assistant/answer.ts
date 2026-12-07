import type { AssistantSource } from "@/lib/schemas/assistant";

/** The model marks an answer it could not give from the content with this, and cites sources as [S3]. */
export const UNKNOWN_MARK = "[UNKNOWN]";

/**
 * Turns the model's stream into what the visitor sees: citation and unknown marks are removed and collected, and
 * long dashes become commas (Addendum 02 section 6). A mark can arrive split across chunks, so an unfinished "[" or
 * a trailing space or dash is held back until the next chunk.
 */
export function createAnswerFilter(sources: ({ id: string } & AssistantSource)[]) {
  let held = "";
  let refused = false;
  const cited = new Set<string>();

  const clean = (text: string) =>
    text
      .replace(/\[UNKNOWN\]\s*/g, () => {
        refused = true;
        return "";
      })
      .replace(/[ \t]*\[(S\d+(?:\s*,\s*S\d+)*)\]/g, (_, ids: string) => {
        for (const id of ids.split(",")) cited.add(id.trim());
        return "";
      })
      .replace(/(\d)\s*[–—]\s*(\d)/g, "$1 to $2")
      .replace(/\s*[–—]\s*/g, ", ");

  return {
    push(chunk: string): string {
      held += chunk;
      const open = held.lastIndexOf("[");
      let end = open >= 0 && !held.slice(open).includes("]") && held.length - open < 40 ? open : held.length;
      end = held.slice(0, end).replace(/[\s–—]+$/, "").length;
      const out = clean(held.slice(0, end));
      held = held.slice(end);
      return out;
    },
    finish() {
      const text = clean(held).replace(/\s+$/, "");
      held = "";
      const used = sources.filter((source) => cited.has(source.id)).map(({ title, url }) => ({ title, url }));
      const unique = used.filter((source, i) => used.findIndex((other) => other.url === source.url) === i);
      return { text, refused, sources: unique };
    },
  };
}
