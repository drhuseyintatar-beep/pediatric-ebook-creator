/**
 * E-kitap oluşturma parametreleri ve yardımcılar.
 * (İçerik artık sunucuda yapay zekâ ile üretilir: server/services/contentService.ts)
 */

export interface ContentGenerationParams {
  topic: string;
  language: string;
  style: 'warm' | 'scientific' | 'simple' | 'professional';
  ageGroup: string;
  complexity: 'basic' | 'intermediate' | 'advanced';
  contentLength: 'short' | 'medium' | 'long';
  visualLevel: 'minimal' | 'balanced' | 'rich';
  region: string;
  childName?: string;
}

/**
 * Markdown işaretlerini yok sayarak kelime sayar.
 */
export function calculateWordCount(content: string): number {
  // Remove markdown syntax
  const cleanContent = content
    .replace(/[#*`\[\]()]/g, '')
    .replace(/\n+/g, ' ')
    .trim();

  // Count words
  const words = cleanContent.split(/\s+/).filter((word) => word.length > 0);
  return words.length;
}
