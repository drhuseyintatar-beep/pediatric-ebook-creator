/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema.js";
export * from "./_core/errors.js";

/**
 * Book Promo - Pazarlama tanıtım metinleri
 */
export interface BookPromo {
  headline: string;          // Çarpıcı ana başlık (max 10 kelime)
  subheadline: string;       // Destekleyici alt başlık (max 15 kelime)
  hook: string;              // İlk 2 satır dikkat çekici giriş cümlesi
  summary: string;           // 3-4 cümlelik özet (ebeveyn odaklı, duygusal)
  bulletPoints: string[];    // 4-5 madde (kitabın faydaları)
  callToAction: string;      // CTA cümlesi
  instagramCaption: string;  // Instagram paylaşım metni (emoji dahil, 150 karakter)
  whatsappText: string;      // WhatsApp için kısa tanıtım mesajı
  hashtags: string[];        // 8-10 Türkçe/İngilizce hashtag
}

/**
 * E-Book Data - E-kitap bilgileri
 */
export interface EbookData {
  title: string;
  subtitle?: string;
  authorname: string;
  content: string;
  topic: string;
  ageGroup: string;
  language: string;
  style: string;
  complexity: string;
  visualLevel: string;
  contentLength: string;
  region: string;
}
