import { createRequire } from "node:module";
import PDFDocument from "pdfkit";
import JSZip from "jszip";
import { Marked, type Token, type Tokens } from "marked";
import { storagePut } from "../storage.js";
import {
  assembleBook,
  isRtl,
  normalizeLanguage,
  DEFAULT_AUTHOR,
  type BookPage,
} from "../../shared/ebook.js";

const require = createRequire(import.meta.url);

/** Türkçe (ğ, ş, ı, İ), Almanca, Fransızca, İspanyolca ve Arapça glifleri içeren açık lisanslı font. */
const FONTS = {
  regular: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans.ttf"),
  bold: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf"),
  italic: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-Oblique.ttf"),
  boldItalic: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-BoldOblique.ttf"),
};

const COLORS = {
  primary: "#0A2A43",
  secondary: "#5AB9EA",
  accent: "#CFAF6E",
  text: "#1F2937",
  muted: "#6B7280",
};

export interface ExportInput {
  title: string;
  content: string;
  language?: string;
  authorName?: string;
}

const EMOJI_RE = new RegExp("[\\p{Extended_Pictographic}\\u{1F1E6}-\\u{1F1FF}]", "gu");
const EMOJI_JOINERS_RE = new RegExp("[\\u{FE0F}\\u{200D}\\u{20E3}\\u{1F3FB}-\\u{1F3FF}]", "gu");

/** Renkli emoji glifleri PDF fontunda yok; kutucuk görünmemesi için kaldırılır. */
export function stripEmoji(text: string): string {
  return text
    .replace(EMOJI_RE, "")
    .replace(EMOJI_JOINERS_RE, "")
    .replace(/[ \t]{2,}/g, " ");
}

function safeFileName(title: string): string {
  const base = stripEmoji(title)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return base || "e-kitap";
}

// ---------------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------------

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
}

function inlineRuns(tokens: Token[] | undefined, bold = false, italic = false): Run[] {
  if (!tokens) return [];
  const runs: Run[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case "strong":
        runs.push(...inlineRuns((token as Tokens.Strong).tokens, true, italic));
        break;
      case "em":
        runs.push(...inlineRuns((token as Tokens.Em).tokens, bold, true));
        break;
      case "del":
      case "link":
        runs.push(...inlineRuns((token as Tokens.Link).tokens, bold, italic));
        break;
      case "br":
        runs.push({ text: "\n", bold, italic });
        break;
      case "codespan":
        runs.push({ text: (token as Tokens.Codespan).text, bold, italic });
        break;
      case "text": {
        const t = token as Tokens.Text;
        if (t.tokens && t.tokens.length > 0) {
          runs.push(...inlineRuns(t.tokens, bold, italic));
        } else {
          runs.push({ text: decodeEntities(t.text), bold, italic });
        }
        break;
      }
      case "escape":
        runs.push({ text: (token as Tokens.Escape).text, bold, italic });
        break;
      default:
        if ("text" in token && typeof token.text === "string") {
          runs.push({ text: decodeEntities(token.text), bold, italic });
        }
    }
  }
  return runs
    .map((r) => ({ ...r, text: stripEmoji(r.text) }))
    .filter((r) => r.text.length > 0);
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function fontFor(run: { bold: boolean; italic: boolean }): string {
  if (run.bold && run.italic) return "boldItalic";
  if (run.bold) return "bold";
  if (run.italic) return "italic";
  return "regular";
}

type Doc = PDFKit.PDFDocument;

function writeRuns(
  doc: Doc,
  runs: Run[],
  opts: { size: number; color: string; indent?: number; align: "left" | "right" | "justify" }
) {
  // pdfkit, "continued" parçalarının baştaki boşluğunu yutar; boşluğu bir
  // önceki parçanın sonuna taşı. Emoji silinince kalan baştaki boşluğu at.
  runs = runs.map((r) => ({ ...r }));
  for (let i = 1; i < runs.length; i++) {
    const lead = runs[i].text.match(/^\s+/)?.[0];
    if (lead && runs[i].text !== "\n") {
      runs[i - 1].text += lead;
      runs[i].text = runs[i].text.slice(lead.length);
    }
  }
  if (runs[0]) runs[0].text = runs[0].text.replace(/^\s+/, "");
  runs = runs.filter((r) => r.text.length > 0);
  if (runs.length === 0) return;
  const x = doc.page.margins.left + (opts.indent ?? 0);
  const width =
    doc.page.width - doc.page.margins.left - doc.page.margins.right - (opts.indent ?? 0);

  runs.forEach((run, i) => {
    doc
      .font(fontFor(run))
      .fontSize(opts.size)
      .fillColor(opts.color);
    const textOpts = {
      continued: i < runs.length - 1,
      width,
      align: opts.align,
      lineGap: 3,
    };
    if (i === 0) {
      doc.text(run.text, x, doc.y, textOpts);
    } else {
      doc.text(run.text, textOpts);
    }
  });
}

