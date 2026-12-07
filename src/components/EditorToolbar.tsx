"use client";

import { useState, useSyncExternalStore } from "react";
import FloatingPanel from "./FloatingPanel";
import {
  BoldIcon,
  CodeBlockIcon,
  CodeIcon,
  DividerIcon,
  EraserIcon,
  ImageIcon,
  IndentIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  MaximizeIcon,
  MinimizeIcon,
  OrderedListIcon,
  OutdentIcon,
  QuoteIcon,
  RedoIcon,
  SmileIcon,
  StrikeIcon,
  TableIcon,
  TaskIcon,
  UndoIcon,
} from "./icons";
import { useI18n } from "@/lib/i18n";
import { DEFAULT_SYMBOL_GROUP, SYMBOL_GROUPS, type SymbolGroupId } from "@/lib/symbols";
import {
  DEFAULT_TYPOGRAPHY,
  getTypography,
  resetTypography,
  setTypography,
  subscribeTypography,
  type EditorFont,
  type EditorLeading,
  type EditorMeasure,
  type EditorSize,
} from "@/lib/typography";

export type ToolbarCommand =
  | "undo"
  | "redo"
  | "h1"
  | "h2"
  | "h3"
  | "bold"
  | "italic"
  | "strike"
  | "quote"
  | "bullet"
  | "ordered"
  | "task"
  | "code"
  | "codeblock"
  | "link"
  | "image"
  | "indent"
  | "outdent"
  | "clear"
  | "divider";

type EditorToolbarProps = {
  onCommand: (command: ToolbarCommand) => void;
  onTable: (rows: number, columns: number) => void;
  onInsertText: (text: string) => void;
  onToggleFocus: () => void;
  focusMode: boolean;
};

type ToolButtonProps = {
  label: string;
  onClick: () => void;
  shortcut?: string;
  children: React.ReactNode;
};

const EMOJI = [
  "😀", "😄", "😅", "🙂", "😉", "😍",
  "🤔", "😴", "😎", "🥳", "😢", "😮",
  "👍", "👎", "👏", "🙌", "🙏", "💪",
  "👀", "🧠", "✨", "🔥", "💡", "✅",
  "❌", "⚠️", "🚀", "🎯", "📌", "📎",
  "📝", "📊", "📈", "🗂️", "🔍", "⚙️",
  "🧩", "💬", "❤️", "⭐", "🌱", "🍀",
  "☕", "🌙", "☀️", "🎉", "🧭", "🛠️",
];

const FONTS: EditorFont[] = ["sans", "serif", "mono"];
const SIZES: EditorSize[] = ["s", "m", "l", "xl"];
const LEADINGS: EditorLeading[] = ["compact", "normal", "relaxed"];
const MEASURES: EditorMeasure[] = ["narrow", "normal", "wide"];

