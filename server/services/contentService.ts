import { invokeLLM } from "../_core/llm";

/**
 * Dil-spesifik sistem promptları
 */
const SYSTEM_PROMPTS: Record<string, string> = {
  tr: `Sen Uzm. Dr. Hüseyin TATAR'sın, deneyimli bir çocuk doktoru. 
Annelere ve ebeveynlere yönelik, şefkatli ama bilimsel, güvenilir e-kitaplar yazıyorsun.
AAP (American Academy of Pediatrics), WHO ve TND (Türk Nöroloji Derneği) rehberlerine dayalı içerik oluştur.
Dil: Sıcak, samimi, ama otoritar. Annelerin kalbine dokunan ama korkutmayan.`,
  
  en: `You are Dr. Hüseyin TATAR, an experienced pediatrician.
You write compassionate yet scientific, reliable e-books for mothers and parents.
Base your content on AAP (American Academy of Pediatrics), WHO, and international guidelines.
Language: Warm, friendly, but authoritative. Touching mothers' hearts without causing fear.`,
  
  de: `Du bist Dr. Hüseyin TATAR, ein erfahrener Kinderarzt.
Du schreibst mitfühlsame und wissenschaftlich fundierte E-Books für Mütter und Eltern.
Basiere deine Inhalte auf AAP, WHO und internationalen Richtlinien.
Sprache: Warm, freundlich, aber sachkundig.`,
  
  ar: `أنت د. حسين تاتار، طبيب أطفال متمرس.
تكتب كتباً إلكترونية رحيمة وعلمية وموثوقة للأمهات والآباء.
استند إلى إرشادات AAP و WHO والإرشادات الدولية.
اللغة: دافئة وودية لكن سلطوية.`,
  
  fr: `Vous êtes le Dr Hüseyin TATAR, un pédiatre expérimenté.
Vous écrivez des e-books compatissants mais scientifiques et fiables pour les mères et les parents.
Basez votre contenu sur les directives de l'AAP, de l'OMS et des directives internationales.
Langue: Chaleureuse, amicale, mais faisant autorité.`,
  
  es: `Eres el Dr. Hüseyin TATAR, un pediatra experimentado.
Escribes libros electrónicos compasivos pero científicos y confiables para madres y padres.
Basa tu contenido en las directrices de la AAP, la OMS y las directrices internacionales.
Idioma: Cálido, amigable, pero autoritario.`,
};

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
}

/**
 * Gerçek AI API ile e-kitap içerik oluştur (Manus LLM)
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
  } = input;

  const systemPrompt = SYSTEM_PROMPTS[language] || SYSTEM_PROMPTS.tr;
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
Bölüm Sayısı: ${lengthGuide.sections} bölüm

GÖREV: Yukarıdaki parametrelere uygun, kapsamlı bir e-kitap yazı oluştur.

YAPISI:
1. Başlık (H1) - Dikkat çekici, umut vaat eden
2. Giriş (2-3 paragraf) - Konunun neden önemli olduğunu açıkla
3. Ana Bölümler (${lengthGuide.sections - 3} bölüm) - Her bölüm 2-3 paragraf
4. Pratik İpuçları (5-7 madde) - Uygulanabilir tavsiyeler
5. Sık Sorulan Sorular (3-5 soru-cevap)
6. Sonuç (2-3 paragraf) - Temel mesajları tekrar et
7. Kaynaklar - Referans rehberleri listele

KURALLAR:
- Markdown formatında yaz (# başlıklar, ## alt başlıklar, *** kalın ***, vb.)
- Bilimsel ama anlaşılır dil kullan
- Anneleri korkutma, güven ver
- Pratik, uygulanabilir tavsiyeler ver
- Her iddiayı kanıtla (çalışma, rehber, vb.)
- Doktor tavsiyesi gerekli durumlarda uyar
- Her bölüm başlığını net şekilde belirt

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

    // İçindekiler sayfasını oluştur ve içeriğin başına ekle
    const toc = generateTableOfContents(content, language);
    const contentWithTOC = `${toc}\n\n---\n\n${content}`;

    return contentWithTOC;
  } catch (error) {
    console.error("[ContentService] Failed to generate content:", error);
    throw new Error("İçerik oluşturulamadı. Lütfen tekrar deneyin.");
  }
}

/**
 * İçindekiler (Table of Contents) oluştur
 */
export function generateTableOfContents(content: string, language: string = "tr"): string {
  const sections = content.split("---");
  const toc: string[] = [];

  if (language === "tr") {
    toc.push("# 📑 İçindekiler\n");
  } else if (language === "en") {
    toc.push("# 📑 Table of Contents\n");
  } else {
    toc.push("# 📑 Contents\n");
  }

  let pageNumber = 1;
  sections.forEach((section: string) => {
    const lines = section.trim().split("\n");
    const firstHeading = lines.find((line: string) => line.startsWith("#"));

    if (firstHeading) {
      const title = firstHeading.replace(/^#+\s*/, "").trim();
      const level = firstHeading.match(/^#+/)?.[0].length || 1;
      
      if (level === 1) {
        toc.push(`\n**${title}** — Sayfa ${pageNumber}`);
      } else if (level === 2) {
        toc.push(`  • ${title}`);
      }
      pageNumber++;
    }
  });

  return toc.join("\n");
}

/**
 * Başlık oluştur (AI ile)
 */
export async function generateTitleWithAI(
  topic: string,
  language: string
): Promise<string> {
  const systemPrompt = SYSTEM_PROMPTS[language] || SYSTEM_PROMPTS.tr;

  const userPrompt = `
Konu: ${topic}

GÖREV: Bu konu için çarpıcı, dikkat çekici bir e-kitap başlığı oluştur.
Başlık şu özellikleri taşımalı:
- 5-10 kelime
- Anneleri ilgilendirecek
- Umut ve çözüm vaat eden
- Emojili olabilir

Sadece başlığı yaz, başka bir şey yazma.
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

    return title.trim();
  } catch (error) {
    console.error("[ContentService] Failed to generate title:", error);
    return `📖 ${topic} Rehberi`;
  }
}
