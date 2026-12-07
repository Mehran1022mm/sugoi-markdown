"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Locale = "en" | "fa";
export type TextDirection = "auto" | "ltr" | "rtl";

export type GuideGroup = {
  title: string;
  rows: Array<[string, string]>;
};

export type Dictionary = {
  tagline: string;
  nav: { workbench: string; markdown: string; shortcuts: string; label: string };
  status: { loading: string; ready: string; saving: string; saved: string; error: string };
  workbench: {
    eyebrow: string;
    draft: string;
    drafts: string;
    new: string;
    titleAria: string;
  };
  readout: { words: string; characters: string; read: string };
  toolbar: {
    label: string;
    undo: string;
    redo: string;
    heading: (level: number) => string;
    bold: string;
    italic: string;
    strike: string;
    quote: string;
    bullet: string;
    ordered: string;
    task: string;
    code: string;
    codeblock: string;
    link: string;
    image: string;
    table: string;
    divider: string;
    emoji: string;
    symbols: string;
    typography: string;
    indent: string;
    outdent: string;
    clear: string;
    focus: string;
    exitFocus: string;
    tableTitle: string;
    tableAria: string;
  };
  symbols: {
    title: string;
    hint: string;
    math: string;
    greek: string;
    arrows: string;
    scripts: string;
    numbers: string;
    currency: string;
    marks: string;
    misc: string;
  };
  typography: {
    title: string;
    font: string;
    sans: string;
    serif: string;
    mono: string;
    size: string;
    leading: string;
    compact: string;
    normal: string;
    relaxed: string;
    measure: string;
    narrow: string;
    wide: string;
    reset: string;
  };
  focus: { enter: string; exit: string };
  editor: {
    words: string;
    word: string;
    lines: string;
    headings: string;
    drop: string;
    import: string;
    placeholder: string;
  };
  rail: {
    preview: string;
    outline: string;
    info: string;
    min: string;
    emptyPreview: string;
    emptyPreviewHint: string;
    emptyOutline: string;
    emptyOutlineHint: string;
    words: string;
    characters: string;
    sentences: string;
    readTime: string;
    headings: string;
    links: string;
    tables: string;
    codeBlocks: string;
    documentTools: string;
    tidy: string;
    checklist: string;
    codeBlock: string;
    divider: string;
    shortcuts: string;
    layout: string;
    blocks: string;
    shortcutsList: Array<[string, string]>;
    jumpTo: (line: number) => string;
    panelLabel: string;
  };
  drafts: {
    title: string;
    new: string;
    word: string;
    words: string;
    delete: (title: string) => string;
    confirm: (title: string) => string;
    confirmHint: string;
    switchLabel: string;
  };
  export: {
    button: string;
    menuLabel: string;
    download: string;
    markdown: string;
    webPage: string;
    pdf: string;
    print: string;
    clipboard: string;
    copyMarkdown: string;
    copyRich: string;
  };
  toasts: {
    saved: string;
    storage: string;
    nothingToExport: string;
    markdownDownloaded: string;
    pageDownloaded: string;
    markdownCopied: string;
    richCopied: string;
    blocked: string;
    newDraft: string;
    draftDeleted: string;
    opened: (name: string) => string;
    tooLarge: string;
    tidied: string;
    alreadyTidy: string;
    tableAdded: (columns: string, rows: string) => string;
    cleared: string;
  };
  storage: { malformed: string; unavailable: string };
  guide: {
    reference: string;
    markdownTitle: string;
    shortcutsTitle: string;
    markdownTab: string;
    shortcutsTab: string;
    close: string;
    markdownGroups: GuideGroup[];
    shortcutGroups: GuideGroup[];
    footer: string;
  };
  footer: { builtBy: string; top: string };
  common: {
    untitled: string;
    theme: string;
    themeDark: string;
    themeLight: string;
    language: string;
    english: string;
    persian: string;
    direction: string;
    auto: string;
    ltr: string;
    rtl: string;
  };
  emoji: { title: string; hint: string };
};

