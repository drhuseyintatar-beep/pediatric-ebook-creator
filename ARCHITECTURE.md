# PediBook AI — Uygulama Mimarisi ve Teknik Tasarım

## 1. Sistem Genel Bakışı

PediBook AI, çocuk doktoru Uzm. Dr. Hüseyin TATAR tarafından imzalanan, annelere yönelik AI destekli e-kitap oluşturma platformudur. Uygulama, kullanıcıların seçtiği parametrelere (dil, tarz, yaş grubu, görsel seviye, yazı uzunluğu, karmaşıklık) göre bilimsel temelli, şefkatli ve etkileşimli e-kitaplar oluşturmasını sağlar.

---

## 2. Veri Modeli ve Yapısı

### 2.1 Kitap Veri Modeli (TypeScript Interface)

```typescript
interface ArchivedBook {
  id: string;                    // UUID (crypto.randomUUID())
  title: string;                 // Kitap başlığı
  topic: string;                 // Konu (örn. "Kolik", "Emzirme")
  ageGroup: string;              // Hedef yaş grubu
  language: string;              // Dil kodu (tr, en, de, ar, fr, es)
  style: string;                 // Tarz (warm, scientific, simple, professional)
  complexity: string;            // Karmaşıklık (basic, intermediate, advanced)
  visualLevel: string;           // Görsel seviyesi (minimal, balanced, rich)
  contentLength: string;         // Yazı uzunluğu (short, medium, long)
  region: string;                // Bölge/Lokalizasyon
  childName?: string;            // Opsiyonel: Çocuk adı
  createdAt: string;             // ISO 8601 tarih
  content: string;               // Kitabın tam HTML/Markdown içeriği
  wordCount: number;             // İçerikteki kelime sayısı
  sections: BookSection[];       // Kitap bölümleri
}

interface BookSection {
  id: string;
  title: string;
  content: string;               // Markdown/HTML
  mediaElements: MediaElement[]; // İnfografik, animasyon, vb.
  order: number;
}

interface MediaElement {
  id: string;
  type: 'infographic' | 'rich-media' | 'cinemagraph' | 'dynamic-illustration';
  title: string;
  description: string;
  embedCode?: string;            // SVG, HTML, iframe
  imageUrl?: string;
  animationConfig?: AnimationConfig;
}

interface AnimationConfig {
  duration: number;              // ms
  loop: boolean;
  delay: number;                 // ms
  easing: string;                // ease-in-out, linear, vb.
}
```

### 2.2 Filtre Parametreleri

Kullanıcı dashboard'ında seçilebilecek parametreler:

| Kategori | Seçenekler | Açıklama |
|----------|-----------|----------|
| **Dil** | Türkçe, İngilizce, Almanca, Arapça, Fransızca, İspanyolca | Tüm içerik seçilen dile çevrilir |
| **Tarz** | Sıcak & Şefkatli, Bilimsel & Net, Çok Sade, Profesyonel | Yazı tonu ve sunum şekli |
| **Yaş Grubu** | 0-1 ay, 1-6 ay, 6-12 ay, 1-3 yaş, 3-6 yaş, Tüm yaşlar | Hedef kitle |
| **Görsel Seviye** | Minimal, Dengeli, Zengin | Medya yoğunluğu |
| **Yazı Uzunluğu** | Kısa (~12 s.), Orta (~18 s.), Uzun (~28 s.) | İçerik hacmi |
| **Karmaşıklık** | Basit, Orta, İleri | Teknik terim yoğunluğu |
| **Bölge** | Türkiye, Almanya, İngiltere, ABD, Evrensel | Kültürel bağlam |
| **Çocuk Adı** | Metin input (opsiyonel) | Kişiselleştirme |

---

## 3. Bileşen Mimarisi

### 3.1 Sayfa Yapısı

```
App.tsx (Ana Uygulama)
├── Header (Logo, Navigasyon, Arşiv Butonu)
├── Router
│   ├── Dashboard (Ana Sayfa)
│   │   ├── Hero Bölümü
│   │   ├── Filtre Paneli
│   │   ├── Hızlı Başlangıç Serileri
│   │   └── CTA Butonları
│   ├── EbookCreator (E-Kitap Oluşturucu)
│   │   ├── Parametre Formu
│   │   ├── İçerik Yükleme Durumu
│   │   └── EbookViewer
│   └── EbookViewer (E-Kitap Görüntüleyici)
│       ├── Navigasyon (Önceki/Sonraki)
│       ├── İçerik Render Alanı
│       ├── Medya Bileşenleri
│       └── Arşive Kaydet Butonu
└── Archive (Arşiv Paneli - Modal/Drawer)
    ├── Başlık ve Rozet
    ├── Arama Çubuğu
    ├── Kitap Listesi
    └── Boş Durum Mesajı
```

