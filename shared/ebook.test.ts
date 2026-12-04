import { describe, it, expect } from "vitest";
import { assembleBook, splitIntoPages, isRtl, normalizeLanguage } from "./ebook.js";

const SAMPLE = `# Kolik Rehberi
## Giriş
Kolik bebeklerde sık görülür.

## Kolik Nedir?
Açıklama metni.

## Pratik İpuçları
- Bebeği dik tutun
- Sakin bir ortam sağlayın`;

describe("splitIntoPages", () => {
  it("splits on headings even when the model uses no --- separators", () => {
    const pages = splitIntoPages(SAMPLE);
    expect(pages).toHaveLength(3);
    expect(pages[0].heading).toBe("Kolik Rehberi");
    expect(pages[0].markdown).toContain("## Giriş");
    expect(pages[1].heading).toBe("Kolik Nedir?");
    expect(pages[2].heading).toBe("Pratik İpuçları");
  });

  it("removes the legacy prepended table of contents and --- lines", () => {
    const legacy = `# 📑 İçindekiler\n\n**Eski** — Sayfa 1\n\n---\n\n${SAMPLE}\n\n---\n`;
    const pages = splitIntoPages(legacy);
    expect(pages[0].heading).toBe("Kolik Rehberi");
    expect(pages.some((p) => p.markdown.includes("📑"))).toBe(false);
    expect(pages.some((p) => /^---$/m.test(p.markdown))).toBe(false);
  });

  it("splits very long sections into several pages", () => {
    const para = Array.from({ length: 120 }, () => "kelime").join(" ");
    const long = `## Uzun Bölüm\n\n${Array.from({ length: 10 }, () => para).join("\n\n")}`;
    const pages = splitIntoPages(long);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages[0].heading).toBe("Uzun Bölüm");
    expect(pages[1].heading).toBe("");
  });

  it("ignores # inside code blocks", () => {
    const pages = splitIntoPages("## A\nmetin\n```\n# yorum\n```\n");
    expect(pages).toHaveLength(1);
  });
});

describe("assembleBook", () => {
  it("adds a TOC first and a disclaimer last, with correct page numbers", () => {
    const pages = assembleBook(SAMPLE, "tr");
    expect(pages[0].kind).toBe("toc");
    expect(pages[pages.length - 1].kind).toBe("disclaimer");
    expect(pages[0].markdown).toContain("Kolik Rehberi** — Sayfa 2");
    expect(pages[0].markdown).toContain("Pratik İpuçları** — Sayfa 4");
    expect(pages[0].markdown).toContain("Önemli Uyarı** — Sayfa 5");
    expect(pages[pages.length - 1].markdown).toContain("112");
  });

  it("localizes TOC and disclaimer", () => {
    const en = assembleBook("## Sleep\ntext", "en");
    expect(en[0].markdown).toContain("Table of Contents");
    expect(en[0].markdown).toContain("Page 2");
    expect(en[en.length - 1].markdown).toContain("Important Notice");

    const de = assembleBook("## Schlaf\ntext", "de");
    expect(de[0].markdown).toContain("Seite 2");
  });

  it("falls back to Turkish for unknown languages", () => {
    expect(normalizeLanguage("xx")).toBe("tr");
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("tr")).toBe(false);
  });
});
