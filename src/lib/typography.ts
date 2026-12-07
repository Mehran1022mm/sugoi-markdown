export type EditorFont = "sans" | "serif" | "mono";
export type EditorSize = "s" | "m" | "l" | "xl";
export type EditorLeading = "compact" | "normal" | "relaxed";
export type EditorMeasure = "narrow" | "normal" | "wide";

export type Typography = {
  font: EditorFont;
  size: EditorSize;
  leading: EditorLeading;
  measure: EditorMeasure;
};

export const DEFAULT_TYPOGRAPHY: Typography = {
  font: "sans",
  size: "m",
  leading: "normal",
  measure: "normal",
};

const STORAGE_KEY = "sugoi-markdown:typography:v1";
const listeners = new Set<() => void>();

let current: Typography = DEFAULT_TYPOGRAPHY;
let loaded = false;

const FONTS: EditorFont[] = ["sans", "serif", "mono"];
const SIZES: EditorSize[] = ["s", "m", "l", "xl"];
const LEADINGS: EditorLeading[] = ["compact", "normal", "relaxed"];
const MEASURES: EditorMeasure[] = ["narrow", "normal", "wide"];

function pick<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === "string" && (allowed as string[]).includes(value)
    ? (value as T)
    : fallback;
}

function sanitize(value: unknown): Typography {
  if (typeof value !== "object" || value === null) {
    return DEFAULT_TYPOGRAPHY;
  }

  const candidate = value as Record<string, unknown>;

  return {
    font: pick(candidate.font, FONTS, DEFAULT_TYPOGRAPHY.font),
    size: pick(candidate.size, SIZES, DEFAULT_TYPOGRAPHY.size),
    leading: pick(candidate.leading, LEADINGS, DEFAULT_TYPOGRAPHY.leading),
    measure: pick(candidate.measure, MEASURES, DEFAULT_TYPOGRAPHY.measure),
  };
}

export function getTypography(): Typography {
  if (loaded) {
    return current;
  }

  loaded = true;

  if (typeof window === "undefined") {
    return current;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw) {
      current = sanitize(JSON.parse(raw));
    }
  } catch {
    current = DEFAULT_TYPOGRAPHY;
  }

  return current;
}

export function subscribeTypography(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function persist(next: Typography): void {
  current = next;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    listeners.forEach((listener) => listener());
    return;
  }

  listeners.forEach((listener) => listener());
}

export function setTypography(patch: Partial<Typography>): void {
  persist({ ...getTypography(), ...patch });
}

export function resetTypography(): void {
  persist(DEFAULT_TYPOGRAPHY);
}