/**
 * E-kitap montajı: sayfalama, içindekiler, tıbbi uyarı ve dil metinleri.
 * Görüntüleyici (client), PDF ve EPUB dışa aktarma (server) aynı fonksiyonu
 * kullanır; böylece içindekiler sayfa numaraları her yerde tutarlıdır.
 */

export const SUPPORTED_LANGUAGES = ["tr", "en", "de", "ar", "fr", "es"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_AUTHOR = "Uzm. Dr. Hüseyin TATAR";

/** Bir sayfaya sığdırılacak yaklaşık en fazla kelime sayısı. */
const MAX_WORDS_PER_PAGE = 450;

interface UiStrings {
  toc: string;
  page: string;
  disclaimerTitle: string;
  disclaimer: string;
}

const STRINGS: Record<SupportedLanguage, UiStrings> = {
  tr: {
    toc: "İçindekiler",
    page: "Sayfa",
    disclaimerTitle: "Önemli Uyarı",
    disclaimer:
      "Bu kitap genel bilgilendirme amaçlıdır; muayene, tanı veya tedavinin yerini tutmaz. Çocuğunuzun sağlığıyla ilgili her karar için çocuk doktorunuza danışın. Yüksek ateş, nefes almada zorluk, bilinç değişikliği, beslenmeyi reddetme veya sizi endişelendiren herhangi bir belirti varsa beklemeden en yakın sağlık kuruluşuna başvurun ya da 112'yi arayın.",
  },
  en: {
    toc: "Table of Contents",
    page: "Page",
    disclaimerTitle: "Important Notice",
    disclaimer:
      "This book is for general information only and does not replace an examination, diagnosis or treatment. Consult your child's doctor about any decision regarding your child's health. If there is high fever, difficulty breathing, a change in consciousness, refusal to feed or any symptom that worries you, seek medical care immediately or call your local emergency number.",
  },
  de: {
    toc: "Inhaltsverzeichnis",
    page: "Seite",
    disclaimerTitle: "Wichtiger Hinweis",
    disclaimer:
      "Dieses Buch dient nur der allgemeinen Information und ersetzt keine Untersuchung, Diagnose oder Behandlung. Besprechen Sie jede Entscheidung zur Gesundheit Ihres Kindes mit Ihrer Kinderärztin oder Ihrem Kinderarzt. Bei hohem Fieber, Atemnot, Bewusstseinsveränderungen, Trinkverweigerung oder anderen beunruhigenden Anzeichen suchen Sie sofort ärztliche Hilfe oder wählen Sie den Notruf.",
  },
  ar: {
    toc: "المحتويات",
    page: "صفحة",
    disclaimerTitle: "تنبيه مهم",
    disclaimer:
      "هذا الكتاب للمعلومات العامة فقط ولا يغني عن الفحص أو التشخيص أو العلاج. استشر طبيب أطفالك في أي قرار يتعلق بصحة طفلك. في حال وجود حرارة مرتفعة أو صعوبة في التنفس أو تغيّر في الوعي أو رفض الرضاعة أو أي عرض يقلقك، توجّه فوراً إلى أقرب مركز صحي أو اتصل برقم الطوارئ.",
  },
  fr: {
    toc: "Table des matières",
    page: "Page",
    disclaimerTitle: "Avertissement important",
    disclaimer:
      "Ce livre est fourni à titre d'information générale et ne remplace ni un examen, ni un diagnostic, ni un traitement. Consultez le médecin de votre enfant pour toute décision concernant sa santé. En cas de forte fièvre, de difficulté à respirer, de trouble de la conscience, de refus de s'alimenter ou de tout symptôme inquiétant, consultez immédiatement ou appelez les urgences.",
  },
  es: {
    toc: "Índice",
    page: "Página",
    disclaimerTitle: "Aviso importante",
    disclaimer:
      "Este libro tiene fines informativos generales y no sustituye la exploración, el diagnóstico ni el tratamiento. Consulte al pediatra de su hijo ante cualquier decisión sobre su salud. Si hay fiebre alta, dificultad para respirar, cambios en el nivel de conciencia, rechazo del alimento o cualquier síntoma que le preocupe, acuda de inmediato a un centro sanitario o llame a emergencias.",
  },
};

export function normalizeLanguage(language: string | undefined): SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(language ?? "")
    ? (language as SupportedLanguage)
    : "tr";
}

export function uiStrings(language: string | undefined): UiStrings {
  return STRINGS[normalizeLanguage(language)];
}

export function isRtl(language: string | undefined): boolean {
  return normalizeLanguage(language) === "ar";
}

export interface BookPage {
  /** Sayfanın başlığı (içindekiler için). Boş olabilir. */
  heading: string;
  /** Başlık düzeyi: 1 = bölüm, 2 = alt bölüm, 0 = başlıksız. */
  level: number;
  /** Sayfanın Markdown içeriği. */
  markdown: string;
  kind: "toc" | "content" | "disclaimer";
}

