export type Draft = {
  id: string;
  title: string | null;
  markdown: string;
  updatedAt: number;
};

export type DocsState = {
  version: 2;
  activeId: string;
  drafts: Draft[];
};

export type StorageIssue = "unavailable" | "malformed";

export type LoadResult = {
  state: DocsState | null;
  issue: StorageIssue | null;
};

export type SaveResult = { ok: true } | { ok: false; issue: "unavailable" };

const DOCS_KEY = "sugoi-markdown:docs:v2";
const LEGACY_DRAFT_KEY = "sugoi-markdown:draft:v1";

function makeId(): string {
  return `d${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDraft(markdown = ""): Draft {
  return {
    id: makeId(),
    title: null,
    markdown,
    updatedAt: Date.now(),
  };
}

export function createDocsState(markdown: string): DocsState {
  const draft = createDraft(markdown);

  return { version: 2, activeId: draft.id, drafts: [draft] };
}

function isDraft(value: unknown): value is Draft {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.markdown === "string" &&
    typeof candidate.updatedAt === "number" &&
    (candidate.title === null || typeof candidate.title === "string")
  );
}

function isDocsState(value: unknown): value is DocsState {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    candidate.version === 2 &&
    typeof candidate.activeId === "string" &&
    Array.isArray(candidate.drafts) &&
    candidate.drafts.length > 0 &&
    candidate.drafts.every(isDraft)
  );
}

function readLegacyDraft(): { markdown: string | null; malformed: boolean } {
  if (typeof window === "undefined") {
    return { markdown: null, malformed: false };
  }

  let raw: string | null;

  try {
    raw = window.localStorage.getItem(LEGACY_DRAFT_KEY);
  } catch {
    return { markdown: null, malformed: false };
  }

  if (raw === null) {
    return { markdown: null, malformed: false };
  }

  try {
    const parsed = JSON.parse(raw) as { version?: unknown; markdown?: unknown };

    if (parsed.version === 1 && typeof parsed.markdown === "string") {
      return { markdown: parsed.markdown, malformed: false };
    }
  } catch {
    return { markdown: null, malformed: true };
  }

  return { markdown: null, malformed: true };
}

export function loadDocuments(): LoadResult {
  if (typeof window === "undefined") {
    return { state: null, issue: null };
  }

  let raw: string | null;

  try {
    raw = window.localStorage.getItem(DOCS_KEY);
  } catch {
    return { state: null, issue: "unavailable" };
  }

  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);

      if (isDocsState(parsed)) {
        return { state: parsed, issue: null };
      }
    } catch {
      return { state: null, issue: "malformed" };
    }

    return { state: null, issue: "malformed" };
  }

  const legacy = readLegacyDraft();

  if (legacy.malformed) {
    return { state: null, issue: "malformed" };
  }

  if (legacy.markdown !== null) {
    return { state: createDocsState(legacy.markdown), issue: null };
  }

  return { state: null, issue: null };
}

export function saveDocuments(state: DocsState): SaveResult {
  if (typeof window === "undefined") {
    return { ok: false, issue: "unavailable" };
  }

  try {
    window.localStorage.setItem(DOCS_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return { ok: false, issue: "unavailable" };
  }
}

export function timeAgo(timestamp: number): string {
  const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000));

  if (seconds < 60) {
    return "just now";
  }

  const minutes = Math.round(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.round(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.round(hours / 24);

  return `${days}d ago`;
}