### 3.2 Bileşen Listesi

| Bileşen | Dosya | Sorumluluk |
|---------|-------|-----------|
| **Dashboard** | `src/components/Dashboard.tsx` | Ana sayfa, filtreler, hızlı başlangıç serileri |
| **EbookCreator** | `src/components/EbookCreator.tsx` | Parametre forması, içerik üretimi |
| **EbookViewer** | `src/components/EbookViewer.tsx` | E-kitap görüntüleme, sayfa navigasyonu |
| **Archive** | `src/components/Archive.tsx` | Arşiv paneli, kitap listesi, arama |
| **Infographic** | `src/components/media/Infographic.tsx` | Animasyonlu infografik render |
| **RichMedia** | `src/components/media/RichMedia.tsx` | Etkileşimli medya (zoom, kaydırma) |
| **Cinemagraph** | `src/components/media/Cinemagraph.tsx` | Kısmi hareketli fotoğraf |
| **DynamicIllustration** | `src/components/media/DynamicIllustration.tsx` | Hareketli teknik çizimler |
| **Header** | `src/components/Header.tsx` | Üst navigasyon, logo, arşiv butonu |
| **Toast** | `src/components/Toast.tsx` | Bildirim mesajları |

---

## 4. Veri Akışı (Data Flow)

```
Kullanıcı Dashboard'da Parametreleri Seçer
    ↓
Filtreler (useState) Güncellenir
    ↓
Hızlı Başlangıç Serileri Dinamik Olarak Filtrelenir
    ↓
"E-Kitap Oluştur" Butonuna Tıkla
    ↓
EbookCreator Bileşeni Açılır (Parametreler Pre-filled)
    ↓
Kullanıcı "Oluştur" Butonuna Tıkla
    ↓
API Çağrısı: POST /api/generate-ebook (Parametreler + Konu)
    ↓
Backend: AI İçerik Üretimi (GPT-4 / Claude)
    ↓
Markdown/HTML İçerik Döndürülür
    ↓
EbookViewer Bileşeni Render Edilir
    ↓
Kullanıcı "Arşive Kaydet" Butonuna Tıkla
    ↓
IndexedDB: saveBook() Çağrılır
    ↓
Kitap Arşive Kaydedilir
    ↓
Toast: "✅ Kitap arşive kaydedildi!"
```

---

## 5. Depolama Sistemi (IndexedDB)

### 5.1 Veritabanı Yapısı

```typescript
const DB_NAME = 'PediatricEbookDB';
const STORE_NAME = 'books';
const DB_VERSION = 1;

// Object Store: 'books'
// Key Path: 'id'
// Indexes:
//   - createdAt (non-unique)
//   - language (non-unique)
//   - ageGroup (non-unique)
```

### 5.2 CRUD İşlemleri

**Dosya**: `src/utils/archiveDB.ts`

```typescript
export async function openDB(): Promise<IDBDatabase>
export async function saveBook(book: ArchivedBook): Promise<void>
export async function getAllBooks(): Promise<ArchivedBook[]>
export async function getBookById(id: string): Promise<ArchivedBook | undefined>
export async function deleteBook(id: string): Promise<void>
export async function searchBooks(query: string): Promise<ArchivedBook[]>
```

---

## 6. İçerik Üretim Motoru

### 6.1 Kitap Yapısı (Zorunlu Bölümler)

Her e-kitap, aşağıdaki yapıyı kesinlikle takip eder:

1. **Künye Sayfası (Copyright Page)**
   - Copyright © 2026 Uzm. Dr. Hüseyin TATAR
   - Tüm hakları saklıdır

2. **Teşekkür (Acknowledgments)**
   - Sabit metin (talimatlardan kelimesi kelimesine)

3. **Ana İçerik**
   - Giriş
   - 3-5 ana bölüm (konuya göre)
   - Her bölümde 1-2 medya öğesi

4. **Son Söz (Conclusion)**
   - Konu özeti
   - Pratik altın öneriler

5. **Yazar Hakkında (Biyografi)**
   - Uzm. Dr. Hüseyin TATAR biyografisi
   - İletişim bilgileri (web, kurum, e-posta)

### 6.2 İçerik Üretim Parametreleri

```typescript
interface ContentGenerationParams {
  topic: string;                 // Konu
  language: string;              // Dil
  style: 'warm' | 'scientific' | 'simple' | 'professional';
  ageGroup: string;              // Hedef yaş grubu
  complexity: 'basic' | 'intermediate' | 'advanced';
  contentLength: 'short' | 'medium' | 'long';
  visualLevel: 'minimal' | 'balanced' | 'rich';
  region: string;                // Bölge
  childName?: string;            // Opsiyonel
}
```

