/**
 * E-Book Content Generator Utilities
 * Generates structured e-book content based on user parameters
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
 * Generates the copyright page content
 */
export function generateCopyrightPage(language: string): string {
  const copyrightTexts: Record<string, string> = {
    tr: `# Künye Sayfası

**Copyright © 2026 Uzm. Dr. Hüseyin TATAR**

Tüm hakları saklıdır. Bu kitabın hiçbir bölümü yayıncının izni olmadan çoğaltılamaz, kopyalanamaz veya dağıtılamaz.

---

**Yayın Tarihi**: 2026

**Yayıncı**: PediBook AI

**Dil**: Türkçe`,
    en: `# Copyright Page

**Copyright © 2026 Uzm. Dr. Hüseyin TATAR**

All rights reserved. No part of this book may be reproduced, copied, or distributed without the publisher's permission.

---

**Publication Date**: 2026

**Publisher**: PediBook AI

**Language**: English`,
  };

  return copyrightTexts[language] || copyrightTexts['tr'];
}

/**
 * Generates the acknowledgments page (fixed text)
 */
export function generateAcknowledgments(language: string): string {
  const acknowledgmentTexts: Record<string, string> = {
    tr: `# Teşekkür

Bu eserin her satırında, bir ömrü sabırla dokuyan eşsiz bir şefkatin izi vardır. Hayata gözlerimi açtığım andan itibaren varlığıyla yolumu aydınlatan, sevgisiyle bana en büyük gücü veren canım anneme sonsuz teşekkürlerimi sunarım. Bu başarı, onun bana aşıladığı sarsılmaz inancın bir meyvesidir. 

Onun şahsında, yüreği merhamet ve fedakarlıkla çarpan tüm annelere... Dünyayı şefkatle ayakta tutan, uykusuz gecelerini evlatlarının geleceğine feda eden o devasa yüreklere minnettarım. İlk nefesten en büyük başarıya kadar her adımda sizin sessiz ama güçlü emeğiniz var.`,
    en: `# Acknowledgments

In every line of this work, there is the trace of a unique compassion that has woven a lifetime patiently. From the moment I opened my eyes to life, I extend my infinite gratitude to my dear mother, whose presence has illuminated my path and whose love has given me the greatest strength. This success is the fruit of the unshakeable faith she instilled in me.

In her person, to all mothers whose hearts beat with mercy and dedication... I am grateful to those vast hearts that hold the world together with compassion, who sacrifice their sleepless nights for their children's futures. From the first breath to the greatest achievement, your silent but powerful effort is there at every step.`,
  };

  return acknowledgmentTexts[language] || acknowledgmentTexts['tr'];
}

/**
 * Generates the author biography
 */
export function generateAuthorBio(language: string): string {
  const bioTexts: Record<string, string> = {
    tr: `# Yazar Hakkında

## Uzm. Dr. Hüseyin TATAR

Çocuk sağlığı ve yenidoğan alanında uzman olan Dr. Hüseyin TATAR, 25 yıllık klinik tecrübesi ve akademik derinliğiyle pediatrik sağlık alanında öncü çalışmalar yürütmektedir. 

Dr. TATAR, yapay zeka teknolojisine hakim bir profesyonel olarak, NeoLogicAI, NeonatalVentAI ve BiliScanProAI gibi yenilikçi projelerde yer almıştır. Tıbbi bilgi ve teknolojinin kesişim noktasında, annelerin ve sağlık profesyonellerinin hayatını kolaylaştıran çözümler geliştirmeye adanmıştır.

**Felsefesi**: "Sadece hastalıkları değil, çocukların geleceğini inşa ediyoruz"

### İletişim Bilgileri

- **Web**: [drhuseyintatar.com](https://drhuseyintatar.com)
- **Kurum**: Pediatrik Sağlık Merkezi
- **E-posta**: [info@drhuseyintatar.com](mailto:info@drhuseyintatar.com)`,
    en: `# About the Author

## Uzm. Dr. Hüseyin TATAR

Dr. Hüseyin TATAR is a specialist in child health and neonatology with 25 years of clinical experience and academic depth, conducting pioneering work in the field of pediatric health. 

As a professional proficient in artificial intelligence technology, Dr. TATAR has been involved in innovative projects such as NeoLogicAI, NeonatalVentAI, and BiliScanProAI. At the intersection of medical knowledge and technology, he is dedicated to developing solutions that make life easier for mothers and healthcare professionals.

**Philosophy**: "We are not just treating diseases, we are building children's futures"

### Contact Information

- **Web**: [drhuseyintatar.com](https://drhuseyintatar.com)
- **Institution**: Pediatric Health Center
- **Email**: [info@drhuseyintatar.com](mailto:info@drhuseyintatar.com)`,
  };

  return bioTexts[language] || bioTexts['tr'];
}

/**
 * Generates the introduction section
 */
