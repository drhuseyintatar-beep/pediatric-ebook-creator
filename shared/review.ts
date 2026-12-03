/**
 * Hekim onayı, onaylandığı andaki başlık + metnin özetine (SHA-256) bağlanır.
 * Metin ya da başlık bir harf bile değişirse özet değişir ve onay geçersiz olur.
 * Tarayıcıda ve sunucuda aynı sonucu verir (Web Crypto).
 */
export async function reviewHash(title: string, content: string): Promise<string> {
  const normalized = `${title.trim()}\n\u0000\n${content.replace(/\r\n/g, "\n")}`;
  const bytes = new TextEncoder().encode(normalized);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Kitabın onay durumu (sunucudaki kayıt üzerinden). */
export type ReviewStatus = {
  /** Kitap sunucu arşivinde var mı? */
  saved: boolean;
  /** Kayıtlı metin hekimce onaylı mı (ve onaydan sonra değişmemiş mi)? */
  reviewed: boolean;
  reviewedAt: Date | null;
  /** Sunucudaki kayıtlı başlık + metnin özeti; istemci kaydedilmemiş değişiklikleri buna göre anlar. */
  savedHash: string | null;
};