### 6.3 AI Prompt Şablonu

```
Rol: Çocuk sağlığı uzmanı, akademik derinliğe sahip, dijital tıp teknolojilerine hakim profesyonel editör

Yazarın Kimliği: Uzm. Dr. Hüseyin TATAR (25 yıllık klinik tecrübe)

Felsefe: "Sadece hastalıkları değil, çocukların geleceğini inşa ediyoruz"

Konu: {topic}
Dil: {language}
Tarz: {style} (örn. Sıcak & Şefkatli, Bilimsel & Net, vb.)
Yaş Grubu: {ageGroup}
Karmaşıklık: {complexity}
Yazı Uzunluğu: {contentLength}
Görsel Seviye: {visualLevel}
Bölge: {region}
Çocuk Adı: {childName || "Bebeğiniz"}

Lütfen aşağıdaki yapıyı takip ederek {contentLength} uzunluğunda e-kitap içeriği oluştur:

1. Giriş (1 paragraf)
2. 3-5 ana bölüm (her bölüm 2-3 paragraf)
3. Her bölümde medya öğesi açıklaması (infografik, animasyon, vb.)
4. Son Söz (1 paragraf + 3-4 pratik öneri)

Yazı tonu: {style} açıklamasına göre
Teknik terim yoğunluğu: {complexity} seviyesine göre
```

---

## 7. Zengin Medya Bileşenleri

### 7.1 İnfografik (Animasyonlu)

**Kullanım**: Patofizyoloji aşamaları, veri gösterimleri, akış diyagramları

```typescript
interface InfographicProps {
  title: string;
  description: string;
  svgPath: string;               // SVG dosya yolu veya inline SVG
  animationType: 'sequence' | 'loop' | 'interactive';
  duration: number;              // ms
}
```

**Animasyon Örnekleri**:
- Patofizyoloji: Her aşama 0.5s aralıklarla fade-in + yukarı kaydırma
- Veri Grafikleri: 1s'de 0'dan hedef değerine animasyon
- Akış Diyagramları: Oklar 1.5s döngüde hareket

### 7.2 Rich Media (Zengin Medya)

**Kullanım**: Etkileşimli videolar, zoom yapılabilir görseller, kaydırılabilir içerik

```typescript
interface RichMediaProps {
  type: 'video' | 'image' | 'interactive';
  source: string;                // URL veya embed code
  title: string;
  caption: string;
  interactive: {
    zoomable: boolean;
    scrollable: boolean;
    clickable: boolean;
  };
}
```

### 7.3 Cinemagraph (Kısmi Hareketli)

**Kullanım**: Nabız dalgası, emzirme pozisyonu, ateş termometresi

```typescript
interface CinemagraphProps {
  staticImageUrl: string;        // Arka plan fotoğrafı
  animatedRegion: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  animationUrl: string;          // Hareketli bölüm (GIF/WebP)
  title: string;
}
```

### 7.4 Dinamik İllüstrasyon

**Kullanım**: Bağırsak hareketi, nöral bağlantılar, bağışıklık hücreleri

```typescript
interface DynamicIllustrationProps {
  svgPath: string;               // SVG
  animationScript: string;       // JavaScript animasyon kodu
  title: string;
  description: string;
  interactive: boolean;
}
```

---

## 8. Dil ve Lokalizasyon

### 8.1 Desteklenen Diller

- Türkçe (tr)
- İngilizce (en)
- Almanca (de)
- Arapça (ar)
- Fransızca (fr)
- İspanyolca (es)

### 8.2 Çeviri Stratejisi

- Tüm sabit metinler (Copyright, Teşekkür, Biyografi) seçilen dile çevrilir
- Akademik terimler korunur ancak ebeveynlerin anlayabileceği açıklamalarla eşleştirilir
- Bölge-spesifik öneriler (örn. Türkiye vs. Almanya) dahil edilir

---

## 9. Arşiv Paneli Tasarımı

### 9.1 Bileşen Yapısı

