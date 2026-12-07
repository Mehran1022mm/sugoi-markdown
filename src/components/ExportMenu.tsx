"use client";

import { useState } from "react";
import FloatingPanel from "./FloatingPanel";
import {
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  FileCodeIcon,
  FileTextIcon,
  PrinterIcon,
} from "./icons";
import { useI18n } from "@/lib/i18n";

export type ExportKind =
  | "markdown"
  | "html"
  | "pdf"
  | "copy-markdown"
  | "copy-rich";

type ExportMenuProps = {
  onSelect: (kind: ExportKind) => void;
};

export default function ExportMenu({ onSelect }: ExportMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  const choose = (kind: ExportKind) => {
    setOpen(false);
    onSelect(kind);
  };

  return (
    <>
      <button
        type="button"
        ref={setAnchor}
        className="btn btn-primary"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <DownloadIcon size={14} />
        <span className="hidden sm:inline">{t.export.button}</span>
        <ChevronDownIcon size={13} className="opacity-70" />
      </button>

      <FloatingPanel
        open={open}
        anchor={anchor}
        onClose={() => setOpen(false)}
        width={252}
        align="end"
        className="menu"
        label={t.export.menuLabel}
      >
        <p className="menu-label">{t.export.download}</p>
        <button
          type="button"
          className="menu-item"
          onClick={() => choose("markdown")}
        >
          <FileTextIcon size={15} />
          {t.export.markdown}
          <span className="menu-key">.md</span>
        </button>
        <button
          type="button"
          className="menu-item"
          onClick={() => choose("html")}
        >
          <FileCodeIcon size={15} />
          {t.export.webPage}
          <span className="menu-key">.html</span>
        </button>
        <button
          type="button"
          className="menu-item"
          onClick={() => choose("pdf")}
        >
          <PrinterIcon size={15} />
          {t.export.pdf}
          <span className="menu-key">{t.export.print}</span>
        </button>

        <div className="menu-sep" />

        <p className="menu-label">{t.export.clipboard}</p>
        <button
          type="button"
          className="menu-item"
          onClick={() => choose("copy-markdown")}
        >
          <CopyIcon size={15} />
          {t.export.copyMarkdown}
        </button>
        <button
          type="button"
          className="menu-item"
          onClick={() => choose("copy-rich")}
        >
          <CopyIcon size={15} />
          {t.export.copyRich}
        </button>
      </FloatingPanel>
    </>
  );
}