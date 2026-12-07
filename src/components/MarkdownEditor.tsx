"use client";

import { useEffect, useRef } from "react";
import {
  copyLineDown,
  defaultKeymap,
  deleteLine,
  history,
  historyKeymap,
  indentLess,
  indentMore,
  moveLineDown,
  moveLineUp,
  redo,
  undo,
} from "@codemirror/commands";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { markdown } from "@codemirror/lang-markdown";
import { Compartment, EditorState } from "@codemirror/state";
import {
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  keymap,
  placeholder,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { buildTable } from "@/lib/markdown-tools";

export type EditorApi = {
  bold: () => void;
  italic: () => void;
  strike: () => void;
  heading: (level: number) => void;
  quote: () => void;
  bulletList: () => void;
  orderedList: () => void;
  taskList: () => void;
  inlineCode: () => void;
  codeBlock: () => void;
  link: () => void;
  image: () => void;
  indent: () => void;
  outdent: () => void;
  clearFormatting: () => void;
  table: (rows: number, columns: number) => void;
  divider: () => void;
  undo: () => void;
  redo: () => void;
  insertText: (text: string) => void;
  replaceAll: (text: string) => void;
  jumpToLine: (line: number) => void;
  focus: () => void;
  remeasure: () => void;
};

export type DocDirection = "auto" | "ltr" | "rtl";

type MarkdownEditorProps = {
  initialMarkdown: string;
  onChange: (markdown: string) => void;
  onReady: (api: EditorApi) => void;
  placeholderText: string;
  ariaLabel: string;
  direction: DocDirection;
};

const markdownHighlightStyle = HighlightStyle.define([
  {
    tag: tags.heading1,
    fontFamily: "var(--type-display)",
    fontSize: "1.92em",
    fontWeight: "600",
    letterSpacing: "-0.045em",
    lineHeight: "1.12",
  },
  {
    tag: tags.heading2,
    fontFamily: "var(--type-display)",
    fontSize: "1.44em",
    fontWeight: "600",
    letterSpacing: "-0.032em",
    lineHeight: "1.2",
  },
  {
    tag: tags.heading3,
    fontFamily: "var(--type-display)",
    fontSize: "1.18em",
    fontWeight: "600",
    letterSpacing: "-0.02em",
    lineHeight: "1.3",
  },
  {
    tag: tags.heading4,
    fontFamily: "var(--type-sans)",
    fontSize: "1.02em",
    fontWeight: "650",
    letterSpacing: "-0.012em",
  },
  {
    tag: [tags.heading5, tags.heading6],
    fontFamily: "var(--type-mono)",
    fontSize: "0.78em",
    fontWeight: "500",
    letterSpacing: "0.13em",
    textTransform: "uppercase",
    color: "var(--ink-soft)",
  },
  {
    tag: tags.strong,
    fontWeight: "680",
    color: "var(--ink)",
  },
  {
    tag: tags.emphasis,
    fontStyle: "italic",
    color: "var(--ink-soft)",
  },
  {
    tag: tags.strikethrough,
    textDecoration: "line-through",
    color: "var(--muted)",
  },
  {
    tag: tags.link,
    color: "var(--syn-link)",
    textDecoration: "underline",
    textUnderlineOffset: "0.18em",
    textDecorationThickness: "1px",
  },
  {
    tag: tags.url,
    color: "var(--syn-comment)",
  },
  {
    tag: tags.monospace,
    fontFamily: "var(--type-mono)",
    fontSize: "0.8em",
    backgroundColor: "var(--syn-code-bg)",
    borderRadius: "4px",
    padding: "0.1em 0.28em",
    color: "var(--syn-code-fg)",
  },
  {
    tag: tags.quote,
    color: "var(--syn-quote)",
    fontStyle: "italic",
  },
  {
    tag: [tags.processingInstruction, tags.meta, tags.punctuation],
    color: "var(--syn-punct)",
    fontWeight: "400",
  },
  {
    tag: tags.contentSeparator,
    color: "var(--accent)",
  },
  {
    tag: [tags.keyword, tags.operatorKeyword],
    color: "var(--syn-key)",
  },
  {
    tag: [tags.string, tags.special(tags.string)],
    color: "var(--syn-string)",
  },
  {
    tag: [tags.number, tags.bool, tags.atom],
    color: "var(--syn-number)",
  },
  {
    tag: tags.comment,
    color: "var(--syn-comment)",
    fontStyle: "italic",
  },
  {
    tag: [tags.propertyName, tags.attributeName],
    color: "var(--syn-link)",
  },
]);

const editorTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    fontSize: "100%",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-scroller": {
    fontFamily: "var(--type-sans)",
  },
  ".cm-content": {
    caretColor: "var(--accent)",
  },
});

