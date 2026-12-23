import { parse } from "parse5";

export interface LinkMetadata {
  title?: string;
  description?: string;
  favicon?: string;
}

/** Extract text only: remote HTML is never rendered into the page. */
export function parseLinkMetadata(html: string): LinkMetadata {
  const document = parse(html);
  let title: string | undefined;
  let description: string | undefined;
  let pageTitle: string | undefined;
  let pageDescription: string | undefined;
  let favicon: string | undefined;

  function visit(
    node: (typeof document)["childNodes"][number] | typeof document,
  ) {
    if ("tagName" in node && node.tagName === "meta") {
      const attrs = Object.fromEntries(
        node.attrs.map(({ name, value }) => [name.toLowerCase(), value]),
      );
      const key = (attrs.property || attrs.name || "").toLowerCase();
      const content = attrs.content?.replace(/\s+/g, " ").trim();
      if (key === "og:title" && content) title ??= content;
      if (key === "og:description" && content) description ??= content;
      if (key === "description" && content) pageDescription ??= content;
    }
    if ("tagName" in node && node.tagName === "link") {
      const attrs = Object.fromEntries(
        node.attrs.map(({ name, value }) => [name.toLowerCase(), value]),
      );
      if (attrs.rel?.toLowerCase().split(/\s+/).includes("icon") && attrs.href)
        favicon ??= attrs.href;
    }
    if ("tagName" in node && node.tagName === "title") {
      pageTitle ??= node.childNodes
        .map((child) => ("value" in child ? child.value : ""))
        .join("")
        .replace(/\s+/g, " ")
        .trim();
    }
    if ("childNodes" in node) for (const child of node.childNodes) visit(child);
  }
  visit(document);
  return {
    title: title || pageTitle,
    description: description || pageDescription,
    ...(favicon ? { favicon } : {}),
  };
}