const en: Dictionary = {
  tagline: "markdown studio",
  nav: { workbench: "Workbench", markdown: "Markdown", shortcuts: "Shortcuts", label: "Primary" },
  status: {
    loading: "Opening",
    ready: "Ready",
    saving: "Saving",
    saved: "Saved",
    error: "Storage issue",
  },
  workbench: {
    eyebrow: "Markdown workspace",
    draft: "draft",
    drafts: "drafts",
    new: "New",
    titleAria: "Document title",
  },
  readout: { words: "Words", characters: "Characters", read: "Read" },
  toolbar: {
    label: "Markdown formatting",
    undo: "Undo",
    redo: "Redo",
    heading: (level) => `Heading ${level}`,
    bold: "Bold",
    italic: "Italic",
    strike: "Strikethrough",
    quote: "Blockquote",
    bullet: "Bullet list",
    ordered: "Numbered list",
    task: "Task list",
    code: "Inline code",
    codeblock: "Code block",
    link: "Link",
    image: "Image",
    table: "Table",
    divider: "Divider",
    emoji: "Emoji",
    symbols: "Symbols",
    typography: "Typography",
    indent: "Indent",
    outdent: "Outdent",
    clear: "Clear formatting",
    focus: "Focus mode",
    exitFocus: "Exit focus mode",
    tableTitle: "Table",
    tableAria: "Choose table size",
  },
  symbols: {
    title: "Symbols",
    hint: "Math, Greek, arrows and more",
    math: "Math",
    greek: "Greek",
    arrows: "Arrows",
    scripts: "Scripts",
    numbers: "Numbers",
    currency: "Currency",
    marks: "Marks",
    misc: "Misc",
  },
  typography: {
    title: "Typography",
    font: "Typeface",
    sans: "Sans",
    serif: "Serif",
    mono: "Mono",
    size: "Size",
    leading: "Leading",
    compact: "Compact",
    normal: "Normal",
    relaxed: "Relaxed",
    measure: "Width",
    narrow: "Narrow",
    wide: "Wide",
    reset: "Reset",
  },
  focus: { enter: "Focus mode", exit: "Exit focus mode" },
  editor: {
    words: "words",
    word: "word",
    lines: "lines",
    headings: "headings",
    drop: "Drop a .md file",
    import: "Import",
    placeholder: "Begin with a sentence…",
  },
  rail: {
    preview: "Preview",
    outline: "Outline",
    info: "Info",
    min: "MIN",
    emptyPreview: "Nothing to render yet.",
    emptyPreviewHint: "Start typing and the page will appear here.",
    emptyOutline: "No headings yet.",
    emptyOutlineHint: "Add a # heading and it will be listed here.",
    words: "Words",
    characters: "Characters",
    sentences: "Sentences",
    readTime: "Read time",
    headings: "Headings",
    links: "Links",
    tables: "Tables",
    codeBlocks: "Code blocks",
    documentTools: "Document tools",
    tidy: "Tidy spaces",
    checklist: "Checklist",
    codeBlock: "Code block",
    divider: "Divider",
    shortcuts: "Shortcuts",
    layout: "Layout",
    blocks: "blocks",
    shortcutsList: [
      ["Ctrl B", "Bold"],
      ["Ctrl I", "Italic"],
      ["Ctrl K", "Link"],
      ["Ctrl Z", "Undo"],
      ["Ctrl S", "Save"],
    ],
    jumpTo: (line) => `Go to line ${line}`,
    panelLabel: "Document panel",
  },
  drafts: {
    title: "Drafts",
    new: "New",
    word: "word",
    words: "words",
    delete: (title) => `Delete ${title}`,
    confirm: (title) => `Confirm deleting ${title}`,
    confirmHint: "Click again to delete",
    switchLabel: "Switch draft",
  },
  export: {
    button: "Export",
    menuLabel: "Export document",
    download: "Download",
    markdown: "Markdown",
    webPage: "Web page",
    pdf: "PDF",
    print: "Ctrl P",
    clipboard: "Clipboard",
    copyMarkdown: "Copy Markdown",
    copyRich: "Copy rich text",
  },
  toasts: {
    saved: "Draft saved",
    storage: "Storage unavailable",
    nothingToExport: "Nothing to export yet",
    markdownDownloaded: "Markdown downloaded",
    pageDownloaded: "Web page downloaded",
    markdownCopied: "Markdown copied",
    richCopied: "Rich text copied",
    blocked: "Export was blocked by the browser",
    newDraft: "New draft",
    draftDeleted: "Draft deleted",
    opened: (name) => `Opened ${name}`,
    tooLarge: "That file is too large",
    tidied: "Whitespace tidied",
    alreadyTidy: "Already tidy",
    tableAdded: (columns, rows) => `${columns} × ${rows} table added`,
    cleared: "Formatting cleared",
  },
  storage: {
    malformed:
      "The saved drafts could not be read. A fresh page is open; your next edit replaces it.",
    unavailable:
      "Browser storage is unavailable. Keep writing, but this draft will not be restored after a reload.",
  },
  guide: {
    reference: "Reference",
    markdownTitle: "Markdown, briefly",
    shortcutsTitle: "Keys that save time",
    markdownTab: "Markdown",
    shortcutsTab: "Shortcuts",
    close: "Close reference",
    markdownGroups: [
      {
        title: "Text",
        rows: [
          ["# Heading", "One to six hashes set the heading level."],
          ["**bold**", "Adds weight to a phrase."],
          ["*italic*", "Softens a phrase."],
          ["~~struck~~", "Crosses a phrase out."],
          ["`code`", "Inline code, kept literal."],
        ],
      },
      {
        title: "Structure",
        rows: [
          ["> quote", "Sets a passage apart as a quotation."],
          ["- item", "An unordered list."],
          ["1. item", "An ordered list that renumbers itself."],
          ["- [ ] task", "A checklist item; tick it with an x."],
          ["---", "A horizontal rule between sections."],
        ],
      },
      {
        title: "Data",
        rows: [
          ["| a | b |", "Tables use pipes. The toolbar grid inserts a ready-made one."],
          ["```", "Fenced code block; the language tag is optional."],
          ["[text](url)", "A link. Ctrl K wraps the selection."],
          ["![alt](url)", "An image, with alt text for readers."],
        ],
      },
    ],
    shortcutGroups: [
      {
        title: "Formatting",
        rows: [
          ["Ctrl B", "Bold"],
          ["Ctrl I", "Italic"],
          ["Ctrl K", "Link"],
          ["Ctrl Shift X", "Strikethrough"],
          ["Ctrl Alt C", "Code block"],
          ["Ctrl Alt 1 / 2 / 3", "Heading level 1, 2 or 3"],
          ["Ctrl Shift 8", "Bullet list"],
          ["Ctrl Shift 7", "Numbered list"],
          ["Ctrl Shift 9", "Blockquote"],
        ],
      },
      {
        title: "Editing",
        rows: [
          ["Ctrl Z", "Undo"],
          ["Ctrl Shift Z", "Redo"],
          ["Ctrl S", "Save the draft now"],
          ["Tab / Shift Tab", "Indent or outdent"],
          ["Alt ↑ / ↓", "Move the current line"],
          ["Shift Alt ↓", "Duplicate the current line"],
          ["Ctrl Shift K", "Delete the current line"],
          ["Ctrl /", "Open this reference"],
        ],
      },
      {
        title: "Workspace",
        rows: [
          ["Ctrl Shift F", "Toggle focus mode"],
          ["Ctrl Shift D", "Cycle text direction"],
          ["Ctrl P", "Print or save the document as PDF"],
          ["Esc", "Close panels, menus and focus mode"],
          ["Click the title", "Rename the current draft"],
          ["Drag a .md file", "Drop it anywhere on the editor to open it"],
        ],
      },
    ],
    footer:
      "The preview is the export: same styles, same tables, same margins.",
  },
  footer: { builtBy: "built by", top: "Top" },
  common: {
    untitled: "Untitled draft",
    theme: "Toggle color theme",
    themeDark: "Switch to dark",
    themeLight: "Switch to light",
    language: "Language",
    english: "English",
    persian: "فارسی",
    direction: "Text direction",
    auto: "Auto",
    ltr: "LTR",
    rtl: "RTL",
  },
  emoji: { title: "Emoji", hint: "Insert at the cursor" },
};