```
Archive Panel (420px genişlik, sağ kenardan kaydırma)
├── Header (Koyu Mavi Arka Plan)
│   ├── "📚 Kitap Arşivim" Başlığı
│   ├── Rozet (Kitap Sayısı)
│   └── ✕ Kapat Butonu
├── Arama Çubuğu
│   └── Input: "Kitap ara (başlık veya konu)..."
├── Kitap Listesi
│   ├── Kitap Kartı
│   │   ├── 📖 Başlık + Tarih
│   │   ├── Meta (Yaş Grubu, Dil, Kelime Sayısı)
│   │   ├── 👁 Görüntüle Butonu
│   │   └── 🗑 Sil Butonu
│   └── ... (Diğer Kitaplar)
└── Boş Durum (Kitap Yoksa)
    ├── 📭 İkon
    └── "Henüz kaydedilmiş kitap yok"
```

### 9.2 Etkileşimler

- **Arama**: Anlık filtreleme (title veya topic)
- **Görüntüle**: Kitap tam ekranda açılır
- **Sil**: Onay modalı gösterilir, ardından silme işlemi
- **Tarih Formatı**: "12 Nis 2026, 19:14"

---

## 10. Teknik Stack

| Katman | Teknoloji | Açıklama |
|--------|-----------|----------|
| **Frontend** | React 18 + TypeScript | UI bileşenleri |
| **Stil** | Tailwind CSS 4 | Responsive tasarım |
| **Depolama** | IndexedDB | Tarayıcıda kalıcı arşiv |
| **Yönlendirme** | React Router v6 | Sayfa navigasyonu |
| **İçerik Render** | Markdown-it / Rehype | Markdown → HTML |
| **Animasyon** | Framer Motion / CSS Keyframes | Dinamik animasyonlar |
| **İkon** | Emoji + Lucide React | UI ikonları |
| **Build Tool** | Vite | Hızlı geliştirme |

---

## 11. Güvenlik ve Veri Gizliliği

- **IndexedDB**: Tarayıcıda yerel depolama, sunucuya gönderilmez
- **Kimlik Doğrulama**: İsteğe bağlı (gelecek faz)
- **İçerik Üretimi**: API çağrıları, HTTPS üzerinden
- **Kişisel Veriler**: Çocuk adı, opsiyonel, tarayıcıda saklanır

---

## 12. Performans Optimizasyonları

- **Lazy Loading**: Bileşenler, React.lazy() ile gerektiğinde yüklenir
- **Image Optimization**: WebP format, responsive sizes
- **Code Splitting**: Route-based code splitting
- **Caching**: IndexedDB, tarayıcı cache
- **Debouncing**: Arama inputu, 300ms debounce

---

## 13. Gelecek Genişletmeler

1. **Çok Bölümlü Kitap Modu**: Uzun kitaplar, birden fazla bölümle
2. **Kullanıcı Hesapları**: Cloud senkronizasyonu
3. **E-Kitap İhracat**: PDF, EPUB, Kindle formatları
4. **Sosyal Paylaşım**: Kitapları sosyal medyada paylaş
5. **Yorum ve Derecelendirme**: Topluluk geri bildirimi
6. **AI Geliştirmeleri**: Daha kişiselleştirilmiş içerik, görsel üretimi

---

## 14. Dosya Yapısı

```
pediatric-ebook-creator/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── EbookCreator.tsx
│   │   ├── EbookViewer.tsx
│   │   ├── Archive.tsx
│   │   ├── Header.tsx
│   │   ├── Toast.tsx
│   │   └── media/
│   │       ├── Infographic.tsx
│   │       ├── RichMedia.tsx
│   │       ├── Cinemagraph.tsx
│   │       └── DynamicIllustration.tsx
│   ├── utils/
│   │   ├── archiveDB.ts
│   │   ├── contentGenerator.ts
│   │   └── translations.ts
│   ├── styles/
│   │   ├── globals.css
│   │   ├── dashboard.css
│   │   ├── ebook.css
│   │   └── archive.css
│   ├── App.tsx
│   └── main.tsx
├── public/
│   ├── icons/
│   └── images/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 15. Geliştirme Yol Haritası

| Faz | Hedef | Bileşenler |
|-----|-------|-----------|
| **Phase 1** | Dashboard + Temel UI | Header, Dashboard, Filtreler |
| **Phase 2** | E-Kitap Oluşturucu | EbookCreator, İçerik Formu |
| **Phase 3** | E-Kitap Görüntüleyici | EbookViewer, Markdown Render |
| **Phase 4** | Arşiv Sistemi | Archive, IndexedDB, CRUD |
| **Phase 5** | Zengin Medya | Infographic, RichMedia, vb. |
| **Phase 6** | Lokalizasyon | Çeviriler, Bölge-spesifik içerik |
| **Phase 7** | Test ve Optimizasyon | QA, Performans, UX |

---

Bu mimari, ölçeklenebilir, bakımı kolay ve kullanıcı-merkezli bir e-kitap oluşturma platformu sağlamak için tasarlanmıştır.
