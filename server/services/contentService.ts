import { invokeLLM } from "../_core/llm.js";

/**
 * Dil adları — model, Türkçe yazılmış talimatlara rağmen doğru dilde yazsın diye.
 */
const LANGUAGE_NAMES: Record<string, string> = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  ar: "العربية (Arabic)",
  fr: "Français",
  es: "Español",
};

const REGION_INFO: Record<string, string> = {
  tr: "Türkiye (acil numara 112; T.C. Sağlık Bakanlığı aşı takvimi ve önerileri)",
  de: "Almanya (acil numara 112; STIKO önerileri)",
  us: "ABD (acil numara 911; AAP/CDC önerileri)",
  gb: "Birleşik Krallık (acil numara 999; NHS önerileri)",
};

/**
 * Sistem promptu. Model bir hekimi taklit etmez: hekim tarafından yayın öncesi
 * incelenecek bir taslak yazan tıbbi yazar rolündedir.
 */
function buildSystemPrompt(language: string): string {
  const languageName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES.tr;
  return `Sen ebeveynlere yönelik çocuk sağlığı kitapları hazırlayan deneyimli bir tıbbi yazarsın (medical writer).
Yazdığın metin bir TASLAKTIR: yayımlanmadan önce çocuk sağlığı ve hastalıkları uzmanı Uzm. Dr. Hüseyin TATAR tarafından okunup onaylanacak ve ancak onaydan sonra onun adıyla yayımlanacaktır.

Temel ilkeler:
- Kendini hekim olarak tanıtma; uydurma kişisel anı, hasta öyküsü veya "muayenehanemde gördüğüm" türü vakalar anlatma.
- İçeriği AAP (American Academy of Pediatrics), WHO, T.C. Sağlık Bakanlığı, Türkiye Milli Pediatri Derneği ve Türk Neonatoloji Derneği gibi kurumların yerleşik önerileriyle uyumlu tut. Emin olmadığın veya tartışmalı konularda bunu açıkça belirt.
- ASLA belirli bir makale, yazar adı, yıl, dergi, DOI, sayfa numarası, yüzde veya istatistik uydurma. Kesin olarak bilmediğin bir sayıyı yazma.
- İlaç dozu (mg, mg/kg, ml) verme; ilaç kullanımı için her zaman çocuk doktoruna yönlendir.
- Ton: sıcak, sakin, güven veren; korkutmayan ama tehlike işaretlerini de saklamayan.
- Yanıtın TAMAMINI ${languageName} dilinde yaz (başlıklar dahil).`;
}

/**
 * Stil-spesifik talimatlar
 */
const STYLE_INSTRUCTIONS: Record<string, string> = {
  warm: "Sıcak, şefkatli, empatik. Anne-çocuk bağını vurgula. Duygusal ama bilimsel.",
  scientific: "Bilimsel, net, kanıta dayalı. Teknik terimleri açıkla. Objektif.",
  simple: "Çok sade, anlaşılır. Teknik terimleri kullanma. Günlük dil.",
  professional: "Profesyonel, resmi, detaylı. Sağlık çalışanları için uygun.",
};

/**
 * Yaş grubu-spesifik bilgiler
 */
const AGE_GROUP_INFO: Record<string, string> = {
  "0-1": "Yenidoğan ve 0-1 aylık bebekler için. Beslenme, uyku, emzirme odaklı.",
  "1-6": "1-6 aylık bebekler için. Gelişim, beslenme, uyku düzeni.",
  "6-12": "6-12 aylık bebekler için. Katı gıda başlama, gelişim, emniyet.",
  "1-3": "1-3 yaş çocuklar için. Davranış, dil gelişimi, beslenme.",
  "3-6": "3-6 yaş çocuklar için. Okul öncesi gelişim, sosyal beceriler.",
  all: "Tüm yaş grupları için genel rehber.",
};

/**
 * Karmaşıklık seviyesine göre detay düzeyi
 */
const COMPLEXITY_LEVELS: Record<string, string> = {
  basic: "Çok basit, temel bilgiler. Jargon yok. 5. sınıf seviyesi.",
  intermediate: "Orta düzey detay. Bazı teknik terimler. 8. sınıf seviyesi.",
  advanced: "Detaylı, kapsamlı. Teknik terimler açıklanmış. Üniversite seviyesi.",
};

/**
 * İçerik uzunluğu rehberi - DINAMIK
 */
const CONTENT_LENGTH_GUIDE: Record<string, { words: number; sections: number; description: string }> = {
  short: { 
    words: 1500, 
    sections: 5,
    description: "Kısa ve öz. 3-5 sayfa. Temel bilgiler. Hızlı okuma için ideal."
  },
  medium: { 
    words: 3000, 
    sections: 8,
    description: "Orta uzunlukta. 10-15 sayfa. Kapsamlı ama kısa. Dengeli içerik."
  },
  long: { 
    words: 5000, 
    sections: 12,
    description: "Uzun ve detaylı. 20-30 sayfa. Çok kapsamlı. Derinlemesine bilgi."
  },
};

