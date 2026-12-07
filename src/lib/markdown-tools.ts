export type Heading = {
  level: number;
  text: string;
  line: number;
};

export type DocStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  headings: number;
  links: number;
  tables: number;
  codeBlocks: number;
  readMinutes: number;
};

const WORD_PATTERN = /[\p{L}\p{N}\u200C]+(?:['’][\p{L}\p{N}\u200C]+)*/gu;
const FENCE_PATTERN = /^\s{0,3}(?:```|~~~)/;

function stripInlineMarks(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`+/g, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .trim();
}

export function countWords(text: string): number {
  return text.match(WORD_PATTERN)?.length ?? 0;
}

export function deriveTitle(markdown: string, fallback: string = "Untitled draft"): string {
  let inFence = false;

  for (const line of markdown.split("\n")) {
    if (FENCE_PATTERN.test(line)) {
      inFence = !inFence;
      continue;
    }

    if (inFence) {
      continue;
    }

    const heading = /^#{1,6}\s+(.+)$/.exec(line);

    if (heading) {
      const text = stripInlineMarks(heading[1]);

      if (text.length > 0) {
        return text;
      }
    }
  }

  return fallback;
}

export function extractHeadings(markdown: string): Heading[] {
  const headings: Heading[] = [];
  let inFence = false;

  markdown.split("\n").forEach((line, index) => {
    if (FENCE_PATTERN.test(line)) {
      inFence = !inFence;
      return;
    }

    if (inFence) {
      return;
    }

    const match = /^(#{1,6})\s+(.+)$/.exec(line);

    if (!match) {
      return;
    }

    headings.push({
      level: match[1].length,
      text: stripInlineMarks(match[2]),
      line: index + 1,
    });
  });

  return headings;
}

export function computeStats(markdown: string): DocStats {
  const headings = extractHeadings(markdown);
  const words = countWords(markdown);
  const characters = Array.from(markdown).length;
  const paragraphs = markdown
    .split(/\n{2,}/)
    .filter((block) => block.trim().length > 0 && !FENCE_PATTERN.test(block)).length;
  const sentences = markdown
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => /[\p{L}\p{N}]/u.test(sentence)).length;
  const links = (markdown.match(/\[[^\]]*\]\([^)]+\)/g) ?? []).filter(
    (match) => !match.startsWith("!"),
  ).length;
  const tables = (markdown.match(/^\s*\|.*\|\s*$/gm) ?? []).length
    ? (markdown.match(/^\s*\|[\s:|-]+\|\s*$/gm) ?? []).length
    : 0;
  const codeBlocks = Math.floor((markdown.match(/^\s{0,3}(?:```|~~~)/gm) ?? []).length / 2);

  return {
    words,
    characters,
    charactersNoSpaces: Array.from(markdown.replace(/\s/g, "")).length,
    sentences,
    paragraphs,
    headings: headings.length,
    links,
    tables,
    codeBlocks,
    readMinutes: Math.max(1, Math.ceil(words / 220)),
  };
}

type TableOptions = {
  rows: number;
  columns: number;
};

export function buildTable({ rows, columns }: TableOptions): string {
  const header = Array.from({ length: columns }, (_, index) => `Column ${index + 1}`);
  const divider = Array.from({ length: columns }, () => "---");
  const body = Array.from({ length: Math.max(0, rows - 1) }, () =>
    Array.from({ length: columns }, () => " "),
  );

  return [
    `| ${header.join(" | ")} |`,
    `| ${divider.join(" | ")} |`,
    ...body.map((cells) => `| ${cells.join(" | ")} |`),
  ].join("\n");
}

export function tidyMarkdown(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const output: string[] = [];
  let inFence = false;

  for (const line of lines) {
    if (FENCE_PATTERN.test(line)) {
      inFence = !inFence;
      output.push(line);
      continue;
    }

    output.push(inFence ? line : line.replace(/[ \t]+$/g, ""));
  }

  return output
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+/, "")
    .replace(/\s+$/, "\n");
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "sugoi-draft"
  );
}

export function formatCount(value: number, locale: string = "en-US"): string {
  return new Intl.NumberFormat(locale).format(value);
}