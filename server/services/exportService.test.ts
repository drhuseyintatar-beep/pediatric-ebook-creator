import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { buildEpub, buildPdf, stripEmoji } from "./exportService.js";

const content = `# 🌙 Uyku Rehberi\n## Giriş\nŞişli, Çağlayan, İğdır — **kalın** metin.\n\n<script>alert(1)</script>\n\n## İpuçları\n- Sırt üstü yatırın`;

describe("exportService", () => {
  it("builds a real PDF document with the Turkish font embedded", async () => {
    const pdf = await buildPdf({ title: "🌙 Uyku Rehberi", content, language: "tr" });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toContain("DejaVuSans");
    expect(pdf.toString("latin1")).toContain("%%EOF");
  });

  it("builds a valid EPUB container with escaped HTML and a TOC", async () => {
    const epub = await buildEpub({ title: "Uyku Rehberi", content, language: "tr" });
    const zip = await JSZip.loadAsync(epub);
    const names = Object.keys(zip.files);
    expect(names[0]).toBe("mimetype");
    expect(await zip.file("mimetype")!.async("string")).toBe("application/epub+zip");
    expect(names).toContain("OEBPS/content.opf");
    expect(names).toContain("OEBPS/nav.xhtml");
    const pages = await Promise.all(
      names.filter((n) => /page-\d+\.xhtml$/.test(n)).map((n) => zip.file(n)!.async("string"))
    );
    const all = pages.join("\n");
    expect(all).not.toContain("<script>");
    expect(all).toContain("&lt;script&gt;");
    expect(all).toContain("İçindekiler");
    expect(all).toContain("Önemli Uyarı");
  });

  it("marks Arabic EPUBs as right-to-left", async () => {
    const epub = await buildEpub({ title: "نوم", content: "## مقدمة\nنص", language: "ar" });
    const zip = await JSZip.loadAsync(epub);
    expect(await zip.file("OEBPS/content.opf")!.async("string")).toContain('page-progression-direction="rtl"');
    expect(await zip.file("OEBPS/page-001.xhtml")!.async("string")).toContain('dir="rtl"');
  });

  it("strips emoji that the PDF font cannot draw", () => {
    expect(stripEmoji("🌙 Uyku 👶🏻 Rehberi ❤️").trim()).toBe("Uyku Rehberi");
  });
});
