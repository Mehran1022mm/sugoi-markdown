"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import DraftMenu from "./DraftMenu";
import EditorToolbar, { type ToolbarCommand } from "./EditorToolbar";
import ExportMenu, { type ExportKind } from "./ExportMenu";
import GuideDialog, { type GuideMode } from "./GuideDialog";
import LanguageMenu from "./LanguageMenu";
import SideRail, { type RailTab } from "./SideRail";
import ThemeToggle from "./ThemeToggle";
import {
  ArrowUpRightIcon,
  BookIcon,
  BrandGlyph,
  ChevronDownIcon,
  KeyboardIcon,
  PlusIcon,
  UploadIcon,
} from "./icons";
import type { EditorApi } from "./MarkdownEditor";
import {
  buildStandaloneHtml,
  copyPlainText,
  copyRichText,
  downloadText,
  printDocument,
} from "@/lib/exporters";
import { computeStats, deriveTitle, extractHeadings, slugify, tidyMarkdown } from "@/lib/markdown-tools";
import { renderMarkdown, renderMarkdownForExport } from "@/lib/render-markdown";
import { getLocale, useI18n, type Locale } from "@/lib/i18n";
import {
  DEFAULT_TYPOGRAPHY,
  getTypography,
  subscribeTypography,
} from "@/lib/typography";
import {
  createDraft,
  createDocsState,
  loadDocuments,
  saveDocuments,
  type Draft,
  type StorageIssue,
} from "@/lib/documents";

const INITIAL_DOCUMENTS: Record<Locale, string> = {
  en: `# Ship the thought, not the formatting

Sugoi is a Markdown workbench with a live preview, an outline that keeps up, and exports that leave the browser in one piece. Type here; the right panel follows.

## The essentials

Markdown is plain text with a few honest marks. **Bold** carries weight, *italic* softens the voice, \`inline code\` stays literal, and ~~yesterday's copy~~ steps aside.

### Lists that hold their shape

- A bullet for the passing thought
- A nested line when the detail matters
  - And one more level, if it comes to that
- A closing line

1. Numbered steps keep their order
2. Even after you insert one above
3. And the preview renumbers them

### Tables, without leaving the page

| Tool | What it does | Where to find it |
| --- | --- | --- |
| Table grid | Inserts a ready-made table | Toolbar grid icon |
| Outline | Jumps between headings | Right panel |
| Export | Markdown, HTML, PDF | Header, top right |

### Checklists for a working day

- [x] Outline the piece
- [x] Add the table that explains it
- [ ] Write the ending
- [ ] Send it somewhere

### Code, quotes, and a clean break

\`\`\`ts
type Draft = {
  title: string;
  body: string;
  ready: boolean;
};
\`\`\`

> Writing is thinking with the door closed. Everything else is formatting.

---

Open **Markdown** in the header for the full syntax sheet, or **Shortcuts** when your hands would rather stay on the keys.
`,
  fa: `# فکر را بفرست، نه قالب‌بندی را

Sugoi یک میزکار مارک‌داون است: پیش‌نمایش زنده، فهرست مطلبی که همراه می‌آید، و خروجی‌هایی که سالم از مرورگر بیرون می‌روند. همین‌جا بنویس؛ پنل کنار همراهت می‌آید.

## پایه‌ها

مارک‌داون متن ساده است با چند نشانهٔ صادقانه. **توپر** وزن دارد، *کج* لحن را نرم می‌کند، \`کد درون‌خط\` عیناً می‌ماند و ~~نوشتهٔ دیروز~~ کنار می‌رود.

### فهرست‌هایی که شکلشان را نگه می‌دارند

- یک نقطه برای فکر گذرا
- یک خط تو‌در‌تو وقتی جزئیات مهم می‌شود
  - و یک سطح دیگر، اگر کار به آنجا رسید
- یک خط پایانی

1. گام‌های شماره‌دار ترتیبشان را نگه می‌دارند
2. حتی وقتی یکی بالایشان اضافه می‌کنی
3. و پیش‌نمایش شماره‌ها را از نو می‌چیند

### جدول‌ها، بدون ترک صفحه

| ابزار | چه می‌کند | کجا پیدایش کنم |
| --- | --- | --- |
| شبکهٔ جدول | یک جدول آماده می‌سازد | آیکن جدول در نوار ابزار |
| فهرست مطالب | میان سرصفحه‌ها می‌پرد | پنل کنار |
| خروجی | مارک‌داون، HTML، PDF | بالای صفحه |

### سیاهه برای یک روز کاری

- [x] طرح نوشته را بکش
- [x] جدولی را که توضیح می‌دهد اضافه کن
- [ ] پایان‌بندی را بنویس
- [ ] جایی بفرستش

### کد، نقل‌قول، و یک شکست تمیز

\`\`\`ts
type Draft = {
  title: string;
  body: string;
  ready: boolean;
};
\`\`\`

> نوشتن، اندیشیدن است با درِ بسته. باقی، قالب‌بندی است.

---

**مارک‌داون** را در سرصفحه باز کن برای برگهٔ کامل نحو، یا **میانبرها** را وقتی دست‌ها ترجیح می‌دهند روی کلید بمانند.
`,
};

