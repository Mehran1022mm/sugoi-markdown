"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";
import { useI18n } from "@/lib/i18n";

export type GuideMode = "markdown" | "shortcuts";

type GuideDialogProps = {
  open: boolean;
  mode: GuideMode;
  onModeChange: (mode: GuideMode) => void;
  onClose: () => void;
};

export default function GuideDialog({
  open,
  mode,
  onModeChange,
  onClose,
}: GuideDialogProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const groups =
    mode === "markdown" ? t.guide.markdownGroups : t.guide.shortcutGroups;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="guide-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="dialog-panel">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5 sm:px-6">
          <div>
            <p className="eyebrow">{t.guide.reference}</p>
            <h2
              id="guide-title"
              className="mt-1 font-display text-[1.15rem] font-semibold tracking-[-0.03em]"
            >
              {mode === "markdown" ? t.guide.markdownTitle : t.guide.shortcutsTitle}
            </h2>
          </div>

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              className="rail-tab"
              data-active={mode === "markdown"}
              onClick={() => onModeChange("markdown")}
            >
              {t.guide.markdownTab}
            </button>
            <button
              type="button"
              className="rail-tab"
              data-active={mode === "shortcuts"}
              onClick={() => onModeChange("shortcuts")}
            >
              {t.guide.shortcutsTab}
            </button>
            <button
              type="button"
              className="icon-btn ms-2"
              aria-label={t.guide.close}
              onClick={onClose}
            >
              <CloseIcon size={15} />
            </button>
          </div>
        </header>

        <div className="rail-scroll px-5 py-4 sm:px-6">
          {groups.map((group) => (
            <section key={group.title} className="mb-6 last:mb-1">
              <p className="eyebrow mb-1">{group.title}</p>
              <div>
                {group.rows.map(([sample, description]) => (
                  <div key={sample} className="guide-row">
                    <code className="guide-sample" dir="ltr">
                      {sample}
                    </code>
                    <p className="guide-desc">{description}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <p className="mt-4 border-t border-line pt-4 font-mono text-[9.5px] leading-relaxed tracking-[0.12em] text-muted uppercase">
            {t.guide.footer}
          </p>
        </div>
      </div>
    </dialog>
  );
}