function renderBlocks(doc: Doc, tokens: Token[], rtl: boolean, indent = 0) {
  const align = rtl ? "right" : "left";

  for (const token of tokens) {
    switch (token.type) {
      case "heading": {
        const h = token as Tokens.Heading;
        const size = h.depth === 1 ? 20 : h.depth === 2 ? 16 : 13;
        doc.moveDown(h.depth === 1 ? 0.2 : 0.6);
        writeRuns(
          doc,
          inlineRuns(h.tokens).map((r) => ({ ...r, bold: true })),
          { size, color: COLORS.primary, indent, align }
        );
        if (h.depth <= 2) {
          const y = doc.y + 2;
          doc
            .moveTo(doc.page.margins.left, y)
            .lineTo(doc.page.margins.left + 60, y)
            .lineWidth(2)
            .strokeColor(h.depth === 1 ? COLORS.accent : COLORS.secondary)
            .stroke();
        }
        doc.moveDown(0.6);
        break;
      }
      case "paragraph":
        writeRuns(doc, inlineRuns((token as Tokens.Paragraph).tokens), {
          size: 11,
          color: COLORS.text,
          indent,
          align: rtl ? "right" : "justify",
        });
        doc.moveDown(0.6);
        break;
      case "list": {
        const list = token as Tokens.List;
        list.items.forEach((item, i) => {
          const marker = list.ordered ? `${Number(list.start || 1) + i}. ` : "• ";
          const [first, ...rest] = item.tokens;
          const firstRuns =
            first && (first.type === "text" || first.type === "paragraph")
              ? inlineRuns((first as Tokens.Text).tokens ?? [first])
              : [];
          writeRuns(
            doc,
            [{ text: marker, bold: false, italic: false }, ...firstRuns],
            { size: 11, color: COLORS.text, indent: indent + 12, align }
          );
          const remaining =
            first && (first.type === "text" || first.type === "paragraph")
              ? rest
              : item.tokens;
          if (remaining.length > 0) renderBlocks(doc, remaining, rtl, indent + 24);
          doc.moveDown(0.2);
        });
        doc.moveDown(0.4);
        break;
      }
      case "blockquote":
        renderBlocks(doc, (token as Tokens.Blockquote).tokens, rtl, indent + 16);
        break;
      case "table": {
        const table = token as Tokens.Table;
        const header = table.header.map((c) => stripEmoji(c.text)).join("  |  ");
        writeRuns(doc, [{ text: header, bold: true, italic: false }], {
          size: 10,
          color: COLORS.primary,
          indent,
          align,
        });
        table.rows.forEach((row) => {
          writeRuns(
            doc,
            [{ text: row.map((c) => stripEmoji(c.text)).join("  |  "), bold: false, italic: false }],
            { size: 10, color: COLORS.text, indent, align }
          );
        });
        doc.moveDown(0.6);
        break;
      }
      case "code":
        writeRuns(doc, [{ text: (token as Tokens.Code).text, bold: false, italic: false }], {
          size: 9,
          color: COLORS.muted,
          indent: indent + 8,
          align: "left",
        });
        doc.moveDown(0.6);
        break;
      case "text": {
        const t = token as Tokens.Text;
        writeRuns(doc, inlineRuns(t.tokens ?? [t]), {
          size: 11,
          color: COLORS.text,
          indent,
          align,
        });
        doc.moveDown(0.3);
        break;
      }
      default:
        break; // hr, space, html: yok sayılır (ham HTML bilerek basılmaz)
    }
  }
}

