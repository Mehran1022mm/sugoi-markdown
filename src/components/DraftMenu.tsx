"use client";

import { useState } from "react";
import FloatingPanel from "./FloatingPanel";
import { CheckIcon, CloseIcon, PlusIcon } from "./icons";
import { countWords, deriveTitle } from "@/lib/markdown-tools";
import { useI18n } from "@/lib/i18n";
import type { Draft } from "@/lib/documents";

type DraftMenuProps = {
  open: boolean;
  anchor: HTMLElement | null;
  onClose: () => void;
  drafts: Draft[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
};

function DraftRow({
  draft,
  index,
  active,
  onSelect,
  onDelete,
}: {
  draft: Draft;
  index: number;
  active: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t, number, timeAgo } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const title = draft.title?.trim() || deriveTitle(draft.markdown, t.common.untitled);
  const words = countWords(draft.markdown);

  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        className="draft-row"
        data-active={active}
        onClick={() => onSelect(draft.id)}
      >
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface-2 font-mono text-[8.5px] text-muted">
          {number(index + 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="draft-title block">{title}</span>
          <span className="draft-meta block">
            {number(words)} {words === 1 ? t.drafts.word : t.drafts.words} ·{" "}
            {timeAgo(draft.updatedAt)}
          </span>
        </span>
        {active ? (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
        ) : null}
      </button>

      <button
        type="button"
        className="draft-delete"
        data-confirm={confirming}
        aria-label={confirming ? t.drafts.confirm(title) : t.drafts.delete(title)}
        title={confirming ? t.drafts.confirmHint : t.drafts.delete(title)}
        onClick={() => {
          if (confirming) {
            onDelete(draft.id);
            return;
          }

          setConfirming(true);
          window.setTimeout(() => setConfirming(false), 2600);
        }}
      >
        {confirming ? <CheckIcon size={13} /> : <CloseIcon size={13} />}
      </button>
    </div>
  );
}

export default function DraftMenu({
  open,
  anchor,
  onClose,
  drafts,
  activeId,
  onSelect,
  onCreate,
  onDelete,
}: DraftMenuProps) {
  const { t, number } = useI18n();

  return (
    <FloatingPanel
      open={open}
      anchor={anchor}
      onClose={onClose}
      width={324}
      className="p-1.5"
      label={t.drafts.title}
    >
      <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 pt-0.5">
        <p className="menu-label" style={{ padding: 0 }}>
          {t.drafts.title} · {number(drafts.length)}
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ height: 24, paddingInline: 7, fontSize: 11 }}
          onClick={onCreate}
        >
          <PlusIcon size={12} />
          {t.drafts.new}
        </button>
      </div>

      <div className="max-h-[324px] overflow-y-auto pb-1 pe-0.5">
        {drafts.map((draft, index) => (
          <DraftRow
            key={draft.id}
            draft={draft}
            index={index}
            active={draft.id === activeId}
            onSelect={onSelect}
            onDelete={onDelete}
          />
        ))}
      </div>
    </FloatingPanel>
  );
}