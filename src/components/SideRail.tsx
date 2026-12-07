"use client";

import type { DocStats, Heading } from "@/lib/markdown-tools";
import { useI18n } from "@/lib/i18n";
import {
  CodeBlockIcon,
  DividerIcon,
  SparkIcon,
  TaskIcon,
} from "./icons";
import type { ToolbarCommand } from "./EditorToolbar";

export type RailTab = "preview" | "outline" | "info";

type SideRailProps = {
  markdown: string;
  html: string;
  headings: Heading[];
  stats: DocStats;
  tab: RailTab;
  onTabChange: (tab: RailTab) => void;
  onJump: (line: number) => void;
  onTidy: () => void;
  onInsert: (command: ToolbarCommand) => void;
  className?: string;
};

const DIRECTIONS = ["auto", "ltr", "rtl"] as const;

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat-tile">
      <p className="stat-value">{value}</p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

export default function SideRail({
  markdown,
  html,
  headings,
  stats,
  tab,
  onTabChange,
  onJump,
  onTidy,
  onInsert,
  className = "",
}: SideRailProps) {
  const { t, number, direction, setDirection } = useI18n();
  const isEmpty = markdown.trim().length === 0;

  const tabs: Array<{ id: RailTab; label: string }> = [
    { id: "preview", label: t.rail.preview },
    { id: "outline", label: t.rail.outline },
    { id: "info", label: t.rail.info },
  ];

  return (
    <aside className={`rail ${className}`} aria-label={t.rail.panelLabel}>
      <div className="rail-tabs">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className="rail-tab"
            data-active={tab === item.id}
            aria-pressed={tab === item.id}
            onClick={() => onTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}

        <span className="ms-auto pe-1 font-mono text-[9px] tracking-[0.1em] text-muted">
          {stats.words > 0 ? `${number(stats.readMinutes)} ${t.rail.min}` : "—"}
        </span>
      </div>

      <div className="rail-scroll">
        {tab === "preview" ? (
          <div className="px-5 py-5">
            {html.length > 0 ? (
              <article
                className="preview-prose"
                data-dir={direction}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <p className="empty-note">
                {t.rail.emptyPreview}
                <br />
                {t.rail.emptyPreviewHint}
              </p>
            )}
          </div>
        ) : null}

        {tab === "outline" ? (
          <div className="py-2">
            {headings.length > 0 ? (
              <nav aria-label={t.rail.outline}>
                {headings.map((heading) => (
                  <button
                    key={`${heading.line}-${heading.text}`}
                    type="button"
                    className="outline-link"
                    data-level={heading.level}
                    style={{ paddingInlineStart: 12 + (heading.level - 1) * 12 }}
                    onClick={() => onJump(heading.line)}
                    title={t.rail.jumpTo(heading.line)}
                  >
                    <span>{heading.text || t.common.untitled}</span>
                    <span className="ms-auto font-mono text-[9px] text-muted">
                      {String(heading.line).padStart(2, "0")}
                    </span>
                  </button>
                ))}
              </nav>
            ) : (
              <div className="px-5 py-4">
                <p className="empty-note">
                  {t.rail.emptyOutline}
                  <br />
                  {t.rail.emptyOutlineHint}
                </p>
              </div>
            )}
          </div>
        ) : null}

        {tab === "info" ? (
          <div className="space-y-6 px-4 py-4">
            <div className="grid grid-cols-2 gap-1.5">
              <StatTile value={number(stats.words)} label={t.rail.words} />
              <StatTile value={number(stats.characters)} label={t.rail.characters} />
              <StatTile value={number(stats.sentences)} label={t.rail.sentences} />
              <StatTile value={`${number(stats.readMinutes)} ${t.rail.min}`} label={t.rail.readTime} />
              <StatTile value={number(stats.headings)} label={t.rail.headings} />
              <StatTile value={number(stats.links)} label={t.rail.links} />
              <StatTile value={number(stats.tables)} label={t.rail.tables} />
              <StatTile value={number(stats.codeBlocks)} label={t.rail.codeBlocks} />
            </div>

            <div>
              <p className="eyebrow mb-2">{t.rail.documentTools}</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  className="menu-item"
                  style={{ border: "1px solid var(--line)", padding: "8px 10px" }}
                  onClick={onTidy}
                  disabled={isEmpty}
                >
                  <SparkIcon size={14} />
                  {t.rail.tidy}
                </button>
                <button
                  type="button"
                  className="menu-item"
                  style={{ border: "1px solid var(--line)", padding: "8px 10px" }}
                  onClick={() => onInsert("task")}
                >
                  <TaskIcon size={14} />
                  {t.rail.checklist}
                </button>
                <button
                  type="button"
                  className="menu-item"
                  style={{ border: "1px solid var(--line)", padding: "8px 10px" }}
                  onClick={() => onInsert("codeblock")}
                >
                  <CodeBlockIcon size={14} />
                  {t.rail.codeBlock}
                </button>
                <button
                  type="button"
                  className="menu-item"
                  style={{ border: "1px solid var(--line)", padding: "8px 10px" }}
                  onClick={() => onInsert("divider")}
                >
                  <DividerIcon size={14} />
                  {t.rail.divider}
                </button>
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2">{t.common.direction}</p>
              <div className="segmented" role="group" aria-label={t.common.direction}>
                {DIRECTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="segment"
                    data-active={direction === option}
                    aria-pressed={direction === option}
                    onClick={() => setDirection(option)}
                  >
                    {option === "auto"
                      ? t.common.auto
                      : option === "ltr"
                        ? "LTR"
                        : "RTL"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2">{t.rail.shortcuts}</p>
              <ul className="space-y-1">
                {t.rail.shortcutsList.map(([keys, description]) => (
                  <li
                    key={keys}
                    className="flex items-center justify-between gap-3 border-b border-line/60 pb-1.5 text-[11.5px] text-ink-soft last:border-0"
                  >
                    <span>{description}</span>
                    <span className="font-mono text-[9.5px] text-muted">{keys}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="font-mono text-[9px] leading-relaxed tracking-[0.12em] text-muted uppercase">
              Markdown · {number(stats.paragraphs)} {t.rail.blocks} · v1.0
            </p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}