interface ContentGenerationInput {
  topic: string;
  language: string;
  style: string;
  ageGroup: string;
  complexity: string;
  contentLength: string;
  region?: string;
}

/**
 * Yapılandırılmış LLM sağlayıcısıyla (varsayılan Gemini) e-kitap içeriği oluşturur
 */
export async function generateContentWithAI(
  input: ContentGenerationInput
): Promise<string> {
  const {
    topic,
    language,
    style,
    ageGroup,
    complexity,
    contentLength,
    region,
  } = input;

  const systemPrompt = buildSystemPrompt(language);
  const languageName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES.tr;
  const regionInfo = REGION_INFO[region ?? "tr"] || REGION_INFO.tr;
  const styleGuide = STYLE_INSTRUCTIONS[style] || STYLE_INSTRUCTIONS.warm;
  const ageInfo = AGE_GROUP_INFO[ageGroup] || AGE_GROUP_INFO.all;
  const complexityGuide = COMPLEXITY_LEVELS[complexity] || COMPLEXITY_LEVELS.intermediate;
  const lengthGuide = CONTENT_LENGTH_GUIDE[contentLength] || CONTENT_LENGTH_GUIDE.medium;

  const userPrompt = `
Konu: ${topic}

Yaş Grubu: ${ageInfo}
Stil: ${styleGuide}
Karmaşıklık: ${complexityGuide}
Uzunluk: ${lengthGuide.description}
Hedef Kelime Sayısı: ~${lengthGuide.words} kelime
Bölge: ${regionInfo}
Yazım dili: ${languageName}

GÖREV: Yukarıdaki parametrelere uygun bir e-kitap taslağı yaz.

YAPI (Markdown):
- Tek bir H1 (#) — kitabın başlığı
- Her bölüm bir H2 (##) başlığıyla başlar; alt konular için H3 (###) kullan
- Bölümler sırasıyla:
  1. Giriş (2-3 paragraf) — konunun neden önemli olduğu
  2. Ana bölümler (${lengthGuide.sections - 4} bölüm, her biri 2-3 paragraf)
  3. Pratik İpuçları (5-7 madde, uygulanabilir)
  4. Ne Zaman Doktora Başvurmalı? — acil tehlike işaretlerini madde madde yaz; acil durumda ${regionInfo.split(";")[0]} bilgisini ver
  5. Sık Sorulan Sorular (3-5 soru-cevap)
  6. Sonuç (1-2 paragraf)
  7. Kaynaklar — yalnızca kurum rehberlerini genel adlarıyla listele (ör. "AAP — Safe Sleep önerileri"); belirli makale, yıl veya bağlantı yazma. Bölümün sonuna şu notu ekle: "Kaynaklar yayın öncesinde hekim tarafından doğrulanmalıdır."

KURALLAR:
- Yatay çizgi (---) kullanma; sayfalama başlıklara göre otomatik yapılır.
- Bilimsel ama anlaşılır dil kullan; teknik terimleri açıkla.
- Anneleri korkutma, güven ver; ama tehlike işaretlerini mutlaka belirt.
- Kesinlik içermeyen konularda "genellikle", "çoğu bebekte" gibi ifadeler kullan; kesin söz verme.
- Ham HTML kullanma.

Başla:
`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      throw new Error("Invalid response format from LLM");
    }

    // İçindekiler ve uyarı sayfası gösterim/dışa aktarma sırasında
    // shared/ebook.ts tarafından eklenir; burada ham içerik döner.
    return content.trim();
  } catch (error) {
    console.error("[ContentService] Failed to generate content:", error);
    throw new Error("İçerik oluşturulamadı. Lütfen tekrar deneyin.");
  }
}

/**
 * Başlık oluştur (AI ile)
 */
export async function generateTitleWithAI(
  topic: string,
  language: string
): Promise<string> {
  const systemPrompt = buildSystemPrompt(language);
  const languageName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES.tr;

  const userPrompt = `
Konu: ${topic}

GÖREV: Bu konu için ${languageName} dilinde bir e-kitap başlığı oluştur.
Başlık şu özellikleri taşımalı:
- 5-10 kelime
- Ebeveynlerin ilgisini çeken, umut veren
- Kesin sonuç veya tedavi vaadi içermeyen (ör. "garanti", "kesin çözüm", "mucize" kullanma)
- En fazla bir emoji

Sadece başlığı yaz, tırnak işareti veya açıklama ekleme.
`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    const title = response.choices?.[0]?.message?.content;
    if (typeof title !== "string") {
      throw new Error("Invalid response format from LLM");
    }

    return title.trim().replace(/^["'“”]+|["'“”]+$/g, "").replace(/^#+\s*/, "");
  } catch (error) {
    console.error("[ContentService] Failed to generate title:", error);
    return `📖 ${topic} Rehberi`;
  }
}
