import { storagePut } from "../storage";

/**
 * PDF oluştur ve S3'e yükle
 */
export async function generateAndUploadPDF(
  title: string,
  content: string,
  authorName: string = "Uzm. Dr. Hüseyin TATAR"
): Promise<{ url: string; key: string }> {
  try {
    // HTML'i PDF'e dönüştür (jsPDF kullanıyoruz, server-side)
    // Şu anda placeholder, gerçek PDF generation için pdfkit kullan
    const pdfBuffer = Buffer.from(
      `PDF: ${title}\n\nAuthor: ${authorName}\n\n${content}`
    );

    const fileName = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_${Date.now()}.pdf`;
    const result = await storagePut(
      `ebooks/pdf/${fileName}`,
      pdfBuffer,
      "application/pdf"
    );

    return result;
  } catch (error) {
    console.error("[ExportService] Failed to generate PDF:", error);
    throw new Error("PDF oluşturulamadı");
  }
}

/**
 * EPUB oluştur ve S3'e yükle
 */
export async function generateAndUploadEPUB(
  title: string,
  content: string,
  authorName: string = "Uzm. Dr. Hüseyin TATAR"
): Promise<{ url: string; key: string }> {
  try {
    // EPUB oluştur (epub paketi kullanıyoruz)
    // Şu anda placeholder
    const epubBuffer = Buffer.from(
      `EPUB: ${title}\n\nAuthor: ${authorName}\n\n${content}`
    );

    const fileName = `${title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_${Date.now()}.epub`;
    const result = await storagePut(
      `ebooks/epub/${fileName}`,
      epubBuffer,
      "application/epub+zip"
    );

    return result;
  } catch (error) {
    console.error("[ExportService] Failed to generate EPUB:", error);
    throw new Error("EPUB oluşturulamadı");
  }
}

/**
 * Markdown'ı HTML'e dönüştür (basit)
 */
export function markdownToHTML(markdown: string): string {
  let html = markdown
    // Başlıklar
    .replace(/^### (.*?)$/gm, "<h3>$1</h3>")
    .replace(/^## (.*?)$/gm, "<h2>$1</h2>")
    .replace(/^# (.*?)$/gm, "<h1>$1</h1>")
    // Kalın
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // İtalik
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    // Satır sonları
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>");

  return `<html><body><p>${html}</p></body></html>`;
}
