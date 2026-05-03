import { invokeLLM } from "../_core/llm";
import { BookPromo, EbookData } from "../../shared/types";

/**
 * Gemini AI kullanarak e-kitap için pazarlama tanıtım metinleri oluştur
 */
export async function generatePromo(ebook: EbookData): Promise<BookPromo> {
  const prompt = `
Sen bir pediatri e-kitabının dijital pazarlama uzmanısın.
Aşağıdaki e-kitap için çarpıcı, dikkat çekici, duygusal ve güven verici
bir tanıtım paketi oluştur. Hedef kitle: Türk anneler ve ebeveyler.

KİTAP BİLGİLERİ:
Başlık: "${ebook.title}"
Alt Başlık: "${ebook.subtitle || ''}"
Yazar: "${ebook.authorname}"
Konu: "${ebook.topic}"
Yaş Grubu: "${ebook.ageGroup}"
İçerik Özeti: ${ebook.content.substring(0, 300)}...

GÖREV:
- headline: Max 10 kelime, BÜYÜK DUYGU + ÇÖZÜM vaat eden başlık.
  Örnek tarz: "Artık O Gecelere Son! Bebeğiniz İçin Bilimsel Rehber"
- subheadline: Ana başlığı destekler, merak uyandırır, max 15 kelime
- hook: İlk 2 satır — annenin kalbine dokunan, "Bu tam benim sorunum!" dedirten giriş
- summary: 3-4 cümle — kitabın içeriğini, faydalarını ve güven duygusunu aktarır
- bulletPoints: Kitabın sunduğu 5 somut fayda ("✅ ... öğreneceksiniz" formatında)
- callToAction: Güçlü eylem çağrısı cümlesi
- instagramCaption: Emoji destekli, 150 karakter, hashtag içermeyen Instagram metni
- whatsappText: Kısa, samimi, paylaşılabilir WhatsApp mesajı (3-4 cümle)
- hashtags: 8 adet Türkçe/İngilizce karma hashtag (#BebeSağlığı formatında)

DİL: Türkçe (sıcak, samimi, otoritar ama korkutmayan)
TON: Uzman doktor önerisi gibi güvenilir, anne kalbi gibi sıcak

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