const HEADING_RE = /^(#{1,2})\s+(.+?)\s*#*\s*$/;
const LEGACY_TOC_RE = /📑|İçindekiler|Table of Contents|^#\s*Contents/i;

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * Eski sürümün içeriğin başına eklediği "📑 İçindekiler ... ---" bloğunu
 * ve tek başına duran yatay çizgileri temizler.
 */
function cleanContent(content: string): string {
  let text = content.replace(/\r\n/g, "\n").trim();

  const firstLine = text.split("\n", 1)[0] ?? "";
  if (LEGACY_TOC_RE.test(firstLine)) {
    const sep = text.search(/\n-{3,}\s*\n/);
    if (sep !== -1) {
      text = text.slice(sep).replace(/^\n-{3,}\s*\n/, "").trim();
    }
  }

  // Yatay çizgiler artık sayfa ayırıcı değil; kaldır.
  return text.replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, "").trim();
}

/** Uzun bir bölümü paragraf sınırlarından bölerek sayfalara ayırır. */
function chunkSection(markdown: string): string[] {
  if (countWords(markdown) <= MAX_WORDS_PER_PAGE) return [markdown];

  const blocks = markdown.split(/\n{2,}/);
  const chunks: string[] = [];
  let current: string[] = [];
  let words = 0;

  for (const block of blocks) {
    const w = countWords(block);
    if (current.length > 0 && words + w > MAX_WORDS_PER_PAGE) {
      chunks.push(current.join("\n\n"));
      current = [];
      words = 0;
    }
    current.push(block);
    words += w;
  }
  if (current.length > 0) chunks.push(current.join("\n\n"));
  return chunks;
}

/** İçeriği H1/H2 başlıklarından bölüp sayfalara ayırır. */
export function splitIntoPages(content: string): BookPage[] {
  const text = cleanContent(content);
  if (!text) return [];

  const sections: { heading: string; level: number; lines: string[] }[] = [];
  let current: { heading: string; level: number; lines: string[] } = {
    heading: "",
    level: 0,
    lines: [],
  };
  let inCodeBlock = false;

  for (const line of text.split("\n")) {
    if (line.trim().startsWith("```")) inCodeBlock = !inCodeBlock;
    const match = !inCodeBlock ? line.match(HEADING_RE) : null;

    if (match) {
      const hasBody = current.lines.some(
        (l) => l.trim() !== "" && !HEADING_RE.test(l)
      );
      if (hasBody) {
        // Önceki bölümün metni var: yeni sayfa başlat.
        sections.push(current);
        current = { heading: match[2].trim(), level: match[1].length, lines: [] };
      } else if (!current.heading) {
        // İlk başlık. (Arka arkaya gelen başlıklar, örn. H1 kitap adı + H2
        // "Giriş", metinsiz sayfa oluşmasın diye aynı sayfada kalır.)
        current.heading = match[2].trim();
        current.level = match[1].length;
      }
    }
    current.lines.push(line);
  }
  if (current.lines.some((l) => l.trim() !== "")) sections.push(current);

  const pages: BookPage[] = [];
  for (const section of sections) {
    const markdown = section.lines.join("\n").trim();
    chunkSection(markdown).forEach((chunk, i) => {
      pages.push({
        heading: i === 0 ? section.heading : "",
        level: i === 0 ? section.level : 0,
        markdown: chunk,
        kind: "content",
      });
    });
  }
  return pages;
}

/**
 * Kitabın tamamını sayfalara dönüştürür:
 * [İçindekiler, ...içerik, Önemli Uyarı]
 */
export function assembleBook(content: string, language: string | undefined): BookPage[] {
  const t = uiStrings(language);
  const contentPages = splitIntoPages(content);

  const disclaimerPage: BookPage = {
    heading: t.disclaimerTitle,
    level: 1,
    markdown: `## ⚠️ ${t.disclaimerTitle}\n\n${t.disclaimer}`,
    kind: "disclaimer",
  };

  const bodyPages = [...contentPages, disclaimerPage];

  // İçindekiler 1. sayfadır; içerik 2. sayfadan başlar.
  const tocLines = [`# 📑 ${t.toc}`, ""];
  // Tek H1 varsa o kitabın adıdır; bu durumda H2'ler ana bölüm sayılır.
  const h1Count = contentPages.filter((p) => p.level === 1).length;
  const topLevel = h1Count > 1 ? 1 : 2;
  bodyPages.forEach((page, index) => {
    if (!page.heading) return;
    const pageNo = index + 2;
    if (page.level <= topLevel) {
      tocLines.push(`- **${page.heading}** — ${t.page} ${pageNo}`);
    } else {
      tocLines.push(`  - ${page.heading} — ${t.page} ${pageNo}`);
    }
  });

  const tocPage: BookPage = {
    heading: t.toc,
    level: 1,
    markdown: tocLines.join("\n"),
    kind: "toc",
  };

  return [tocPage, ...bodyPages];
}