const fa: Dictionary = {
  tagline: "استودیوی مارک‌داون",
  nav: { workbench: "میزکار", markdown: "مارک‌داون", shortcuts: "میانبرها", label: "اصلی" },
  status: {
    loading: "در حال بازکردن",
    ready: "آماده",
    saving: "در حال ذخیره",
    saved: "ذخیره شد",
    error: "خطای حافظه",
  },
  workbench: {
    eyebrow: "فضای کار مارک‌داون",
    draft: "پیش‌نویس",
    drafts: "پیش‌نویس",
    new: "جدید",
    titleAria: "عنوان سند",
  },
  readout: { words: "واژه", characters: "نویسه", read: "خواندن" },
  toolbar: {
    label: "قالب‌بندی مارک‌داون",
    undo: "واگرد",
    redo: "ازنو",
    heading: (level) => `سرصفحه ${level}`,
    bold: "توپر",
    italic: "کج",
    strike: "خط‌خورده",
    quote: "نقل‌قول",
    bullet: "فهرست نقطه‌ای",
    ordered: "فهرست شماره‌دار",
    task: "سیاهه کارها",
    code: "کد درون‌خط",
    codeblock: "بلوک کد",
    link: "پیوند",
    image: "تصویر",
    table: "جدول",
    divider: "جداکننده",
    emoji: "ایموجی",
    symbols: "نمادها",
    typography: "تایپوگرافی",
    indent: "تورفتگی",
    outdent: "بی‌تورفتگی",
    clear: "پاک‌کردن قالب‌بندی",
    focus: "حالت تمرکز",
    exitFocus: "خروج از حالت تمرکز",
    tableTitle: "جدول",
    tableAria: "اندازه جدول را انتخاب کنید",
  },
  symbols: {
    title: "نمادها",
    hint: "ریاضی، یونانی، پیکان‌ها و بیشتر",
    math: "ریاضی",
    greek: "یونانی",
    arrows: "پیکان‌ها",
    scripts: "بالانویس",
    numbers: "اعداد",
    currency: "ارز",
    marks: "نشانه‌ها",
    misc: "گوناگون",
  },
  typography: {
    title: "تایپوگرافی",
    font: "قلم",
    sans: "ساده",
    serif: "دندانه‌دار",
    mono: "هم‌عرض",
    size: "اندازه",
    leading: "فاصله خطوط",
    compact: "فشرده",
    normal: "عادی",
    relaxed: "باز",
    measure: "پهنا",
    narrow: "باریک",
    wide: "پهن",
    reset: "بازنشانی",
  },
  focus: { enter: "حالت تمرکز", exit: "خروج از حالت تمرکز" },
  editor: {
    words: "واژه",
    word: "واژه",
    lines: "خط",
    headings: "سرصفحه",
    drop: "فایل .md را رها کنید",
    import: "درون‌ریزی",
    placeholder: "با یک جمله آغاز کنید…",
  },
  rail: {
    preview: "پیش‌نمایش",
    outline: "فهرست مطالب",
    info: "اطلاعات",
    min: "دقیقه",
    emptyPreview: "هنوز چیزی برای نمایش نیست.",
    emptyPreviewHint: "نوشتن را آغاز کنید تا صفحه اینجا ساخته شود.",
    emptyOutline: "هنوز سرصفحه‌ای نیست.",
    emptyOutlineHint: "یک سرصفحه با # بسازید تا اینجا فهرست شود.",
    words: "واژه",
    characters: "نویسه",
    sentences: "جمله",
    readTime: "زمان خواندن",
    headings: "سرصفحه",
    links: "پیوند",
    tables: "جدول",
    codeBlocks: "بلوک کد",
    documentTools: "ابزارهای سند",
    tidy: "پاک‌سازی فاصله‌ها",
    checklist: "سیاهه",
    codeBlock: "بلوک کد",
    divider: "جداکننده",
    shortcuts: "میانبرها",
    layout: "چیدمان",
    blocks: "بلوک",
    shortcutsList: [
      ["Ctrl B", "توپر"],
      ["Ctrl I", "کج"],
      ["Ctrl K", "پیوند"],
      ["Ctrl Z", "واگرد"],
      ["Ctrl S", "ذخیره"],
    ],
    jumpTo: (line) => `رفتن به خط ${line}`,
    panelLabel: "پنل سند",
  },
  drafts: {
    title: "پیش‌نویس‌ها",
    new: "جدید",
    word: "واژه",
    words: "واژه",
    delete: (title) => `حذف ${title}`,
    confirm: (title) => `تأیید حذف ${title}`,
    confirmHint: "برای حذف دوباره بزنید",
    switchLabel: "تغییر پیش‌نویس",
  },
  export: {
    button: "خروجی",
    menuLabel: "خروجی سند",
    download: "بارگیری",
    markdown: "مارک‌داون",
    webPage: "صفحه وب",
    pdf: "PDF",
    print: "Ctrl P",
    clipboard: "کلیپ‌بورد",
    copyMarkdown: "رونوشت مارک‌داون",
    copyRich: "رونوشت متن غنی",
  },
  toasts: {
    saved: "پیش‌نویس ذخیره شد",
    storage: "حافظه در دسترس نیست",
    nothingToExport: "هنوز چیزی برای خروجی نیست",
    markdownDownloaded: "مارک‌داون بارگیری شد",
    pageDownloaded: "صفحه وب بارگیری شد",
    markdownCopied: "مارک‌داون رونوشت شد",
    richCopied: "متن غنی رونوشت شد",
    blocked: "مرورگر خروجی را مسدود کرد",
    newDraft: "پیش‌نویس تازه",
    draftDeleted: "پیش‌نویس حذف شد",
    opened: (name) => `${name} باز شد`,
    tooLarge: "این فایل بیش از حد بزرگ است",
    tidied: "فاصله‌های اضافی پاک شد",
    alreadyTidy: "همین حالا مرتب است",
    tableAdded: (columns, rows) => `جدول ${columns} × ${rows} افزوده شد`,
    cleared: "قالب‌بندی پاک شد",
  },
  storage: {
    malformed:
      "پیش‌نویس‌های ذخیره‌شده خوانده نشد. صفحه تازه‌ای باز شد؛ ویرایش بعدی جای آن را می‌گیرد.",
    unavailable:
      "حافظه مرورگر در دسترس نیست. نوشتن ادامه دارد، اما این پیش‌نویس پس از بازخوانی برنمی‌گردد.",
  },
  guide: {
    reference: "مرجع",
    markdownTitle: "مارک‌داون، به کوتاهی",
    shortcutsTitle: "کلیدهایی که وقت می‌خرند",
    markdownTab: "مارک‌داون",
    shortcutsTab: "میانبرها",
    close: "بستن مرجع",
    markdownGroups: [
      {
        title: "متن",
        rows: [
          ["# Heading", "یک تا شش # سطح سرصفحه را تعیین می‌کند."],
          ["**bold**", "به عبارت وزن می‌دهد."],
          ["*italic*", "لحن را نرم می‌کند."],
          ["~~struck~~", "عبارت را خط می‌زند."],
          ["`code`", "کد درون‌خط، عیناً نگه داشته می‌شود."],
        ],
      },
      {
        title: "ساختار",
        rows: [
          ["> quote", "متنی را به‌عنوان نقل‌قول جدا می‌کند."],
          ["- item", "فهرست نقطه‌ای."],
          ["1. item", "فهرست شماره‌دار که شماره‌ها را خودش مرتب می‌کند."],
          ["- [ ] task", "یک کار در سیاهه؛ با x تیک بزنید."],
          ["---", "خط جداکننده میان بخش‌ها."],
        ],
      },
      {
        title: "داده",
        rows: [
          ["| a | b |", "جدول با خط عمودی ساخته می‌شود. شبکه جدول در نوار ابزار یکی آماده می‌سازد."],
          ["```", "بلوک کد؛ نام زبان اختیاری است."],
          ["[text](url)", "پیوند. Ctrl+K دور انتخاب می‌کشد."],
          ["![alt](url)", "تصویر، همراه با متن جانشین برای خوانندگان."],
        ],
      },
    ],
    shortcutGroups: [
      {
        title: "قالب‌بندی",
        rows: [
          ["Ctrl B", "توپر"],
          ["Ctrl I", "کج"],
          ["Ctrl K", "پیوند"],
          ["Ctrl Shift X", "خط‌خورده"],
          ["Ctrl Alt C", "بلوک کد"],
          ["Ctrl Alt 1 / 2 / 3", "سرصفحه سطح ۱، ۲ یا ۳"],
          ["Ctrl Shift 8", "فهرست نقطه‌ای"],
          ["Ctrl Shift 7", "فهرست شماره‌دار"],
          ["Ctrl Shift 9", "نقل‌قول"],
        ],
      },
      {
        title: "ویرایش",
        rows: [
          ["Ctrl Z", "واگرد"],
          ["Ctrl Shift Z", "ازنو"],
          ["Ctrl S", "ذخیره فوری پیش‌نویس"],
          ["Tab / Shift Tab", "تورفتگی و بی‌تورفتگی"],
          ["Alt ↑ / ↓", "جابه‌جایی خط جاری"],
          ["Shift Alt ↓", "تکرار خط جاری"],
          ["Ctrl Shift K", "حذف خط جاری"],
          ["Ctrl /", "گشودن این مرجع"],
        ],
      },
      {
        title: "فضای کار",
        rows: [
          ["Ctrl Shift F", "روشن و خاموش کردن حالت تمرکز"],
          ["Ctrl Shift D", "چرخش جهت متن"],
          ["Ctrl P", "چاپ یا ذخیره سند به‌صورت PDF"],
          ["Esc", "بستن پنل‌ها، منوها و حالت تمرکز"],
          ["Click the title", "تغییر نام پیش‌نویس جاری"],
          ["Drag a .md file", "رها کردن آن روی ویرایشگر برای باز شدن"],
        ],
      },
    ],
    footer:
      "پیش‌نمایش همان خروجی است: همان قالب، همان جدول‌ها، همان حاشیه‌ها.",
  },
  footer: { builtBy: "ساخته‌شده به‌دست", top: "بالا" },
  common: {
    untitled: "پیش‌نویس بی‌نام",
    theme: "تغییر پوسته",
    themeDark: "رفتن به تیره",
    themeLight: "رفتن به روشن",
    language: "زبان",
    english: "English",
    persian: "فارسی",
    direction: "جهت متن",
    auto: "خودکار",
    ltr: "چپ‌به‌راست",
    rtl: "راست‌به‌چپ",
  },
  emoji: { title: "ایموجی", hint: "در محل نشانگر درج می‌شود" },
};

