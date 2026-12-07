"use client";

import { useState } from "react";
import FloatingPanel from "./FloatingPanel";
import { CheckIcon, GlobeIcon } from "./icons";
import { setLocale, useI18n, type Locale } from "@/lib/i18n";

const OPTIONS: Array<{ id: Locale; code: string }> = [
  { id: "en", code: "EN" },
  { id: "fa", code: "FA" },
];

export default function LanguageMenu() {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  return (
    <>
      <button
        type="button"
        ref={setAnchor}
        className="btn btn-ghost"
        style={{ height: 32, paddingInline: 8, gap: 5 }}
        aria-label={t.common.language}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={t.common.language}
        onClick={() => setOpen((value) => !value)}
      >
        <GlobeIcon size={14} />
        <span className="font-mono text-[9.5px] font-medium tracking-[0.06em]">
          {locale === "fa" ? "FA" : "EN"}
        </span>
      </button>

      <FloatingPanel
        open={open}
        anchor={anchor}
        onClose={() => setOpen(false)}
        width={196}
        align="end"
        className="menu"
        label={t.common.language}
      >
        <p className="menu-label">{t.common.language}</p>
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="menu-item"
            onClick={() => {
              setLocale(option.id);
              setOpen(false);
            }}
          >
            <span className="w-5 font-mono text-[9px] tracking-[0.08em] text-muted">
              {option.code}
            </span>
            <span>{option.id === "fa" ? t.common.persian : t.common.english}</span>
            {locale === option.id ? (
              <CheckIcon size={14} className="ms-auto" />
            ) : null}
          </button>
        ))}
      </FloatingPanel>
    </>
  );
}