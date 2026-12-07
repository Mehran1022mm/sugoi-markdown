"use client";

import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";
import { MoonIcon, SunIcon } from "./icons";

export default function ThemeToggle() {
  const { t } = useI18n();
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "light" as const);

  return (
    <button
      type="button"
      className="icon-btn theme-toggle border border-line bg-surface"
      aria-label={t.common.theme}
      title={theme === "dark" ? t.common.themeLight : t.common.themeDark}
      aria-pressed={theme === "dark"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <SunIcon size={15} className="sun" />
      <MoonIcon size={15} className="moon" />
    </button>
  );
}