export function generateIntroduction(
  params: ContentGenerationParams,
  topic: string
): string {
  const styleGuides: Record<string, string> = {
    warm: 'Sıcak, şefkatli ve rahatlatıcı bir ton kullanarak yazınız.',
    scientific: 'Bilimsel, net ve kanıt-tabanlı bir ton kullanarak yazınız.',
    simple: 'Çok basit, teknik terim olmayan ve herkesin anlayabileceği bir ton kullanarak yazınız.',
    professional: 'Profesyonel, rehber formatında ve madde madde yapılandırılmış bir ton kullanarak yazınız.',
  };

  const childReference = params.childName
    ? `${params.childName}'ın`
    : 'Bebeğinizin';

  return `# Giriş: ${topic}

Bu rehberde, ${childReference} sağlığı ve gelişimi hakkında önemli bilgiler bulacaksınız. ${topic} konusu, birçok ebeveynin karşılaştığı yaygın bir durumdur ve bu kitap, size bu konuda bilimsel temelli, pratik ve uygulanabilir bilgiler sunmak amacıyla hazırlanmıştır.

${styleGuides[params.style]}

Bu rehber, Amerikan Pediatri Akademisi (AAP), Dünya Sağlık Örgütü (WHO) ve Türk Neonatoloji Derneği (TND) tarafından yayınlanan rehberlere dayalı olarak hazırlanmıştır.`;
}

/**
 * Generates placeholder content sections
 */
export function generateContentSections(
  params: ContentGenerationParams,
  topic: string
): string {
  const sectionCount = params.contentLength === 'short' ? 3 : params.contentLength === 'medium' ? 4 : 5;
  const sections: string[] = [];

  for (let i = 1; i <= sectionCount; i++) {
    sections.push(`## Bölüm ${i}: ${topic} Hakkında Temel Bilgiler

Bu bölümde, ${topic} konusunun temel yönlerini ele alacağız. 

${
  params.visualLevel !== 'minimal'
    ? `
### 📊 Görsel Öğe ${i}

**Animasyonlu İnfografik**: Bu bölümde, ${topic} ile ilgili bir animasyonlu infografik yer almaktadır. 
Infografik, konunun temel mekanizmasını adım adım göstermektedir.

**Etkileşim**: Grafiğin üzerine tıklayarak detayları görebilir, kaydırarak farklı aşamaları inceleyebilirsiniz.
`
    : ''
}

### Pratik Bilgiler

- Madde 1: ${topic} ile ilgili pratik bilgi
- Madde 2: ${topic} ile ilgili pratik bilgi
- Madde 3: ${topic} ile ilgili pratik bilgi

### Ne Zaman Doktora Başvurmalısınız?

${topic} konusunda endişeleniyorsanız, aşağıdaki durumlarda doktora başvurmanız önerilir:

- Belirti 1
- Belirti 2
- Belirti 3
`);
  }

  return sections.join('\n\n---\n\n');
}

/**
 * Generates the conclusion section
 */
export function generateConclusion(
  params: ContentGenerationParams,
  topic: string
): string {
  const childReference = params.childName ? `${params.childName}` : 'Bebeğiniz';

  return `# Son Söz: ${topic} Hakkında Özet

## Özet

${topic} konusu, birçok ebeveynin karşılaştığı önemli bir durumdur. Bu rehberde sunulan bilgiler, size bu konuda daha bilinçli kararlar almanıza ve ${childReference}'ın sağlığını daha iyi yönetmenize yardımcı olmak amacıyla hazırlanmıştır.

Unutmayınız ki, her çocuk farklıdır ve bu rehberde sunulan bilgiler genel rehberlik niteliğindedir. Özel durumlar için lütfen çocuk doktorunuza danışınız.

## Altın Öneriler

1. **Sabırlı Olun**: ${topic} konusunda acele etmeyin. Her çocuk kendi hızında gelişir.

2. **Doktor ile İletişim Kurun**: Endişelendiğiniz herhangi bir durumda, doktor ile iletişim kurmaktan çekinmeyin.

3. **Bilgi Kaynaklarına Güvenin**: Bilgi alırken, güvenilir tıbbi kaynakları tercih edin.

4. **Kendinize Bakın**: Bebeğinizin sağlığı önemli olduğu kadar, sizin de ruh sağlığınız önemlidir. Gerektiğinde destek alınız.

---

**Yazı Tarihi**: 2026
**Yazar**: Uzm. Dr. Hüseyin TATAR`;
}

/**
 * Generates complete e-book content
 */
export function generateEbookContent(
  params: ContentGenerationParams,
  topic: string
): string {
  const sections = [
    generateCopyrightPage(params.language),
    generateAcknowledgments(params.language),
    `# ${topic}`,
    generateIntroduction(params, topic),
    generateContentSections(params, topic),
    generateConclusion(params, topic),
    generateAuthorBio(params.language),
  ];

  return sections.join('\n\n---\n\n');
}

/**
 * Calculates word count from markdown content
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

/**
 * Generates a book title from topic and parameters
 */
export function generateBookTitle(topic: string, params: ContentGenerationParams): string {
  const styleEmojis: Record<string, string> = {
    warm: '💗',
    scientific: '🔬',
    simple: '✨',
    professional: '📋',
  };

  return `${topic} ${styleEmojis[params.style]} ${params.style === 'warm' ? 'Sıcak' : params.style === 'scientific' ? 'Bilimsel' : params.style === 'simple' ? 'Sade' : 'Profesyonel'} →`;
}