const MarkdownEditor = dynamic(() => import("./MarkdownEditor"), {
  ssr: false,
  loading: () => <EditorLoading label="Opening" />,
});

type SaveState = "loading" | "ready" | "saving" | "saved" | "error";

function EditorLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="px-5 py-12 sm:px-10 lg:px-14">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="skeleton-pulse space-y-3">
        <div className="h-7 w-3/5 rounded bg-surface-3" />
        <div className="h-3 w-full max-w-[30rem] rounded bg-surface-3" />
        <div className="h-3 w-11/12 max-w-[27rem] rounded bg-surface-3" />
        <div className="mt-8 h-4 w-1/4 rounded bg-surface-3" />
        <div className="h-3 w-full max-w-[32rem] rounded bg-surface-3" />
        <div className="h-3 w-10/12 max-w-[28rem] rounded bg-surface-3" />
        <div className="h-3 w-9/12 max-w-[24rem] rounded bg-surface-3" />
      </div>
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-end">
      <p className="font-display text-[1.05rem] font-medium leading-none tracking-[-0.03em] tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
    </div>
  );
}

export default function Workspace() {
  const { t, number, formatDate, direction, setDirection, dir } = useI18n();

  const [markdown, setMarkdown] = useState(INITIAL_DOCUMENTS.en);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeId, setActiveId] = useState("");
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [storageIssue, setStorageIssue] = useState<StorageIssue | null>(null);
  const [railTab, setRailTab] = useState<RailTab>("preview");
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideMode, setGuideMode] = useState<GuideMode>("markdown");
  const [draftMenuOpen, setDraftMenuOpen] = useState(false);
  const [draftAnchor, setDraftAnchor] = useState<HTMLButtonElement | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [editorMounted, setEditorMounted] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  const typography = useSyncExternalStore(
    subscribeTypography,
    getTypography,
    () => DEFAULT_TYPOGRAPHY,
  );

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const editorApi = useRef<EditorApi | null>(null);
  const markdownRef = useRef(markdown);
  const draftsRef = useRef<Draft[]>([]);
  const activeIdRef = useRef("");
  const titleRef = useRef<string | null>(null);
  const hasEdited = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);
  const dragDepth = useRef(0);
  const exportPdfRef = useRef<() => void>(() => {});

  const deferredMarkdown = useDeferredValue(markdown);

  const notify = useCallback((text: string) => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }

    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    markdownRef.current = markdown;
  }, [markdown]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.editorFont = typography.font;
    root.dataset.editorSize = typography.size;
    root.dataset.editorLeading = typography.leading;
    root.dataset.editorMeasure = typography.measure;
    editorApi.current?.remeasure();
  }, [typography]);

  useEffect(() => {
    titleRef.current = customTitle;
  }, [customTitle]);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const result = loadDocuments();

      if (result.issue !== null) {
        setStorageIssue(result.issue);
        setSaveState("error");
      }

      if (result.state !== null) {
        const state = result.state;
        const active = state.drafts.find((draft) => draft.id === state.activeId) ?? state.drafts[0];

        draftsRef.current = state.drafts;
        activeIdRef.current = active.id;
        markdownRef.current = active.markdown;
        titleRef.current = active.title;

        setDrafts(state.drafts);
        setActiveId(active.id);
        setMarkdown(active.markdown);
        setCustomTitle(active.title);

        if (result.issue === null) {
          setSaveState("saved");
        }
      } else {
        const initial = createDocsState(INITIAL_DOCUMENTS[getLocale()]);

        draftsRef.current = initial.drafts;
        activeIdRef.current = initial.activeId;

        setDrafts(initial.drafts);
        setActiveId(initial.activeId);
        setMarkdown(initial.drafts[0].markdown);

        if (result.issue === null) {
          const saved = saveDocuments(initial);
          setSaveState(saved.ok ? "saved" : "error");

          if (!saved.ok) {
            setStorageIssue(saved.issue);
          }
        }
      }

      setIsReady(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  useEffect(() => {
    if (!isReady || !hasEdited.current) {
      return;
    }

    const saveTimer = window.setTimeout(() => {
      const next = draftsRef.current.map((draft) =>
        draft.id === activeIdRef.current
          ? { ...draft, markdown, updatedAt: Date.now() }
          : draft,
      );

      const result = saveDocuments({
        version: 2,
        activeId: activeIdRef.current,
        drafts: next,
      });

      if (result.ok) {
        draftsRef.current = next;
        setDrafts(next);
        setStorageIssue(null);
        setSaveState("saved");
      } else {
        setStorageIssue(result.issue);
        setSaveState("error");
      }
    }, 650);

    return () => window.clearTimeout(saveTimer);
  }, [markdown, isReady]);

  const persistNow = useCallback(() => {
    if (draftsRef.current.length === 0) {
      return;
    }

    const next = draftsRef.current.map((draft) =>
      draft.id === activeIdRef.current
        ? {
            ...draft,
            markdown: markdownRef.current,
            title: titleRef.current,
            updatedAt: Date.now(),
          }
        : draft,
    );

    const result = saveDocuments({
      version: 2,
      activeId: activeIdRef.current,
      drafts: next,
    });

    if (result.ok) {
      draftsRef.current = next;
      setDrafts(next);
      setStorageIssue(null);
      setSaveState("saved");
      notify(t.toasts.saved);
    } else {
      setStorageIssue(result.issue);
      setSaveState("error");
      notify(t.toasts.storage);
    }
  }, [notify, t]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && focusMode) {
        setFocusMode(false);
        return;
      }

      const modifier = event.metaKey || event.ctrlKey;

      if (!modifier) {
        return;
      }

      if (event.key.toLowerCase() === "s" && !event.shiftKey) {
        event.preventDefault();
        persistNow();
      }

      if (event.key.toLowerCase() === "p" && !event.shiftKey) {
        event.preventDefault();
        exportPdfRef.current();
      }

      if (event.key === "/") {
        event.preventDefault();
        setGuideMode("markdown");
        setGuideOpen(true);
      }

      if (event.shiftKey && event.key.toLowerCase() === "f") {
        event.preventDefault();
        setFocusMode((value) => !value);
      }

      if (event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault();
        const order = ["auto", "ltr", "rtl"] as const;
        setDirection(order[(order.indexOf(direction) + 1) % order.length]);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [persistNow, focusMode, direction, setDirection]);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
    },
    [],
  );

  const handleChange = useCallback((nextMarkdown: string) => {
    hasEdited.current = true;
    setSaveState("saving");
    setMarkdown(nextMarkdown);
  }, []);

  const handleEditorReady = useCallback((api: EditorApi) => {
    editorApi.current = api;
    setEditorMounted(true);
  }, []);

  const handleCommand = useCallback((command: ToolbarCommand) => {
    const api = editorApi.current;

    if (!api) {
      return;
    }

    switch (command) {
      case "undo":
        api.undo();
        break;
      case "redo":
        api.redo();
        break;
      case "h1":
        api.heading(1);
        break;
      case "h2":
        api.heading(2);
        break;
      case "h3":
        api.heading(3);
        break;
      case "bold":
        api.bold();
        break;
      case "italic":
        api.italic();
        break;
      case "strike":
        api.strike();
        break;
      case "quote":
        api.quote();
        break;
      case "bullet":
        api.bulletList();
        break;
      case "ordered":
        api.orderedList();
        break;
      case "task":
        api.taskList();
        break;
      case "code":
        api.inlineCode();
        break;
      case "codeblock":
        api.codeBlock();
        break;
      case "link":
        api.link();
        break;
      case "image":
        api.image();
        break;
      case "divider":
        api.divider();
        break;
      case "indent":
        api.indent();
        break;
      case "outdent":
        api.outdent();
        break;
      case "clear":
        api.clearFormatting();
        notify(t.toasts.cleared);
        break;
      default:
        break;
    }
  }, [notify, t]);

  const handleInsertText = useCallback((text: string) => {
    editorApi.current?.insertText(text);
  }, []);

  const toggleFocus = () => {
    setFocusMode(!focusMode);

    if (!focusMode) {
      editorApi.current?.focus();
    }
  };

  const handleTable = useCallback(
    (rows: number, columns: number) => {
      editorApi.current?.table(rows, columns);
      notify(t.toasts.tableAdded(number(columns), number(rows)));
    },
    [notify, t, number],
  );

  const handleJump = useCallback((line: number) => {
    editorApi.current?.jumpToLine(line);
  }, []);

  const handleTidy = useCallback(() => {
    const api = editorApi.current;

    if (!api) {
      return;
    }

    const cleaned = tidyMarkdown(markdownRef.current);

    if (cleaned === markdownRef.current) {
      notify(t.toasts.alreadyTidy);
      return;
    }

    api.replaceAll(cleaned);
    notify(t.toasts.tidied);
  }, [notify, t]);

  const displayTitle = useMemo(() => {
    if (customTitle === null) {
      return deriveTitle(markdown, t.common.untitled);
    }

    return customTitle.trim() || t.common.untitled;
  }, [customTitle, markdown, t]);

  const handleExport = useCallback(
    async (kind: ExportKind) => {
      const current = markdownRef.current;

      if (current.trim().length === 0) {
        notify(t.toasts.nothingToExport);
        return;
      }

      const title =
        titleRef.current?.trim() || deriveTitle(current, t.common.untitled);
      const filename = slugify(title);

      try {
        switch (kind) {
          case "markdown":
            downloadText(`${filename}.md`, "text/markdown", current);
            notify(t.toasts.markdownDownloaded);
            break;
          case "html":
            downloadText(
              `${filename}.html`,
              "text/html",
              buildStandaloneHtml({
                title,
                body: renderMarkdownForExport(current),
                metaLabel: `Sugoi — ${formatDate(new Date())}`,
                dir: direction === "auto" ? dir : direction,
              }),
            );
            notify(t.toasts.pageDownloaded);
            break;
          case "pdf":
            printDocument(
              title,
              renderMarkdownForExport(current),
              direction === "auto" ? dir : direction,
              `Sugoi — ${formatDate(new Date())}`,
            );
            break;
          case "copy-markdown":
            await copyPlainText(current);
            notify(t.toasts.markdownCopied);
            break;
          case "copy-rich":
            await copyRichText(renderMarkdownForExport(current), current);
            notify(t.toasts.richCopied);
            break;
          default:
            break;
        }
      } catch {
        notify(t.toasts.blocked);
      }
    },
    [notify, t, formatDate, direction, dir],
  );

  useEffect(() => {
    exportPdfRef.current = () => {
      void handleExport("pdf");
    };
  }, [handleExport]);

  const flushActive = () =>
    draftsRef.current.map((draft) =>
      draft.id === activeIdRef.current
        ? {
            ...draft,
            markdown: markdownRef.current,
            title: titleRef.current,
            updatedAt: Date.now(),
          }
        : draft,
    );

  const commitDrafts = (next: Draft[], nextActiveId: string) => {
    draftsRef.current = next;
    activeIdRef.current = nextActiveId;

    setDrafts(next);
    setActiveId(nextActiveId);

    const result = saveDocuments({
      version: 2,
      activeId: nextActiveId,
      drafts: next,
    });

    if (result.ok) {
      setStorageIssue(null);
      setSaveState("saved");
    } else {
      setStorageIssue(result.issue);
      setSaveState("error");
    }
  };

  const activateDraft = (id: string) => {
    setDraftMenuOpen(false);

    if (id === activeIdRef.current) {
      return;
    }

    const target = draftsRef.current.find((draft) => draft.id === id);

    if (!target) {
      return;
    }

    const next = flushActive();

    markdownRef.current = target.markdown;
    titleRef.current = target.title;

    setMarkdown(target.markdown);
    setCustomTitle(target.title);
    hasEdited.current = false;

    commitDrafts(next, id);
    editorApi.current?.replaceAll(target.markdown);
  };

  const createNewDraft = () => {
    setDraftMenuOpen(false);

    const draft = createDraft("");
    const next = [draft, ...flushActive()];

    markdownRef.current = "";
    titleRef.current = null;
    hasEdited.current = false;

    setMarkdown("");
    setCustomTitle(null);
    setRailTab("preview");

    commitDrafts(next, draft.id);
    editorApi.current?.replaceAll("");
    notify(t.toasts.newDraft);
  };

  const deleteDraft = (id: string) => {
    const removed = draftsRef.current.find((draft) => draft.id === id);

    if (!removed) {
      return;
    }

    const base = id === activeIdRef.current ? draftsRef.current : flushActive();
    let next = base.filter((draft) => draft.id !== id);
    let nextActiveId = activeIdRef.current;

    if (next.length === 0) {
      const fresh = createDraft("");
      next = [fresh];
      nextActiveId = fresh.id;
      markdownRef.current = "";
      titleRef.current = null;
      setMarkdown("");
      setCustomTitle(null);
      editorApi.current?.replaceAll("");
    } else if (id === activeIdRef.current) {
      const fallback = next[0];
      nextActiveId = fallback.id;
      markdownRef.current = fallback.markdown;
      titleRef.current = fallback.title;
      setMarkdown(fallback.markdown);
      setCustomTitle(fallback.title);
      editorApi.current?.replaceAll(fallback.markdown);
    }

    commitDrafts(next, nextActiveId);
    notify(t.toasts.draftDeleted);
  };

  const handleTitleChange = (value: string) => {
    const next = draftsRef.current.map((draft) =>
      draft.id === activeIdRef.current
        ? {
            ...draft,
            title: value,
            markdown: markdownRef.current,
            updatedAt: Date.now(),
          }
        : draft,
    );

    titleRef.current = value;
    draftsRef.current = next;

    setCustomTitle(value);
    setDrafts(next);

    const result = saveDocuments({
      version: 2,
      activeId: activeIdRef.current,
      drafts: next,
    });

    if (!result.ok) {
      setStorageIssue(result.issue);
      setSaveState("error");
    }
  };

  const handleTitleBlur = () => {
    if (customTitle === null || customTitle.trim().length > 0) {
      return;
    }

    const next = draftsRef.current.map((draft) =>
      draft.id === activeIdRef.current ? { ...draft, title: null } : draft,
    );

    titleRef.current = null;
    draftsRef.current = next;

    setCustomTitle(null);
    setDrafts(next);

    saveDocuments({ version: 2, activeId: activeIdRef.current, drafts: next });
  };

  const openFile = async (file: File) => {
    if (file.size > 2_000_000) {
      notify(t.toasts.tooLarge);
      return;
    }

    const text = await file.text();
    const name = file.name.replace(/\.(md|markdown|mdx|txt)$/i, "");
    const draft: Draft = { ...createDraft(text), title: name };
    const next = [draft, ...flushActive()];

    markdownRef.current = text;
    titleRef.current = name;
    hasEdited.current = false;

    setMarkdown(text);
    setCustomTitle(name);
    setRailTab("preview");

    commitDrafts(next, draft.id);
    editorApi.current?.replaceAll(text);
    notify(t.toasts.opened(file.name));
  };

  const onDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      void openFile(file);
    }
  };

  const previewHtml = useMemo(
    () => (mounted ? renderMarkdown(deferredMarkdown) : ""),
    [mounted, deferredMarkdown],
  );
  const stats = useMemo(() => computeStats(markdown), [markdown]);
  const headings = useMemo(() => extractHeadings(deferredMarkdown), [deferredMarkdown]);
  const lineCount = useMemo(() => markdown.split("\n").length, [markdown]);

  const openGuide = (mode: GuideMode) => {
    setGuideMode(mode);
    setGuideOpen(true);
  };

  return (
    <div
      id="app-shell"
      className={`relative z-10 flex min-h-svh flex-col ${focusMode ? "focus-mode" : ""}`}
    >
      <div className="app-backdrop" aria-hidden="true" />

      <header className="site-header">
        <div className="mx-auto flex h-14 w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <a href="#workbench" className="flex items-center gap-2.5">
            <span className="brand-mark">
              <BrandGlyph size={16} />
            </span>
            <span className="brand-word">sugoi</span>
            <span className="hidden items-center gap-2 border-s border-line ps-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted sm:flex">
              {t.tagline}
            </span>
          </a>

          <nav className="ms-3 hidden items-center gap-0.5 md:flex" aria-label={t.nav.label}>
            <a href="#workbench" className="nav-link" data-active="true" aria-current="page">
              {t.nav.workbench}
            </a>
            <button type="button" className="nav-link" onClick={() => openGuide("markdown")}>
              {t.nav.markdown}
            </button>
            <button type="button" className="nav-link" onClick={() => openGuide("shortcuts")}>
              {t.nav.shortcuts}
            </button>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <span className="chip hidden sm:inline-flex">
              <span className="status-dot" data-state={saveState} aria-hidden="true" />
              {t.status[saveState]}
            </span>
            <LanguageMenu />
            <ThemeToggle />
            <ExportMenu onSelect={(kind) => void handleExport(kind)} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-8 sm:px-6 lg:px-8">
        <div
          id="workbench"
          className="workbench-head page-reveal flex flex-wrap items-end justify-between gap-4 pb-5 pt-7"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <p className="eyebrow">{t.workbench.eyebrow}</p>
              <span className="h-px w-5 bg-line-strong" aria-hidden="true" />
              <button
                type="button"
                ref={setDraftAnchor}
                className="draft-switch"
                aria-label={t.drafts.switchLabel}
                aria-haspopup="dialog"
                aria-expanded={draftMenuOpen}
                onClick={() => setDraftMenuOpen((open) => !open)}
              >
                {isReady
                  ? `${number(drafts.length)} ${
                      drafts.length === 1 ? t.workbench.draft : t.workbench.drafts
                    }`
                  : t.workbench.draft}
                <ChevronDownIcon size={11} />
              </button>
            </div>

            <h1 className="sr-only">Sugoi Markdown workspace</h1>

            <div className="mt-1.5 flex items-center gap-2">
              <div className="min-w-0 max-w-[46ch] flex-1">
                <input
                  className="doc-title"
                  value={displayTitle}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  onBlur={handleTitleBlur}
                  aria-label={t.workbench.titleAria}
                  spellCheck={false}
                  autoComplete="off"
                  dir="auto"
                />
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ height: 28, paddingInline: 8, fontSize: 11.5 }}
                onClick={createNewDraft}
              >
                <PlusIcon size={12} />
                <span className="hidden sm:inline">{t.workbench.new}</span>
              </button>
            </div>
          </div>

          <div className="hidden items-center gap-5 sm:flex sm:gap-6">
            <Readout label={t.readout.words} value={number(stats.words)} />
            <span className="h-7 w-px bg-line" aria-hidden="true" />
            <Readout label={t.readout.characters} value={number(stats.characters)} />
            <span className="hidden h-7 w-px bg-line sm:block" aria-hidden="true" />
            <span className="hidden sm:block">
              <Readout
                label={t.readout.read}
                value={`${number(stats.readMinutes)} ${t.rail.min}`}
              />
            </span>
          </div>
        </div>

        <div className="layout-grid grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_372px] xl:grid-cols-[minmax(0,1fr)_412px]">
          <section
            className="editor-card"
            aria-label={t.workbench.eyebrow}
            onDragEnter={(event) => {
              event.preventDefault();

              if (event.dataTransfer.types.includes("Files")) {
                dragDepth.current += 1;
                setDragging(true);
              }
            }}
            onDragOver={(event) => {
              event.preventDefault();
            }}
            onDragLeave={() => {
              dragDepth.current = Math.max(0, dragDepth.current - 1);

              if (dragDepth.current === 0) {
                setDragging(false);
              }
            }}
            onDrop={onDrop}
          >
            <EditorToolbar
              onCommand={handleCommand}
              onTable={handleTable}
              onInsertText={handleInsertText}
              onToggleFocus={toggleFocus}
              focusMode={focusMode}
            />

            {storageIssue !== null ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 border-b border-line bg-accent-soft px-4 py-2.5"
              >
                <span className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <p className="max-w-[46rem] font-mono text-[10px] leading-[1.6] text-ink-soft">
                  {t.storage[storageIssue]}
                </p>
              </div>
            ) : null}

            <div className="editor-surface">
              {isReady ? (
                <MarkdownEditor
                  initialMarkdown={markdown}
                  onChange={handleChange}
                  onReady={handleEditorReady}
                  placeholderText={t.editor.placeholder}
                  ariaLabel={t.workbench.eyebrow}
                  direction={direction}
                />
              ) : (
                <EditorLoading label={t.status.loading} />
              )}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line px-3.5 py-2">
              <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                <span>
                  {number(stats.words)} {t.editor.words}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {number(lineCount)} {t.editor.lines}
                </span>
                {editorMounted ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="hidden sm:inline">
                      {number(stats.headings)} {t.editor.headings}
                    </span>
                  </>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:inline">
                  {t.editor.drop}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ height: 26, paddingInline: 8, fontSize: 11 }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadIcon size={12} />
                  {t.editor.import}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.markdown,.mdx,.txt,text/markdown,text/plain"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];

                    if (file) {
                      void openFile(file);
                    }

                    event.target.value = "";
                  }}
                />
              </div>
            </footer>

            {dragging ? (
              <div className="drop-veil">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  {t.editor.drop}
                </p>
              </div>
            ) : null}
          </section>

          <SideRail
            markdown={markdown}
            html={previewHtml}
            headings={headings}
            stats={stats}
            tab={railTab}
            onTabChange={setRailTab}
            onJump={handleJump}
            onTidy={handleTidy}
            onInsert={handleCommand}
            className="max-h-[72svh] lg:sticky lg:top-[72px] lg:h-[calc(100svh-88px)] lg:max-h-none"
          />
        </div>

        <footer className="page-footer mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            Sugoi — {t.footer.builtBy}{" "}
            <a
              className="footer-link"
              href="https://mehran1022.ir"
              target="_blank"
              rel="noreferrer noopener"
            >
              mehran1022.ir
            </a>
          </p>
          <div className="flex items-center gap-1">
            <button type="button" className="nav-link" onClick={() => openGuide("markdown")}>
              <BookIcon size={12} />
              {t.nav.markdown}
            </button>
            <button type="button" className="nav-link" onClick={() => openGuide("shortcuts")}>
              <KeyboardIcon size={12} />
              {t.nav.shortcuts}
            </button>
            <a href="#workbench" className="nav-link">
              <ArrowUpRightIcon size={12} />
              {t.footer.top}
            </a>
          </div>
        </footer>
      </main>

      <DraftMenu
        open={draftMenuOpen}
        anchor={draftAnchor}
        onClose={() => setDraftMenuOpen(false)}
        drafts={drafts}
        activeId={activeId}
        onSelect={activateDraft}
        onCreate={createNewDraft}
        onDelete={deleteDraft}
      />

      <GuideDialog
        open={guideOpen}
        mode={guideMode}
        onModeChange={setGuideMode}
        onClose={() => setGuideOpen(false)}
      />

      {toast ? (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          <span className="status-dot" aria-hidden="true" />
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}