/**
 * pdfkit sağdan sola (bidi) yazımı desteklemez; Arapça PDF'te kelime sırası
 * bozulur. Bu diller için PDF yerine EPUB önerilir.
 */
export function pdfSupported(language: string | undefined): boolean {
  return !isRtl(language);
}

export async function buildPdf(input: ExportInput): Promise<Buffer> {
  const language = normalizeLanguage(input.language);
  if (!pdfSupported(language)) {
    throw new Error("PDF_RTL_UNSUPPORTED");
  }
  const rtl = isRtl(language);
  const author = input.authorName || DEFAULT_AUTHOR;
  const pages = assembleBook(input.content, language);
  const marked = new Marked({ gfm: true });

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 64, bottom: 64, left: 60, right: 60 },
    bufferPages: true,
    info: { Title: stripEmoji(input.title).trim(), Author: author, Producer: "PediBook AI" },
    lang: language,
  });
  doc.registerFont("regular", FONTS.regular);
  doc.registerFont("bold", FONTS.bold);
  doc.registerFont("italic", FONTS.italic);
  doc.registerFont("boldItalic", FONTS.boldItalic);

  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  // Kapak
  const innerWidth = doc.page.width - 120;
  doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.primary);
  doc
    .font("bold")
    .fontSize(28)
    .fillColor("#FFFFFF")
    .text(stripEmoji(input.title).trim(), 60, doc.page.height / 3, {
      width: innerWidth,
      align: "center",
    });
  doc
    .moveTo(doc.page.width / 2 - 40, doc.y + 16)
    .lineTo(doc.page.width / 2 + 40, doc.y + 16)
    .lineWidth(3)
    .strokeColor(COLORS.accent)
    .stroke();
  doc
    .font("regular")
    .fontSize(14)
    .fillColor(COLORS.secondary)
    .text(author, 60, doc.y + 40, { width: innerWidth, align: "center" });

  // İçerik sayfaları — kitap sayfa numaraları görüntüleyiciyle aynı
  pages.forEach((page: BookPage) => {
    doc.addPage();
    renderBlocks(doc, marked.lexer(page.markdown), rtl);
  });

  // Alt bilgi: sayfa numarası (kapak hariç)
  const range = doc.bufferedPageRange();
  for (let i = range.start + 1; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .font("regular")
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(`${i}`, 0, doc.page.height - 40, { width: doc.page.width, align: "center" });
    doc.page.margins.bottom = bottom;
  }

  doc.end();
  return done;
}

// ---------------------------------------------------------------------------
// EPUB 3
// ---------------------------------------------------------------------------

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Markdown → XHTML. LLM'den gelen ham HTML çalıştırılmaz, metin olarak kaçırılır. */
function markdownToXhtml(markdown: string): string {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      html(token) {
        return escapeXml(token.text);
      },
    },
  });
  const html = marked.parse(markdown, { async: false }) as string;
  return html
    .replace(/<(br|hr)>/g, "<$1/>")
    .replace(/<img([^>]*[^/])>/g, "<img$1/>")
    .replace(/&nbsp;/g, "&#160;");
}

