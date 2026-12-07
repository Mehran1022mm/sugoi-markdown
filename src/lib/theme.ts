export type Theme = "light" | "dark";

const THEME_KEY = "sugoi-markdown:theme:v1";
const listeners = new Set<() => void>();

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getTheme(): Theme {
  if (typeof document === "undefined") {
    return "light";
  }

  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(next: Theme): void {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;

  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    listeners.forEach((listener) => listener());
    return;
  }

  listeners.forEach((listener) => listener());
}