const dictionaries: Record<Locale, Dictionary> = { en, fa };

const LOCALE_KEY = "sugoi-markdown:locale:v1";
const DIRECTION_KEY = "sugoi-markdown:direction:v1";

const localeListeners = new Set<() => void>();
const directionListeners = new Set<() => void>();

let cachedLocale: Locale | null = null;
let cachedDirection: TextDirection | null = null;

function detectLocale(): Locale {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const stored = window.localStorage.getItem(LOCALE_KEY);

    if (stored === "en" || stored === "fa") {
      return stored;
    }

    const browser = (navigator.language || "en").toLowerCase();

    return browser.startsWith("fa") ? "fa" : "en";
  } catch {
    return "en";
  }
}

export function getLocale(): Locale {
  if (cachedLocale === null) {
    cachedLocale = detectLocale();
  }

  return cachedLocale;
}

export function subscribeLocale(listener: () => void): () => void {
  localeListeners.add(listener);

  return () => {
    localeListeners.delete(listener);
  };
}

export function setLocale(locale: Locale): void {
  cachedLocale = locale;

  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    localeListeners.forEach((listener) => listener());
    return;
  }

  localeListeners.forEach((listener) => listener());
}

function readDirection(): TextDirection {
  if (cachedDirection !== null) {
    return cachedDirection;
  }

  if (typeof window === "undefined") {
    return "auto";
  }

  try {
    const stored = window.localStorage.getItem(DIRECTION_KEY);

    cachedDirection =
      stored === "ltr" || stored === "rtl" || stored === "auto" ? stored : "auto";
  } catch {
    cachedDirection = "auto";
  }

  return cachedDirection;
}

