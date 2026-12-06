import "server-only";
import type { Element, ElementContent, Root as HastRoot } from "hast";
import type { FootnoteDefinition, Nodes, Root, RootContent } from "mdast";
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { bundledLanguages, bundledLanguagesAlias, codeToHtml, createCssVariablesTheme } from "shiki";
import { unified } from "unified";

/**
 * The owner's Markdown, turned into safe blocks (FR-020 to FR-022, SEC-09). Raw HTML never survives: it is
 * dropped from the syntax tree, the tree is not allowed to carry it, and the output is sanitised against an
 * allow-list. Images can only come from uploaded media, referenced as `media:{id}`, and are returned as
 * separate blocks so React components draw them.
 */
export type ContentBlock =
  { type: "html"; html: string } | { type: "code"; html: string; code: string } | { type: "media"; id: string };

const MEDIA_PREFIX = "media:";

type Parent = { children: Nodes[] };
const isParent = (node: unknown): node is Parent => Array.isArray((node as Parent).children);

/** Rewrites every node bottom-up. Returning an array replaces the node with those nodes. */
function rewrite(node: Nodes, visit: (node: Nodes) => Nodes | Nodes[]): Nodes[] {
  if (isParent(node)) (node as Parent).children = node.children.flatMap((child) => rewrite(child, visit));
  const result = visit(node);
  return Array.isArray(result) ? result : [result];
}

/** Removes raw HTML, checkboxes and images that are not uploaded media (their alt text stays). */
function clean(node: Nodes): Nodes | Nodes[] {
  if (node.type === "html") return [];
  if (node.type === "listItem") node.checked = null;
  // Body headings sit under the section's h2.
  if (node.type === "heading") node.depth = Math.min(6, Math.max(3, node.depth + 1)) as 3 | 4 | 5 | 6;
  if (node.type === "imageReference") return node.alt ? { type: "text", value: node.alt } : [];
  if (node.type === "image" && !node.url.startsWith(MEDIA_PREFIX)) {
    return node.alt ? { type: "text", value: node.alt } : [];
  }
  return node;
}

/** An element Markdown has no node for, expressed through remark-rehype's data fields. */
function element(tag: string, className: string, children: unknown[]): RootContent {
  return { type: "paragraph", data: { hName: tag, hProperties: { className: [className] } }, children } as RootContent;
}

/**
 * Footnotes become sidenotes (FR-021): the note follows the block that refers to it, and CSS moves it into
 * the right margin on wide screens.
 */
function placeSidenotes(tree: Root): void {
  const definitions = new Map<string, FootnoteDefinition>();
  tree.children = tree.children.flatMap((node) => {
    if (node.type !== "footnoteDefinition") return [node];
    definitions.set(node.identifier, node);
    return [];
  });

  let number = 0;
  tree.children = tree.children.map((block) => {
    const notes: RootContent[] = [];
    const [rewritten] = rewrite(block, (node) => {
      if (node.type !== "footnoteReference") return node;
      const definition = definitions.get(node.identifier);
      if (!definition) return [];
      number += 1;
      const label = element("span", "sidenote-number", [{ type: "text", value: `${number}. ` }]);
      // A note is a short aside: its paragraphs are joined into one run of inline content.
      const body = definition.children.flatMap((child) => ("children" in child ? (child.children as Nodes[]) : []));
      const inline = body.filter((child) => child.type !== "footnoteReference" && child.type !== "image");
      notes.push(element("span", "sidenote", [label, ...inline]));
      return element("sup", "sidenote-ref", [{ type: "text", value: String(number) }]) as Nodes;
    }) as RootContent[];
    return notes.length ? element("div", "has-sidenote", [rewritten, element("div", "sidenotes", notes)]) : rewritten;
  });
}

const schema: SanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    "p",
    "a",
    "em",
    "strong",
    "del",
    "code",
    "ul",
    "ol",
    "li",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "hr",
    "br",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "sup",
    "span",
    "div",
  ],
  attributes: {
    a: ["href", "title"],
    th: ["align"],
    td: ["align"],
    ol: ["start"],
    div: [["className", "has-sidenote", "sidenotes"]],
    sup: [["className", "sidenote-ref"]],
    span: [["className", "sidenote", "sidenote-number"]],
  },
  protocols: { href: ["http", "https", "mailto"] },
  strip: ["script", "style"],
};

/** Runs after sanitising: external links get their rel (SEC-09) and wide tables get their own scroll box. */
function decorate() {
  const walk = (node: HastRoot | Element) => {
    node.children = node.children.map((child) => {
      if (child.type !== "element") return child;
      walk(child);
      if (child.tagName === "a" && /^https?:\/\//i.test(String(child.properties.href ?? ""))) {
        child.properties.rel = ["noopener", "noreferrer"];
      }
      if (child.tagName !== "table") return child;
      return {
        type: "element",
        tagName: "div",
        // Focusable so a keyboard can scroll it.
        properties: { className: ["table-scroll"], tabIndex: 0, role: "region", ariaLabel: "Table" },
        children: [child as ElementContent],
      } satisfies Element;
    }) as typeof node.children;
  };
  return (tree: HastRoot) => walk(tree);
}

const renderer = unified().use(remarkRehype).use(rehypeSanitize, schema).use(decorate).use(rehypeStringify).freeze();

async function toHtml(children: RootContent[]): Promise<string> {
  const processor = renderer();
  const hast = await processor.run({ type: "root", children } as Root);
  return processor.stringify(hast as HastRoot);
}

// Colours come from CSS variables in tokens.css, so no colour values live here (UI_UX 7.12).
const theme = createCssVariablesTheme({ name: "tokens", variablePrefix: "--shiki-" });

async function highlight(code: string, language: string | null | undefined): Promise<string> {
  const known = language && (language in bundledLanguages || language in bundledLanguagesAlias);
  return codeToHtml(code, { lang: known ? language : "text", theme });
}

const mediaIdOf = (node: RootContent): string | null => {
  if (node.type !== "paragraph" || node.children.length !== 1) return null;
  const [only] = node.children;
  return only.type === "image" && only.url.startsWith(MEDIA_PREFIX) ? only.url.slice(MEDIA_PREFIX.length) : null;
};

export async function renderMarkdown(source: string): Promise<ContentBlock[]> {
  const parsed = unified().use(remarkParse).use(remarkGfm).parse(source) as Root;
  const [tree] = rewrite(parsed, clean) as [Root];
  placeSidenotes(tree);
  // A media reference only works on its own line. Anywhere else it leaves its alt text behind.
  tree.children = tree.children.map((node) =>
    mediaIdOf(node)
      ? node
      : (rewrite(node, (child) =>
          child.type === "image" ? (child.alt ? { type: "text", value: child.alt } : []) : child,
        )[0] as RootContent),
  );

  const blocks: ContentBlock[] = [];
  let prose: RootContent[] = [];
  const flush = async () => {
    if (!prose.length) return;
    const html = await toHtml(prose);
    prose = [];
    if (html.trim()) blocks.push({ type: "html", html });
  };
  for (const node of tree.children) {
    const media = mediaIdOf(node);
    if (media) {
      await flush();
      blocks.push({ type: "media", id: media });
    } else if (node.type === "code") {
      await flush();
      blocks.push({ type: "code", html: await highlight(node.value, node.lang), code: node.value });
    } else prose.push(node);
  }
  await flush();
  return blocks;
}