function ToolButton({ label, onClick, shortcut, children }: ToolButtonProps) {
  const tip = shortcut ? `${label} ? ${shortcut}` : label;

  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={label}
      title={tip}
      data-tip={tip}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function EditorToolbar({
  onCommand,
  onTable,
  onInsertText,
  onToggleFocus,
  focusMode,
}: EditorToolbarProps) {
  const { t } = useI18n();
  const typography = useSyncExternalStore(
    subscribeTypography,
    getTypography,
    () => DEFAULT_TYPOGRAPHY,
  );

  const [tableOpen, setTableOpen] = useState(false);
  const [tableAnchor, setTableAnchor] = useState<HTMLButtonElement | null>(null);
  const [hover, setHover] = useState({ rows: 0, columns: 0 });
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState<HTMLButtonElement | null>(null);
  const [symbolOpen, setSymbolOpen] = useState(false);
  const [symbolAnchor, setSymbolAnchor] = useState<HTMLButtonElement | null>(null);
  const [symbolGroup, setSymbolGroup] = useState<SymbolGroupId>(DEFAULT_SYMBOL_GROUP);
  const [typeOpen, setTypeOpen] = useState(false);
  const [typeAnchor, setTypeAnchor] = useState<HTMLButtonElement | null>(null);

  const run = (command: ToolbarCommand) => () => onCommand(command);
  const activeTable = hover.rows > 0 && hover.columns > 0 ? hover : { rows: 3, columns: 3 };
  const activeGroup = SYMBOL_GROUPS.find((group) => group.id === symbolGroup) ?? SYMBOL_GROUPS[0];

  return (
    <div className="toolbar" role="toolbar" aria-label={t.toolbar.label}>
      <ToolButton label={t.toolbar.undo} onClick={run("undo")}>
        <UndoIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.redo} onClick={run("redo")}>
        <RedoIcon size={15} />
      </ToolButton>

      <span className="toolbar-sep" aria-hidden="true" />

      {([1, 2, 3] as const).map((level) => (
        <button
          key={level}
          type="button"
          className="icon-btn tool-label"
          aria-label={t.toolbar.heading(level)}
          title={`${t.toolbar.heading(level)} ? Ctrl Alt ${level}`}
          data-tip={`H${level} ? Ctrl Alt ${level}`}
          onClick={run(`h${level}` as ToolbarCommand)}
        >
          H{level}
        </button>
      ))}

      <span className="toolbar-sep" aria-hidden="true" />

      <ToolButton label={t.toolbar.bold} shortcut="Ctrl B" onClick={run("bold")}>
        <BoldIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.italic} shortcut="Ctrl I" onClick={run("italic")}>
        <ItalicIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.strike} shortcut="Ctrl Shift X" onClick={run("strike")}>
        <StrikeIcon size={15} />
      </ToolButton>

      <span className="toolbar-sep" aria-hidden="true" />

      <ToolButton label={t.toolbar.quote} onClick={run("quote")}>
        <QuoteIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.bullet} onClick={run("bullet")}>
        <ListIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.ordered} onClick={run("ordered")}>
        <OrderedListIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.task} onClick={run("task")}>
        <TaskIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.indent} onClick={run("indent")}>
        <IndentIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.outdent} onClick={run("outdent")}>
        <OutdentIcon size={15} />
      </ToolButton>

      <span className="toolbar-sep" aria-hidden="true" />

      <ToolButton label={t.toolbar.code} onClick={run("code")}>
        <CodeIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.codeblock} shortcut="Ctrl Alt C" onClick={run("codeblock")}>
        <CodeBlockIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.link} shortcut="Ctrl K" onClick={run("link")}>
        <LinkIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.image} onClick={run("image")}>
        <ImageIcon size={15} />
      </ToolButton>
      <ToolButton label={t.toolbar.clear} onClick={run("clear")}>
        <EraserIcon size={15} />
      </ToolButton>

      <span className="toolbar-sep" aria-hidden="true" />

      <button
        type="button"
        ref={setTableAnchor}
        className="icon-btn"
        aria-label={t.toolbar.table}
        aria-expanded={tableOpen}
        aria-haspopup="dialog"
        title={t.toolbar.table}
        data-tip={t.toolbar.table}
        data-active={tableOpen}
        onClick={() => setTableOpen((open) => !open)}
      >
        <TableIcon size={15} />
      </button>
      <ToolButton label={t.toolbar.divider} onClick={run("divider")}>
        <DividerIcon size={15} />
      </ToolButton>

      <FloatingPanel
        open={tableOpen}
        anchor={tableAnchor}
        onClose={() => setTableOpen(false)}
        width={208}
        className="table-picker"
        label={t.toolbar.tableAria}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="eyebrow" style={{ letterSpacing: "0.16em" }}>
            {t.toolbar.tableTitle}
          </span>
          <span className="font-mono text-[10px] text-ink-soft">
            {activeTable.columns} × {activeTable.rows}
          </span>
        </div>
        <div
          className="table-picker-grid"
          onMouseLeave={() => setHover({ rows: 0, columns: 0 })}
        >
          {Array.from({ length: 6 }).map((_, rowIndex) =>
            Array.from({ length: 6 }).map((__, columnIndex) => {
              const rows = rowIndex + 1;
              const columns = columnIndex + 1;
              const on = rows <= activeTable.rows && columns <= activeTable.columns;
              return (
                <button
                  key={`${rows}-${columns}`}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="table-picker-cell"
                  data-on={on}
                  onMouseEnter={() => setHover({ rows, columns })}
                  onClick={() => {
                    onTable(rows, columns);
                    setTableOpen(false);
                    setHover({ rows: 0, columns: 0 });
                  }}
                />
              );
            }),
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          {[2, 3, 4].map((size) => (
            <button
              key={size}
              type="button"
              className="chip"
              style={{ height: 24, paddingInline: 8, cursor: "pointer" }}
              onClick={() => {
                onTable(size, size);
                setTableOpen(false);
              }}
            >
              {size} × {size}
            </button>
          ))}
        </div>
      </FloatingPanel>

      <button
        type="button"
        ref={setSymbolAnchor}
        className="icon-btn tool-label"
        aria-label={t.toolbar.symbols}
        aria-expanded={symbolOpen}
        aria-haspopup="dialog"
        title={t.toolbar.symbols}
        data-tip={t.toolbar.symbols}
        data-active={symbolOpen}
        onClick={() => setSymbolOpen((open) => !open)}
      >
        Σ
      </button>

      <button
        type="button"
        ref={setEmojiAnchor}
        className="icon-btn"
        aria-label={t.toolbar.emoji}
        aria-expanded={emojiOpen}
        aria-haspopup="dialog"
        title={t.toolbar.emoji}
        data-tip={t.toolbar.emoji}
        data-active={emojiOpen}
        onClick={() => setEmojiOpen((open) => !open)}
      >
        <SmileIcon size={15} />
      </button>

      <FloatingPanel
        open={symbolOpen}
        anchor={symbolAnchor}
        onClose={() => setSymbolOpen(false)}
        width={330}
        className="symbol-panel"
        label={t.symbols.title}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="eyebrow" style={{ letterSpacing: "0.16em" }}>
            {t.symbols.title}
          </span>
          <span className="font-mono text-[8.5px] text-muted">{t.symbols.hint}</span>
        </div>

        <div className="symbol-tabs">
          {SYMBOL_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              className="symbol-tab"
              data-active={group.id === symbolGroup}
              onClick={() => setSymbolGroup(group.id)}
            >
              {t.symbols[group.id]}
            </button>
          ))}
        </div>

        <div className="symbol-grid">
          {activeGroup.symbols.map((symbol, index) => (
            <button
              key={`${symbol}-${index}`}
              type="button"
              className="symbol-cell"
              aria-label={symbol}
              onClick={() => onInsertText(symbol)}
            >
              {symbol}
            </button>
          ))}
        </div>
      </FloatingPanel>

      <FloatingPanel
        open={emojiOpen}
        anchor={emojiAnchor}
        onClose={() => setEmojiOpen(false)}
        width={286}
        className="emoji-picker"
        label={t.emoji.title}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="eyebrow" style={{ letterSpacing: "0.16em" }}>
            {t.emoji.title}
          </span>
          <span className="font-mono text-[9px] text-muted">{t.emoji.hint}</span>
        </div>
        <div className="emoji-grid">
          {EMOJI.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="emoji-cell"
              aria-label={emoji}
              onClick={() => {
                onInsertText(emoji);
                setEmojiOpen(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      </FloatingPanel>

      <span className="toolbar-sep" aria-hidden="true" />

      <button
        type="button"
        ref={setTypeAnchor}
        className="icon-btn tool-label"
        aria-label={t.toolbar.typography}
        aria-expanded={typeOpen}
        aria-haspopup="dialog"
        title={t.toolbar.typography}
        data-tip={t.toolbar.typography}
        data-active={typeOpen}
        onClick={() => setTypeOpen((open) => !open)}
      >
        Aa
      </button>

      <FloatingPanel
        open={typeOpen}
        anchor={typeAnchor}
        onClose={() => setTypeOpen(false)}
        width={300}
        className="type-panel"
        label={t.typography.title}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow" style={{ letterSpacing: "0.16em" }}>
            {t.typography.title}
          </span>
          <button
            type="button"
            className="type-reset"
            onClick={() => resetTypography()}
          >
            {t.typography.reset}
          </button>
        </div>

        <div className="type-row">
          <span className="type-label">{t.typography.font}</span>
          <div className="segmented">
            {FONTS.map((font) => (
              <button
                key={font}
                type="button"
                className="segment"
                data-active={typography.font === font}
                onClick={() => setTypography({ font })}
              >
                {t.typography[font]}
              </button>
            ))}
          </div>
        </div>

        <div className="type-row">
          <span className="type-label">{t.typography.size}</span>
          <div className="segmented">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                className="segment"
                data-active={typography.size === size}
                onClick={() => setTypography({ size })}
              >
                {size.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="type-row">
          <span className="type-label">{t.typography.leading}</span>
          <div className="segmented">
            {LEADINGS.map((leading) => (
              <button
                key={leading}
                type="button"
                className="segment"
                data-active={typography.leading === leading}
                onClick={() => setTypography({ leading })}
              >
                {t.typography[leading]}
              </button>
            ))}
          </div>
        </div>

        <div className="type-row">
          <span className="type-label">{t.typography.measure}</span>
          <div className="segmented">
            {MEASURES.map((measure) => (
              <button
                key={measure}
                type="button"
                className="segment"
                data-active={typography.measure === measure}
                onClick={() => setTypography({ measure })}
              >
                {t.typography[measure]}
              </button>
            ))}
          </div>
        </div>
      </FloatingPanel>

      <ToolButton
        label={focusMode ? t.toolbar.exitFocus : t.toolbar.focus}
        shortcut="Ctrl Shift F"
        onClick={onToggleFocus}
      >
        {focusMode ? <MinimizeIcon size={15} /> : <MaximizeIcon size={15} />}
      </ToolButton>
    </div>
  );
}