function subscribeDirection(listener: () => void): () => void {
  directionListeners.add(listener);

  return () => {
    directionListeners.delete(listener);
  };
}

const numberFormatters: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat("en-US"),
  fa: new Intl.NumberFormat("fa-IR"),
};

const relativeFormatters: Record<Locale, Intl.RelativeTimeFormat> = {
  en: new Intl.RelativeTimeFormat("en", { numeric: "auto" }),
  fa: new Intl.RelativeTimeFormat("fa", { numeric: "auto" }),
};

type I18nValue = {
  locale: Locale;
  t: Dictionary;
  dir: "ltr" | "rtl";
  localeTag: string;
  direction: TextDirection;
  setLocale: (locale: Locale) => void;
  setDirection: (direction: TextDirection) => void;
  number: (value: number) => string;
  timeAgo: (timestamp: number) => string;
  formatDate: (date: Date) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocale, () => "en" as Locale);
  const direction = useSyncExternalStore(
    subscribeDirection,
    readDirection,
    () => "auto" as TextDirection,
  );
  const dir = locale === "fa" ? "rtl" : "ltr";
  const t = dictionaries[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const value = useMemo<I18nValue>(() => {
    const updateDirection = (next: TextDirection) => {
      cachedDirection = next;

      try {
        window.localStorage.setItem(DIRECTION_KEY, next);
      } catch {
        directionListeners.forEach((listener) => listener());
        return;
      }

      directionListeners.forEach((listener) => listener());
    };

    return {
      locale,
      t,
      dir,
      localeTag: locale === "fa" ? "fa-IR" : "en-US",
      direction,
      setLocale,
      setDirection: updateDirection,
      number: (value) => numberFormatters[locale].format(value),
      timeAgo: (timestamp) => {
        const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000));
        const formatter = relativeFormatters[locale];

        if (seconds < 45) {
          return formatter.format(0, "second");
        }

        if (seconds < 3600) {
          return formatter.format(-Math.round(seconds / 60), "minute");
        }

        if (seconds < 86400) {
          return formatter.format(-Math.round(seconds / 3600), "hour");
        }

        return formatter.format(-Math.round(seconds / 86400), "day");
      },
      formatDate: (date) =>
        new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }).format(date),
    };
  }, [locale, dir, direction, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);

  if (value === null) {
    throw new Error("useI18n must be used inside I18nProvider");
  }

  return value;
}

export function resolveDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "fa" ? "rtl" : "ltr";
}