function xhtmlPage(title: string, body: string, lang: string, rtl: boolean): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang}" lang="${lang}"${rtl ? ' dir="rtl"' : ""}>
<head>
  <meta charset="UTF-8"/>
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
${body}
</body>
</html>`;
}

const EPUB_CSS = `
body { font-family: serif; line-height: 1.6; color: ${COLORS.text}; margin: 0 1em; }
h1, h2, h3 { color: ${COLORS.primary}; line-height: 1.3; }
h1 { border-bottom: 3px solid ${COLORS.accent}; padding-bottom: .3em; }
h2 { border-bottom: 2px solid ${COLORS.secondary}; padding-bottom: .2em; }
blockquote { border-left: 4px solid ${COLORS.secondary}; margin-left: 0; padding-left: 1em; color: #374151; }
[dir="rtl"] blockquote { border-left: none; border-right: 4px solid ${COLORS.secondary}; padding-left: 0; padding-right: 1em; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #D1D5DB; padding: .3em .5em; }
.cover { text-align: center; margin-top: 30%; }
.cover h1 { border: none; font-size: 2em; }
.cover p { color: ${COLORS.muted}; font-size: 1.2em; }
`;

export async function buildEpub(input: ExportInput): Promise<Buffer> {
  const language = normalizeLanguage(input.language);
  const rtl = isRtl(language);
  const author = input.authorName || DEFAULT_AUTHOR;
  const title = input.title.trim();
  const pages = assembleBook(input.content, language);
  const id = `urn:uuid:${crypto.randomUUID()}`;
  const modified = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

  const zip = new JSZip();
  // EPUB kuralı: mimetype ilk dosya ve sıkıştırılmamış olmalı.
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file(
    "META-INF/container.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  const oebps = zip.folder("OEBPS")!;
  oebps.file("style.css", EPUB_CSS);

  oebps.file(
    "cover.xhtml",
    xhtmlPage(
      title,
      `<section class="cover" epub:type="cover"><h1>${escapeXml(title)}</h1><p>${escapeXml(author)}</p></section>`,
      language,
      rtl
    )
  );

  const chapters = pages.map((page, i) => ({
    file: `page-${String(i + 1).padStart(3, "0")}.xhtml`,
    title: page.heading || `${i + 1}`,
    hasHeading: Boolean(page.heading),
    body: markdownToXhtml(page.markdown),
  }));

  chapters.forEach((ch) => {
    oebps.file(ch.file, xhtmlPage(ch.title, `<section>${ch.body}</section>`, language, rtl));
  });

  const navItems = chapters
    .filter((ch) => ch.hasHeading)
    .map((ch) => `      <li><a href="${ch.file}">${escapeXml(ch.title)}</a></li>`)
    .join("\n");
  oebps.file(
    "nav.xhtml",
    xhtmlPage(
      title,
      `<nav epub:type="toc" id="toc"><h1>${escapeXml(title)}</h1>
    <ol>
${navItems}
    </ol>
  </nav>`,
      language,
      rtl
    )
  );

  const manifest = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="css" href="style.css" media-type="text/css"/>`,
    `<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>`,
    ...chapters.map(
      (ch, i) => `<item id="p${i + 1}" href="${ch.file}" media-type="application/xhtml+xml"/>`
    ),
  ].join("\n    ");
  const spine = [
    `<itemref idref="cover"/>`,
    ...chapters.map((_, i) => `<itemref idref="p${i + 1}"/>`),
  ].join("\n    ");

  oebps.file(
    "content.opf",
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="${language}">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${id}</dc:identifier>
    <dc:title>${escapeXml(title)}</dc:title>
    <dc:creator>${escapeXml(author)}</dc:creator>
    <dc:language>${language}</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifest}
  </manifest>
  <spine${rtl ? ' page-progression-direction="rtl"' : ""}>
    ${spine}
  </spine>
</package>`
  );

  return zip.generateAsync({
    type: "nodebuffer",
    mimeType: "application/epub+zip",
    compression: "DEFLATE",
  });
}

// ---------------------------------------------------------------------------
// Yükleme
// ---------------------------------------------------------------------------

export async function generateAndUploadPDF(
  input: ExportInput,
  userId: number
): Promise<{ url: string; key: string; fileName: string }> {
  if (!pdfSupported(input.language)) {
    throw new Error("Arapça kitaplar için PDF desteklenmiyor; lütfen EPUB indirin.");
  }
  try {
    const buffer = await buildPdf(input);
    const fileName = `${safeFileName(input.title)}.pdf`;
    const result = await storagePut(`ebooks/${userId}/pdf/${fileName}`, buffer, "application/pdf");
    return { ...result, fileName };
  } catch (error) {
    console.error("[ExportService] Failed to generate PDF:", error);
    throw new Error("PDF oluşturulamadı");
  }
}

export async function generateAndUploadEPUB(
  input: ExportInput,
  userId: number
): Promise<{ url: string; key: string; fileName: string }> {
  try {
    const buffer = await buildEpub(input);
    const fileName = `${safeFileName(input.title)}.epub`;
    const result = await storagePut(
      `ebooks/${userId}/epub/${fileName}`,
      buffer,
      "application/epub+zip"
    );
    return { ...result, fileName };
  } catch (error) {
    console.error("[ExportService] Failed to generate EPUB:", error);
    throw new Error("EPUB oluşturulamadı");
  }
}
