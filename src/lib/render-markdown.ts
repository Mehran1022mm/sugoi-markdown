import { marked } from "marked";

marked.setOptions({
  gfm: true,
  breaks: false,
});

const BLOCKED_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "frame",
  "object",
  "embed",
  "link",
  "meta",
  "base",
  "form",
  "button",
  "textarea",
  "select",
  "video",
  "audio",
  "canvas",
]);

function isDangerousUrl(value: string): boolean {
  return /^(?:javascript|vbscript|data):/i.test(value.trim());
}

function scrub(root: ParentNode): void {
  root.querySelectorAll("*").forEach((element) => {
    const tag = element.tagName.toLowerCase();

    if (BLOCKED_TAGS.has(tag)) {
      element.remove();
      return;
    }

    if (tag === "input" && (element as HTMLInputElement).type !== "checkbox") {
      element.remove();
      return;
    }

    Array.from(element.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase();

      if (name.startsWith("on") || name === "style") {
        element.removeAttribute(attribute.name);
      } else if (
        (name === "href" || name === "src" || name === "xlink:href") &&
        isDangerousUrl(attribute.value)
      ) {
        element.removeAttribute(attribute.name);
      }
    });

    if (tag === "a") {
      element.setAttribute("target", "_blank");
      element.setAttribute("rel", "noreferrer noopener");
    }
  });
}

export function renderMarkdown(markdown: string): string {
  const source = markdown.trim();

  if (source.length === 0) {
    return "";
  }

  const raw = marked.parse(source, { async: false });

  if (typeof window === "undefined") {
    return "";
  }

  const document_ = new DOMParser().parseFromString(raw, "text/html");
  scrub(document_.body);

  return document_.body.innerHTML;
}

export function renderMarkdownForExport(markdown: string): string {
  const source = markdown.trim();

  if (source.length === 0) {
    return "";
  }

  const raw = marked.parse(source, { async: false });

  if (typeof window === "undefined") {
    return raw;
  }

  const document_ = new DOMParser().parseFromString(raw, "text/html");
  scrub(document_.body);

  return document_.body.innerHTML;
}