# Sugoi Markdown

A Markdown editor that runs in the browser. The source sits on one side, the rendered document on the other, and every keystroke goes into local storage. No account, no backend, no saving ritual.

It started as a tool for my own writing. The right-to-left support exists because I needed Persian documents to look right.

![Sugoi in light mode](docs/preview-light.png)

![Sugoi in dark mode](docs/preview-dark.png)

## What it does

**Editing.** CodeMirror 6 with Markdown syntax highlighting, undo/redo, line indentation with `Tab`, and a formatting toolbar that covers headings, emphasis, quotes, lists, task lists, links, images, tables, code blocks and dividers. A symbol palette covers math operators, Greek letters, arrows, sub/superscripts, fractions, currency and other bits that are annoying to type. Text is inserted at the cursor and the panel stays open so you can drop in several in a row.

**Drafts.** Multiple documents with rename and delete, a word count and relative timestamp for each, saved on every keystroke (debounced) and restored when you come back. Dropping a `.md` file anywhere on the editor imports it as a new draft.

**Preview.** GitHub-flavored Markdown rendered with `marked`, including tables, task lists and strikethrough. The side panel switches between the rendered document, a clickable outline of its headings, and a stats view. Raw HTML in the source is sanitized before it reaches the page: scripts, iframes, event handlers and `javascript:` URLs are stripped.

**Typography.** Typeface, size, line height and text width are adjustable from the toolbar and mirrored in the preview. Settings persist, and the editor re-measures itself when they change.

**Languages.** English and Persian, with the whole interface translated and the layout mirrored for RTL. Switching language flips `lang` and `dir` on the document without a reload. Per-document text direction can be set to automatic, LTR or RTL; automatic resolves each paragraph on its own, so mixed English and Persian documents read correctly.

**Focus mode.** Hides the header, the rail and the footer so the editor fills the window. `Esc` leaves it.

**Export.** Markdown, a self-contained HTML file, or PDF. The HTML and PDF come from the same document builder, so what you see on screen is what comes out of the printer: A4, 20 mm side margins, colored tables and code blocks, and a small footer line. PDF goes through the browser's print dialog (choose *Save as PDF*), which also means page headers can be turned off there.

**Unicode.** Emoji render in color in the editor and the preview. Word counting handles zero-width non-joiners in Persian and counts emoji as single characters.

## Stack

- [Next.js](https://nextjs.org) 16, App Router
- React 19 and TypeScript in strict mode
- Tailwind CSS 4
- CodeMirror 6 for the editing surface
- `marked` for Markdown parsing
- `@fontsource-variable` for Bricolage Grotesque, Instrument Sans, JetBrains Mono and Vazirmatn

## Running it

Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. There is no database and no API route, so nothing else needs to be configured.

```bash
npm run build      # production build
npm start          # serve the build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Where your text lives

Drafts are kept in `localStorage` under `sugoi-markdown:docs:v2`, with separate keys for theme, language, direction and typography. That means a document belongs to one browser on one device; clearing site data removes it. If storage is unavailable or full, the editor keeps working and says so in the header instead of losing keystrokes silently.

## Keyboard

| Keys | Action |
| --- | --- |
| `Ctrl` `B` / `I` / `K` | Bold, italic, link |
| `Ctrl` `Shift` `X` | Strikethrough |
| `Ctrl` `Alt` `C` | Code block |
| `Ctrl` `Alt` `1` `2` `3` | Heading level 1, 2 or 3 |
| `Ctrl` `Shift` `8` / `7` / `9` | Bullet list, numbered list, blockquote |
| `Tab` / `Shift` `Tab` | Indent or outdent |
| `Alt` `Up` / `Down` | Move the current line |
| `Shift` `Alt` `Down` | Duplicate the current line |
| `Ctrl` `Shift` `K` | Delete the current line |
| `Ctrl` `S` | Save immediately |
| `Ctrl` `P` | Print or save as PDF |
| `Ctrl` `Shift` `F` | Toggle focus mode |
| `Ctrl` `Shift` `D` | Cycle text direction |
| `Ctrl` `/` | Open the shortcut reference |
| `Esc` | Close panels and menus, leave focus mode |

## Layout

```
src/
  app/
    globals.css          design tokens, editor and prose styles, print rules
    icon.svg             favicon
    layout.tsx           fonts, metadata, theme and locale bootstrap
    page.tsx             the single route
  components/
    Workspace.tsx        draft state, shortcuts, export wiring
    MarkdownEditor.tsx   CodeMirror setup and the command API
    EditorToolbar.tsx    toolbar, table picker, symbols, typography, emoji
    SideRail.tsx         preview, outline and info panel
    DraftMenu.tsx        draft switcher
    ExportMenu.tsx       export actions
    LanguageMenu.tsx     locale switcher
    ThemeToggle.tsx      light and dark
    GuideDialog.tsx      Markdown reference and shortcut sheet
    FloatingPanel.tsx    portaled popovers with viewport clamping
    icons.tsx            inline icon set
  lib/
    documents.ts         draft store, migration, storage errors
    markdown-tools.ts    stats, headings, title, tables, tidy-up
    render-markdown.ts   marked configuration, heading ids, HTML sanitizing
    exporters.ts         HTML document builder, print, clipboard
    i18n.tsx             typed dictionaries and locale provider
    theme.ts             theme persistence
    typography.ts        type settings
    symbols.ts           symbol categories
```

## Notes and limits

- Single user, single browser. There is no sync, no sharing and no history beyond undo.
- GFM only: no MDX, no footnotes, no math rendering.
- PDF layout is limited to what a browser can print; complex nested tables can still break awkwardly across pages.

## License

MIT. See [LICENSE](LICENSE).