type LineKind = "heading" | "bullet" | "ordered" | "task" | "quote";

const PREFIX_PATTERN =
  /^(?:\s{0,3}#{1,6}\s+|\s{0,3}>\s?|\s*[-*+]\s+\[[ xX]\]\s+|\s*[-*+]\s+|\s*\d+\.\s+)/;

const KIND_PATTERN: Record<LineKind, RegExp> = {
  heading: /^\s{0,3}#{1,6}\s+/,
  bullet: /^\s*[-*+]\s+(?!\[[ xX]\]\s)/,
  ordered: /^\s*\d+\.\s+/,
  task: /^\s*[-*+]\s+\[[ xX]\]\s+/,
  quote: /^\s{0,3}>\s?/,
};

export default function MarkdownEditor({
  initialMarkdown,
  onChange,
  onReady,
  placeholderText,
  ariaLabel,
  direction,
}: MarkdownEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const initialMarkdownRef = useRef(initialMarkdown);
  const onChangeRef = useRef(onChange);
  const onReadyRef = useRef(onReady);
  const placeholderRef = useRef(placeholderText);
  const ariaLabelRef = useRef(ariaLabel);
  const editableRef = useRef<Compartment | null>(null);

  if (editableRef.current === null) {
    editableRef.current = new Compartment();
  }

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    placeholderRef.current = placeholderText;
    ariaLabelRef.current = ariaLabel;

    const view = viewRef.current;
    const compartment = editableRef.current;

    if (!view || !compartment) {
      return;
    }

    view.dispatch({
      effects: compartment.reconfigure([
        placeholder(placeholderText),
        EditorView.contentAttributes.of({
          "aria-label": ariaLabel,
          "aria-multiline": "true",
          autocapitalize: "sentences",
          spellcheck: "true",
        }),
      ]),
    });
  }, [placeholderText, ariaLabel]);

  useEffect(() => {
    const host = hostRef.current;
    const editable = editableRef.current;

    if (!host || !editable) {
      return;
    }

    let view: EditorView | null = null;

    const withView = (action: (editor: EditorView) => void) => {
      if (view) {
        action(view);
      }
    };

    const selectRange = (
      editor: EditorView,
      insert: string,
      selectFrom: number,
      selectTo: number,
    ) => {
      const { from, to } = editor.state.selection.main;
      editor.dispatch({
        changes: { from, to, insert },
        selection: { anchor: from + selectFrom, head: from + selectTo },
        scrollIntoView: true,
      });
      editor.focus();
    };

    const wrapSelection = (
      editor: EditorView,
      before: string,
      after: string,
      hint: string,
    ) => {
      const { from, to } = editor.state.selection.main;
      const selected = editor.state.sliceDoc(from, to);
      const inner = selected.length > 0 ? selected : hint;
      selectRange(
        editor,
        `${before}${inner}${after}`,
        before.length,
        before.length + inner.length,
      );
    };

    const insertBlock = (
      editor: EditorView,
      block: string,
      caretOffset: number,
      selectLength = 0,
    ) => {
      const { state } = editor;
      const { from, to } = state.selection.main;
      const needsLead = from > 0 && state.doc.sliceString(from - 1, from) !== "\n";
      const needsTrail = to < state.doc.length && state.doc.sliceString(to, to + 1) !== "\n";
      const lead = needsLead ? "\n" : "";
      const trail = needsTrail ? "\n" : "";
      const caret = lead.length + caretOffset;
      selectRange(editor, `${lead}${block}${trail}`, caret, caret + selectLength);
    };

    const applyLineKind = (kind: LineKind, level = 1) => {
      withView((editor) => {
        const { state } = editor;
        const selection = state.selection.main;
        const firstLine = state.doc.lineAt(selection.from);
        const lastLine = state.doc.lineAt(selection.to);

        const lines = [];
        for (let number = firstLine.number; number <= lastLine.number; number += 1) {
          lines.push(state.doc.line(number));
        }

        const matchesAll = lines.every((line) => {
          if (kind === "heading") {
            return new RegExp(`^\\s{0,3}#{${level}}\\s+`).test(line.text);
          }
          return KIND_PATTERN[kind].test(line.text);
        });

        const changes = lines.map((line) => {
          const indent = /^\s*/.exec(line.text)?.[0] ?? "";
          const body = line.text.slice(indent.length);
          const cleaned = body.replace(PREFIX_PATTERN, "");

          if (matchesAll) {
            const removePattern = KIND_PATTERN[kind];
            const stripped = body.replace(removePattern, "");
            return { from: line.from, to: line.to, insert: indent + stripped };
          }

          switch (kind) {
            case "heading":
              return { from: line.from, to: line.to, insert: `${"#".repeat(level)} ${cleaned}` };
            case "quote":
              return { from: line.from, to: line.to, insert: `${indent}> ${cleaned}` };
            case "bullet":
              return { from: line.from, to: line.to, insert: `${indent}- ${cleaned}` };
            case "ordered":
              return { from: line.from, to: line.to, insert: `${indent}1. ${cleaned}` };
            case "task":
              return { from: line.from, to: line.to, insert: `${indent}- [ ] ${cleaned}` };
            default:
              return { from: line.from, to: line.to, insert: line.text };
          }
        });

        editor.dispatch({ changes });
        editor.focus();
      });
    };

    const api: EditorApi = {
      bold: () => withView((editor) => wrapSelection(editor, "**", "**", "bold text")),
      italic: () => withView((editor) => wrapSelection(editor, "*", "*", "italic text")),
      strike: () => withView((editor) => wrapSelection(editor, "~~", "~~", "struck text")),
      heading: (level) => applyLineKind("heading", Math.min(6, Math.max(1, level))),
      quote: () => applyLineKind("quote"),
      bulletList: () => applyLineKind("bullet"),
      orderedList: () => applyLineKind("ordered"),
      taskList: () => applyLineKind("task"),
      inlineCode: () => withView((editor) => wrapSelection(editor, "`", "`", "code")),
      codeBlock: () =>
        withView((editor) => {
          const { from, to } = editor.state.selection.main;
          const selected = editor.state.sliceDoc(from, to);
          const body = selected.length > 0 ? selected : "";
          insertBlock(editor, `\`\`\`\n${body}\n\`\`\``, 4, selected.length);
        }),
      link: () => withView((editor) => wrapSelection(editor, "[", "](url)", "link text")),
      image: () => withView((editor) => wrapSelection(editor, "![", "](image-url)", "alt text")),
      indent: () =>
        withView((editor) => {
          indentMore(editor);
          editor.focus();
        }),
      outdent: () =>
        withView((editor) => {
          indentLess(editor);
          editor.focus();
        }),
      clearFormatting: () =>
        withView((editor) => {
          const { from, to } = editor.state.selection.main;

          if (from === to) {
            return;
          }

          const selected = editor.state.sliceDoc(from, to);
          const stripped = selected
            .replace(/\*\*(.+?)\*\*/g, "$1")
            .replace(/__(.+?)__/g, "$1")
            .replace(/~~(.+?)~~/g, "$1")
            .replace(/\*(.+?)\*/g, "$1")
            .replace(/_(.+?)_/g, "$1")
            .replace(/`(.+?)`/g, "$1")
            .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

          editor.dispatch({
            changes: { from, to, insert: stripped },
            selection: { anchor: from, head: from + stripped.length },
          });
          editor.focus();
        }),
      table: (rows, columns) =>
        withView((editor) => {
          const table = buildTable({ rows, columns });
          const caret = table.indexOf("Column 1");
          insertBlock(editor, table, caret, "Column 1".length);
        }),
      divider: () => withView((editor) => insertBlock(editor, "---", 3)),
      insertText: (text) =>
        withView((editor) => {
          const { from, to } = editor.state.selection.main;
          editor.dispatch({
            changes: { from, to, insert: text },
            selection: { anchor: from + text.length },
            scrollIntoView: true,
          });
          editor.focus();
        }),
      undo: () => withView((editor) => undo(editor)),
      redo: () => withView((editor) => redo(editor)),
      replaceAll: (text) =>
        withView((editor) => {
          editor.dispatch({
            changes: { from: 0, to: editor.state.doc.length, insert: text },
            selection: { anchor: 0 },
            scrollIntoView: true,
          });
          editor.focus();
        }),
      jumpToLine: (line) =>
        withView((editor) => {
          const target = Math.min(Math.max(1, line), editor.state.doc.lines);
          const position = editor.state.doc.line(target).from;
          editor.dispatch({
            selection: { anchor: position },
            effects: EditorView.scrollIntoView(position, { y: "center" }),
          });
          editor.focus();
        }),
      focus: () => withView((editor) => editor.focus()),
      remeasure: () =>
        withView((editor) => {
          editor.requestMeasure();
        }),
    };

    view = new EditorView({
      state: EditorState.create({
        doc: initialMarkdownRef.current,
        extensions: [
          history(),
          drawSelection(),
          dropCursor(),
          highlightActiveLine(),
          EditorView.lineWrapping,
          EditorState.tabSize.of(2),
          keymap.of([
            { key: "Mod-b", run: () => (api.bold(), true) },
            { key: "Mod-i", run: () => (api.italic(), true) },
            { key: "Mod-k", run: () => (api.link(), true) },
            { key: "Mod-Shift-x", run: () => (api.strike(), true) },
            { key: "Mod-Alt-c", run: () => (api.codeBlock(), true) },
            { key: "Mod-Alt-1", run: () => (api.heading(1), true) },
            { key: "Mod-Alt-2", run: () => (api.heading(2), true) },
            { key: "Mod-Alt-3", run: () => (api.heading(3), true) },
            { key: "Mod-Shift-8", run: () => (api.bulletList(), true) },
            { key: "Mod-Shift-7", run: () => (api.orderedList(), true) },
            { key: "Mod-Shift-9", run: () => (api.quote(), true) },
            { key: "Tab", run: (target) => (indentMore(target), true) },
            { key: "Shift-Tab", run: (target) => (indentLess(target), true) },
            { key: "Alt-ArrowUp", run: moveLineUp },
            { key: "Alt-ArrowDown", run: moveLineDown },
            { key: "Shift-Alt-ArrowDown", run: copyLineDown },
            { key: "Mod-Shift-k", run: deleteLine },
            ...defaultKeymap,
            ...historyKeymap,
          ]),
          markdown(),
          syntaxHighlighting(markdownHighlightStyle),
          editable.of([
            placeholder(placeholderRef.current),
            EditorView.contentAttributes.of({
              "aria-label": ariaLabelRef.current,
              "aria-multiline": "true",
              autocapitalize: "sentences",
              spellcheck: "true",
            }),
          ]),
          editorTheme,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
      parent: host,
    });

    viewRef.current = view;
    onReadyRef.current(api);

    return () => {
      viewRef.current = null;
      view?.destroy();
      view = null;
    };
  }, []);

  return <div ref={hostRef} className="markdown-editor" data-dir={direction} />;
}