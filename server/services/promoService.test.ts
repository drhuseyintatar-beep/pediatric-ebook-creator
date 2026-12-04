import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generatePromo } from './promoService.js';
import * as llm from '../_core/llm.js';
import { EbookData, BookPromo } from '../../shared/types.js';

// Mock the LLM service
vi.mock('../_core/llm', () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: JSON.stringify({
            headline: 'Daha Huzurlu Gecelere Adım Adım: Bebek Uykusu Rehberi',
            subheadline: 'Uyku sorunlarını çözmek için kanıta dayalı stratejiler',
            hook: 'Gece uyku sorunları anneleri çaresiz bırakır. Ama bilim bize çözüm sunuyor.',
            summary: 'Bu kitap, bebeğinizin uyku düzenini iyileştirmek için pratik ve bilimsel yöntemler sunuyor. Her yaş grubuna uygun stratejiler, adım adım rehberler ve gerçek hayat örnekleriyle yazılmıştır.',
            bulletPoints: [
              '✅ Bebeğinizin uyku döngüsünü anlayacaksınız',
              '✅ Yaş grubuna uygun uyku rutinleri öğreneceksiniz',
              '✅ Gece uyanışlarını azaltmanın yollarını bulacaksınız',
              '✅ Kendi uyku alışkanlıklarınızı iyileştireceksiniz',
              '✅ Doktor tavsiyelerine dayalı pratik çözümler elde edeceksiniz',
            ],
            callToAction: 'Bugün başlayın, rahat geceleri geri kazanın!',
            instagramCaption: 'Bebeğinizin uyku sorunları sizi uykusuz bırakıyor mu? 😴 Bilimsel rehberi keşfet! 📖 #BebeSağlığı #UykuEğitimi',
            whatsappText: 'Merhaba! Bebeğinizin uyku sorunlarını çözmek için harika bir rehber buldum. Doktor tarafından yazılmış, pratik ve etkili yöntemler içeriyor. Seni de tavsiye etmek istiyorum!',
            hashtags: ['#BebeSağlığı', '#UykuEğitimi', '#PediatrikRehber', '#AnneBabaDesteği', '#SağlıklıBebekUyku', '#ParentingTips', '#ChildHealth', '#BabyWellness'],
          }),
        },
      },
    ],
  })),
}));

describe('PromoService', () => {
  const mockEbookData: EbookData = {
    title: 'Bebeğinizin Uyku Sorunları',
    subtitle: 'Bilimsel Rehber',
    authorname: 'Uzm. Dr. Hüseyin TATAR',
    content: 'Bu kitap bebeğinizin uyku sorunlarını çözmek için...',
    topic: 'Uyku Eğitimi',
    ageGroup: '0-1',
    language: 'tr',
    style: 'warm',
    complexity: 'intermediate',
    visualLevel: 'balanced',
    contentLength: 'medium',
    region: 'tr',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should generate a valid BookPromo object', async () => {
    const result = await generatePromo(mockEbookData);

    expect(result).toBeDefined();
    expect(result).toHaveProperty('headline');
    expect(result).toHaveProperty('subheadline');
    expect(result).toHaveProperty('hook');
    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('bulletPoints');
    expect(result).toHaveProperty('callToAction');
    expect(result).toHaveProperty('instagramCaption');
    expect(result).toHaveProperty('whatsappText');
    expect(result).toHaveProperty('hashtags');
  });

  it('should have correct data types for all fields', async () => {
    const result = await generatePromo(mockEbookData);

    expect(typeof result.headline).toBe('string');
    expect(typeof result.subheadline).toBe('string');
    expect(typeof result.hook).toBe('string');
    expect(typeof result.summary).toBe('string');
    expect(Array.isArray(result.bulletPoints)).toBe(true);
    expect(typeof result.callToAction).toBe('string');
    expect(typeof result.instagramCaption).toBe('string');
    expect(typeof result.whatsappText).toBe('string');
    expect(Array.isArray(result.hashtags)).toBe(true);
  });

  it('should have non-empty strings for all text fields', async () => {
    const result = await generatePromo(mockEbookData);

    expect(result.headline.length).toBeGreaterThan(0);
    expect(result.subheadline.length).toBeGreaterThan(0);
    expect(result.hook.length).toBeGreaterThan(0);
    expect(result.summary.length).toBeGreaterThan(0);
    expect(result.callToAction.length).toBeGreaterThan(0);
    expect(result.instagramCaption.length).toBeGreaterThan(0);
    expect(result.whatsappText.length).toBeGreaterThan(0);
  });

  it('should have at least 4 bullet points', async () => {
    const result = await generatePromo(mockEbookData);

    expect(result.bulletPoints.length).toBeGreaterThanOrEqual(4);
    expect(result.bulletPoints.length).toBeLessThanOrEqual(5);
  });

  it('should have at least 8 hashtags', async () => {
    const result = await generatePromo(mockEbookData);

    expect(result.hashtags.length).toBeGreaterThanOrEqual(8);
    expect(result.hashtags.length).toBeLessThanOrEqual(10);
  });

  it('should have hashtags starting with #', async () => {
    const result = await generatePromo(mockEbookData);

    result.hashtags.forEach((tag) => {
      expect(tag.startsWith('#')).toBe(true);
    });
  });

  it('should have Instagram caption under 150 characters', async () => {
    const result = await generatePromo(mockEbookData);

    expect(result.instagramCaption.length).toBeLessThanOrEqual(150);
  });

  it('writes the promo in the book language and forbids guaranteed-outcome claims', async () => {
    await generatePromo({ ...mockEbookData, language: 'de' });
    const call = vi.mocked(llm.invokeLLM).mock.calls.at(-1)![0];
    const prompt = String(call.messages[1].content);
    expect(prompt).toContain('Deutsch');
    expect(prompt).toContain('garanti');
    expect(prompt).not.toContain('Artık O Gecelere Son');
  });
});
