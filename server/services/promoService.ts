import { invokeLLM } from "../_core/llm.js";
import { BookPromo, EbookData } from "../../shared/types.js";

const PROMO_LANGUAGES: Record<string, string> = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  ar: "العربية (Arabic)",
  fr: "Français",
  es: "Español",
};

/**
 * Gemini AI kullanarak e-kitap için pazarlama tanıtım metinleri oluştur
 */
export async function generatePromo(ebook: EbookData): Promise<BookPromo> {
  const languageName = PROMO_LANGUAGES[ebook.language] || PROMO_LANGUAGES.tr;
  const prompt = `
Sen bir pediatri e-kitabının dijital pazarlama uzmanısın.
Aşağıdaki e-kitap için çarpıcı, dikkat çekici, duygusal ve güven verici
bir tanıtım paketi oluştur. Hedef kitle: ${languageName} konuşan anneler ve ebeveynler.

KİTAP BİLGİLERİ:
Başlık: "${ebook.title}"
Alt Başlık: "${ebook.subtitle || ''}"
Yazar: "${ebook.authorname}"
Konu: "${ebook.topic}"
Yaş Grubu: "${ebook.ageGroup}"
İçerik Özeti: ${ebook.content.substring(0, 300)}...

GÖREV:
- headline: Max 10 kelime, duygusal ama dürüst; umut veren başlık.
  Örnek tarz: "Daha Huzurlu Gecelere Adım Adım: Bebek Uykusu Rehberi"
- subheadline: Ana başlığı destekler, merak uyandırır, max 15 kelime
- hook: İlk 2 satır — annenin kalbine dokunan, "Bu tam benim sorunum!" dedirten giriş
- summary: 3-4 cümle — kitabın içeriğini, faydalarını ve güven duygusunu aktarır
- bulletPoints: Kitabın sunduğu 5 somut fayda ("✅ ... öğreneceksiniz" formatında)
- callToAction: Güçlü eylem çağrısı cümlesi
- instagramCaption: Emoji destekli, 150 karakter, hashtag içermeyen Instagram metni
- whatsappText: Kısa, samimi, paylaşılabilir WhatsApp mesajı (3-4 cümle)
- hashtags: 8 adet hashtag (kitabın dilinde, birkaç tanesi İngilizce olabilir)

DİL: Tüm metinleri ${languageName} dilinde yaz.
TON: Sıcak, samimi, güven veren; korkutmayan.

SAĞLIK TANITIMI KURALLARI (mutlaka uy):
- Kesin sonuç, iyileşme veya tedavi vaadi verme ("son!", "garanti", "kesin çözüm", "mucize", "%100" gibi ifadeler yok).
- Hastalık korkusu üzerinden satış yapma; ebeveyni suçlayan veya kaygılandıran dil kullanma.
- Başka hekim, kurum veya ürünle karşılaştırma ya da üstünlük iddiası yapma.
- Kitabı muayene veya tedavinin yerine koyma; gerektiğinde "çocuk doktorunuza danışın" mesajını koru.
- Hasta yorumu, referans veya "binlerce anne denedi" türü uydurma sosyal kanıt yazma.

JSON formatında cevap ver.
`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "Sen bir pediatri e-kitabı pazarlama uzmanısın. JSON formatında çıktı üret.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "book_promo",
        strict: true,
        schema: {
          type: "object",
          properties: {
            headline: { type: "string" },
            subheadline: { type: "string" },
            hook: { type: "string" },
            summary: { type: "string" },
            bulletPoints: {
              type: "array",
              items: { type: "string" },
              minItems: 4,
              maxItems: 5,
            },
            callToAction: { type: "string" },
            instagramCaption: { type: "string" },
            whatsappText: { type: "string" },
            hashtags: {
              type: "array",
              items: { type: "string" },
              minItems: 8,
              maxItems: 10,
            },
          },
          required: [
            "headline",
            "subheadline",
            "hook",
            "summary",
            "bulletPoints",
            "callToAction",
            "instagramCaption",
            "whatsappText",
            "hashtags",
          ],
          additionalProperties: false,
        },
      },
    },
  });

  try {
    // Extract JSON from response
    const messageContent = response.choices?.[0]?.message?.content;
    const content = typeof messageContent === 'string' ? messageContent : JSON.stringify(messageContent);
    const parsed = JSON.parse(content);
    return parsed as BookPromo;
  } catch (error) {
    console.error("[PromoService] Failed to parse LLM response:", error);
    throw new Error("Tanıtım metinleri oluşturulamadı. Lütfen tekrar deneyin.");
  }
}
