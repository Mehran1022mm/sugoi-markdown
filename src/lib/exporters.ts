const ACCENT = "#e8480f";
const ACCENT_DEEP = "#c33a08";
const LINE_WARM = "#ecd6c7";
const PAPER_WARM = "#faf2ec";
const CODE_BG = "#f7ece2";
const CODE_FG = "#7a3f16";

const SANS = `"Instrument Sans", "Vazirmatn", "Segoe UI", Tahoma, -apple-system, BlinkMacSystemFont, sans-serif,
      "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"`;
const SERIF_HEAD = `"Bricolage Grotesque", "Vazirmatn", "Segoe UI", Tahoma, sans-serif`;
const MONO = `"JetBrains Mono", ui-monospace, Consolas, "Courier New", monospace`;

/**
 * Shared stylesheet for the exported HTML file. The same file is also the
 * source of the PDF, so the print rules live here too: whatever the browser
 * prints is exactly what the .html looks like on paper.
 */
const DOC_CSS = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }

  body {
    margin: 0;
    background: #fbfaf7;
    color: #1b1b16;
    font-family: ${SANS};
    font-size: 16px;
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
  }

  .page {
    max-width: 46rem;
    margin: 0 auto;
    padding: 56px 32px 40px;
  }

  .doc-mark {
    width: 34px;
    height: 3px;
    margin-bottom: 26px;
    border-radius: 2px;
    background: ${ACCENT};
  }

  .doc-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 18px;
    font-family: ${MONO};
    font-size: 10px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #a07a63;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: ${SERIF_HEAD};
    letter-spacing: -0.03em;
    line-height: 1.2;
    margin: 1.7em 0 0.55em;
    font-weight: 600;
    color: #14140f;
  }
  h1 { font-size: 2.05rem; letter-spacing: -0.045em; margin-top: 0; }
  h2 { font-size: 1.45rem; padding-bottom: 0.32em; border-bottom: 1px solid ${LINE_WARM}; }
  h3 { font-size: 1.2rem; }
  h4, h5, h6 {
    font-family: ${MONO};
    font-size: 0.76rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #6b5a4c;
  }

  p { margin: 0 0 1em; }
  a { color: ${ACCENT_DEEP}; text-underline-offset: 0.18em; }
  strong { font-weight: 650; color: #14140f; }
  del { color: #8a7d72; }

  ul, ol { margin: 0 0 1em; padding-inline-start: 1.35em; }
  li { margin: 0.3em 0; }
  ul { list-style: disc; }
  ol { list-style: decimal; }
  ul > li::marker, ol > li::marker { color: ${ACCENT}; }
  ol > li::marker { font-weight: 600; }
  li > input[type="checkbox"] { margin-inline-end: 7px; accent-color: ${ACCENT}; }

  blockquote {
    margin: 1.4em 0;
    border-inline-start: 2px solid ${ACCENT};
    background: #fdf6f1;
    border-radius: 0 6px 6px 0;
    padding: 0.55em 1.1em;
    color: #4b423a;
  }
  blockquote > :last-child { margin-bottom: 0; }

  code {
    font-family: ${MONO};
    font-size: 0.84em;
    background: ${CODE_BG};
    border-radius: 4px;
    padding: 0.12em 0.34em;
    color: ${CODE_FG};
  }

  pre {
    overflow-x: auto;
    border: 1px solid #ecdccd;
    border-radius: 10px;
    background: #fbf6f0;
    padding: 16px 18px;
    line-height: 1.65;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  pre code { background: none; padding: 0; color: #463a30; font-size: 0.82em; }

  hr { height: 1px; border: 0; margin: 2em 0; background: ${LINE_WARM}; }

  table {
    width: 100%;
    margin: 1.4em 0;
    border: 1px solid ${LINE_WARM};
    border-radius: 10px;
    border-collapse: separate;
    border-spacing: 0;
    overflow: hidden;
    font-size: 0.9em;
  }
  th {
    background: ${PAPER_WARM};
    padding: 9px 12px;
    text-align: start;
    font-family: ${MONO};
    font-size: 0.66em;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #6b4a35;
    border-bottom: 1px solid ${LINE_WARM};
  }
  td { padding: 9px 12px; border-bottom: 1px solid #f1e5da; vertical-align: top; }
  tbody tr:last-child td { border-bottom: 0; }

  img { max-width: 100%; border-radius: 10px; }

  .doc-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 52px;
    border-top: 1px solid ${LINE_WARM};
    padding-top: 12px;
    font-family: ${MONO};
    font-size: 9px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #a08a7c;
  }
  .doc-footer strong { color: ${ACCENT_DEEP}; font-weight: 600; }

  @media print {
    @page {
      size: A4 portrait;
      margin: 18mm 20mm 18mm;
    }

    html { font-size: 16px; }

    html, body {
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      font-size: 10pt;
      line-height: 1.68;
    }

    .page {
      max-width: none;
      margin: 0;
      padding: 0;
    }

    .doc-mark {
      width: 24mm;
      height: 2.4pt;
      margin: 0 0 6mm;
      border-radius: 2pt;
    }

    .doc-meta {
      margin-bottom: 5mm;
      font-size: 7.5pt;
      letter-spacing: 0.16em;
    }

    h1, h2, h3, h4, h5, h6 {
      break-after: avoid;
      break-inside: avoid;
    }
    h1 { margin: 0 0 4mm; font-size: 21pt; letter-spacing: -0.035em; }
    h2 {
      margin: 8mm 0 2.5mm;
      padding-bottom: 1.4mm;
      border-bottom: 0.5pt solid ${LINE_WARM};
      font-size: 14pt;
    }
    h3 { margin: 6mm 0 2mm; font-size: 11.5pt; }
    h4 { margin: 5mm 0 1.6mm; font-size: 10.5pt; }
    h5, h6 {
      margin: 4.5mm 0 1.6mm;
      font-size: 8pt;
      letter-spacing: 0.08em;
    }

    p { margin: 0 0 3.2mm; orphans: 3; widows: 3; }

    a {
      color: ${ACCENT_DEEP};
      text-decoration: underline;
      text-decoration-thickness: 0.5pt;
      text-underline-offset: 1.2pt;
    }

    ul, ol { margin: 0 0 3.4mm; padding-inline-start: 5.5mm; }
    li { margin: 0 0 1.1mm; }
    li > p { margin-bottom: 1.4mm; }
    li > input[type="checkbox"] {
      width: 3.1mm;
      height: 3.1mm;
      margin-inline-end: 1.8mm;
      vertical-align: -0.35mm;
    }

    blockquote {
      margin: 4mm 0;
      padding: 2.2mm 4mm;
      border-inline-start: 2pt solid ${ACCENT};
      border-radius: 0;
      break-inside: avoid;
    }

    code {
      padding: 0.1em 0.34em;
      border-radius: 1mm;
      font-size: 0.84em;
    }

    pre {
      margin: 3.6mm 0;
      padding: 3mm 3.4mm;
      border: 0.5pt solid #ecdccd;
      border-radius: 1.6mm;
      font-size: 8.2pt;
      line-height: 1.55;
      break-inside: avoid;
    }

    table {
      margin: 3.6mm 0;
      border: 0.5pt solid ${LINE_WARM};
      border-radius: 0;
      border-collapse: collapse;
      border-spacing: 0;
      font-size: 8.8pt;
    }
    thead { display: table-header-group; }
    tr { break-inside: avoid; }
    th {
      padding: 2mm 2.4mm;
      border: 0.5pt solid ${LINE_WARM};
      font-size: 7.2pt;
      letter-spacing: 0.07em;
    }
    td {
      padding: 2mm 2.4mm;
      border: 0.5pt solid #f0e4d9;
    }
    tbody tr:nth-child(even) td { background: #fdfaf7; }

    img { border-radius: 1.5mm; break-inside: avoid; }

    hr {
      height: 0;
      margin: 6mm 0;
      background: none;
      border-top: 0.5pt solid ${LINE_WARM};
    }

    .doc-footer {
      margin-top: 10mm;
      padding-top: 2.2mm;
      border-top: 0.4pt solid #e4dfd5;
      font-size: 7pt;
      letter-spacing: 0.12em;
      break-inside: avoid;
    }
  }
`;

function collectFontFaces(): string {
  if (typeof document === "undefined") {
    return "";
  }

  const fontFaceRule = typeof CSSRule !== "undefined" ? CSSRule.FONT_FACE_RULE : 5;
  const faces: string[] = [];
  const seen = new Set<string>();

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null;

    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }

    for (const rule of Array.from(rules ?? [])) {
      if (rule.type === fontFaceRule && !seen.has(rule.cssText)) {
        seen.add(rule.cssText);
        faces.push(rule.cssText);
      }
    }
  }

  return faces.join("\n");
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type DocumentOptions = {
  title: string;
  body: string;
  metaLabel: string;
  dir?: string;
  fontFaces?: string;
  /** Adds a <base> so the in-frame print can resolve relative asset URLs. */
  embedBase?: boolean;
};

/**
 * The exported .html file. `printDocument` feeds the very same document to the
 * browser, so the PDF and the HTML file can never drift apart.
 */
export function buildStandaloneHtml({
  title,
  body,
  metaLabel,
  dir = "ltr",
  fontFaces = "",
  embedBase = false,
}: DocumentOptions): string {
  const direction = dir === "rtl" ? "rtl" : "ltr";
  const base =
    embedBase && typeof window !== "undefined"
      ? `<base href="${escapeHtml(window.location.href)}" />\n`
      : "";

  return `<!doctype html>
<html dir="${direction}" lang="${direction === "rtl" ? "fa" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${base}<title>${escapeHtml(title)}</title>
${fontFaces ? `<style>${fontFaces}</style>\n` : ""}<style>${DOC_CSS}</style>
</head>
<body dir="${direction}">
<main class="page">
<div class="doc-mark"></div>
<div class="doc-meta">${escapeHtml(metaLabel)}</div>
${body}
<footer class="doc-footer">
  <span><strong>Sugoi</strong></span>
  <span>mehran1022.ir</span>
</footer>
</main>
</body>
</html>`;
}

export function downloadText(filename: string, mimeType: string, content: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function copyPlainText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  document.execCommand("copy");
  field.remove();
}

export async function copyRichText(html: string, plain: string): Promise<void> {
  if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      }),
    ]);
    return;
  }

  await copyPlainText(plain);
}

/**
 * Renders the exported HTML document in an isolated frame and prints it.
 * Nothing from the app shell (menus, toolbar, overlays) can leak into the page.
 */
export function printDocument(title: string, body: string, dir: string, metaLabel: string): void {
  if (typeof document === "undefined") {
    return;
  }

  const html = buildStandaloneHtml({
    title,
    body,
    metaLabel,
    dir,
    fontFaces: collectFontFaces(),
    embedBase: true,
  });

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute("tabindex", "-1");
  frame.style.cssText =
    "position:fixed;top:0;left:-12000px;width:794px;height:1123px;border:0;";
  const returnFocus = document.activeElement as HTMLElement | null;
  document.body.appendChild(frame);

  const frameWindow = frame.contentWindow;
  const frameDoc = frame.contentDocument;

  if (!frameWindow || !frameDoc) {
    frame.remove();
    return;
  }

  frameDoc.open();
  frameDoc.write(html);
  frameDoc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      frame.remove();
      returnFocus?.focus?.({ preventScroll: true });
    }, 0);
  };

  frameWindow.addEventListener("afterprint", cleanup, { once: true });

  const run = () => {
    try {
      frameWindow.focus();
      frameWindow.print();
    } catch {
      frame.remove();
      return;
    }

    window.setTimeout(() => {
      if (frame.isConnected) {
        frame.remove();
      }
    }, 60_000);
  };

  const fontsReady = frameDoc.fonts?.ready;

  if (fontsReady) {
    fontsReady
      .then(() => window.setTimeout(run, 80))
      .catch(() => window.setTimeout(run, 80));
  } else {
    window.setTimeout(run, 150);
  }
}