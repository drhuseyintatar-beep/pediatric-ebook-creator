# PediBook AI — Pediatrik E-Kitap Oluşturucu

## 📖 Proje Özeti

**PediBook AI**, çocuk doktoru Uzm. Dr. Hüseyin TATAR tarafından imzalanan, annelere yönelik AI destekli e-kitap oluşturma platformudur. Uygulama, kullanıcıların seçtiği parametrelere göre bilimsel temelli, şefkatli ve etkileşimli e-kitaplar oluşturmasını sağlar.

---

## 🎯 Temel Özellikler

### 1. **Akıllı Dashboard**
- 8 kategori filtre sistemi (dil, tarz, yaş grubu, görsel seviye, yazı uzunluğu, karmaşıklık, bölge)
- Hızlı konu arama ve erişim
- 3 hazır kitap serisi (Yenidoğan, Bebek, Küçük Çocuk)
- Responsive tasarım

### 2. **E-Kitap Oluşturucu**
- Parametreli içerik üretimi
- Gerçek zamanlı yükleme göstergesi
- Markdown tabanlı içerik render
- Sayfa navigasyonu

### 3. **Zengin Medya Bileşenleri**
- **Animasyonlu İnfografik**: Peristaltik hareket, bağışıklık sistemi, kalp atışı
- **Rich Media**: Zoom, kaydırma, döndürme özellikleri
- **Cinemagraph**: Kısmi hareketli görseller (nabız, emzirme, termometre)
- **Dinamik İllüstrasyon**: Nöral bağlantılar, bağırsak hareketi, bağışıklık hücreleri

### 4. **E-Kitap Arşivi**
- IndexedDB tabanlı kalıcı depolama
- Arama ve filtreleme
- Kitap görüntüleme ve silme
- Arşive kaydet butonu

### 5. **Lokalizasyon**
- Türkçe, İngilizce, Almanca, Arapça, Fransızca, İspanyolca
- Tüm içerik seçilen dile çevrilir
- Bölge-spesifik öneriler

---

## 🏗️ Proje Yapısı

```
pediatric-ebook-creator/
├── client/src/
│   ├── components/
│   │   ├── Header.tsx              # Üst navigasyon
│   │   ├── Dashboard.tsx           # Ana sayfa
│   │   ├── EbookCreator.tsx        # E-kitap oluşturucu formu
│   │   ├── EbookViewer.tsx         # E-kitap görüntüleyici
│   │   ├── Archive.tsx             # Arşiv paneli
│   │   ├── Toast.tsx               # Bildirim sistemi
│   │   └── media/
│   │       ├── Infographic.tsx     # Animasyonlu infografik
│   │       ├── RichMedia.tsx       # Etkileşimli medya
│   │       ├── Cinemagraph.tsx     # Kısmi hareketli görseller
│   │       └── DynamicIllustration.tsx  # Dinamik çizimler
│   ├── utils/
│   │   ├── archiveDB.ts            # IndexedDB işlemleri
│   │   └── contentGenerator.ts     # İçerik üretim fonksiyonları
│   ├── pages/
│   │   └── Home.tsx                # Ana sayfa
│   ├── App.tsx                     # Ana uygulama
│   └── index.css                   # Global stiller + PediBook renkleri
├── ARCHITECTURE.md                 # Teknik mimarisi
├── ideas.md                        # Tasarım felsefesi
└── PROJECT_SUMMARY.md              # Bu dosya
```

---

## 🎨 Tasarım Felsefesi: Tıbbi Şefkat Minimalizmi

### Renk Paleti
- **Birincil**: #0A2A43 (Koyu Mavi-Yeşil) — Tıbbi güven
- **İkincil**: #5AB9EA (Açık Mavi) — Umut ve iyileşme
- **Aksent**: #CFAF6E (Altın) — Annelerin sevgisi
- **Arka Plan**: #FFFFFF (Beyaz) — Temizlik ve güvenlik

### İmza Öğeleri
1. **Altın Çizgi Vurgusu**: Her başlığın altında
2. **Şefkat İkonları**: Emoji tabanlı hızlı tanımlama
3. **Dinamik Medya Çerçeveleri**: Hafif gölge ve yuvarlak köşeler
4. **Kademeli Açıklama**: Teknik terimler kalın ve açıklamalı

---

## 🚀 Kullanım Kılavuzu

### 1. Konu Seçimi
1. Dashboard'da konu arama kutusuna yazın veya hızlı erişim butonlarından seçin
2. Hızlı başlangıç serilerinden bir kitap seçebilirsiniz

### 2. Parametreleri Ayarlama
- **Dil**: Türkçe, İngilizce, vb.
- **Tarz**: Sıcak & Şefkatli, Bilimsel & Net, Çok Sade, Profesyonel
- **Yaş Grubu**: 0-1 ay, 1-6 ay, 6-12 ay, 1-3 yaş, 3-6 yaş, Tüm yaşlar
- **Görsel Seviye**: Minimal, Dengeli, Zengin
- **Yazı Uzunluğu**: Kısa (~12 s.), Orta (~18 s.), Uzun (~28 s.)
- **Karmaşıklık**: Basit, Orta, İleri
- **Bölge**: Türkiye, Almanya, İngiltere, ABD, Evrensel

### 3. E-Kitap Oluşturma
1. "📖 E-Kitap Oluştur" butonuna tıklayın
2. Formu doldurun (parametreler önceden seçilir)
3. "E-Kitap Oluştur" butonuna tıklayın
4. İçerik oluşturulacak (1.5 saniye simülasyon)

### 4. E-Kitap Görüntüleme
- Sayfa navigasyonu: Önceki/Sonraki butonları
- Zoom: Fare tekerleği veya butonlar
- İndir: PDF/EPUB (gelecek faz)
- Arşive Kaydet: Tarayıcıda kalıcı depolama

### 5. Arşiv Yönetimi
- "📚 Arşivim" butonuna tıklayın
- Kitapları arayın
- Görüntüle veya sil

---

## 📊 Veri Modeli

### ArchivedBook Interface
```typescript
interface ArchivedBook {
  id: string;                    // UUID
  title: string;                 // Kitap başlığı
  topic: string;                 // Konu
  ageGroup: string;              // Yaş grubu
  language: string;              // Dil
  style: string;                 // Tarz
  complexity: string;            // Karmaşıklık
  visualLevel: string;           // Görsel seviye
  contentLength: string;         // Yazı uzunluğu
  region: string;                // Bölge
  childName?: string;            // Çocuk adı (opsiyonel)
  createdAt: string;             // ISO 8601 tarih
  content: string;               // HTML/Markdown içerik
  wordCount: number;             // Kelime sayısı
}
```

---

## 🔧 Teknik Stack

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React 18 + TypeScript |
| Stil | Tailwind CSS 4 |
| Depolama | IndexedDB |
| Yönlendirme | React Router v6 |
| İçerik Render | Markdown-it / Rehype |
| Animasyon | CSS Keyframes |
| Build | Vite |

---

## 📋 Kitap Yapısı (Zorunlu Bölümler)

Her e-kitap aşağıdaki yapıyı takip eder:

1. **Künye Sayfası** — Copyright bilgisi
2. **Teşekkür** — Sabit, duygusal metin
3. **Giriş** — Konuya giriş
4. **Ana Bölümler** — 3-5 bölüm (konuya göre)
5. **Son Söz** — Özet ve pratik öneriler
6. **Yazar Hakkında** — Dr. Hüseyin TATAR biyografisi

---

## 🎬 Zengin Medya Örnekleri

### Animasyonlu İnfografik
- **Peristaltik Hareket**: Bağırsak hareketi (sequence animation)
- **Bağışıklık Sistemi**: Hücre hareketi (loop animation)
- **Kalp Atışı**: Monitör göstergesi (sequence animation)

### Rich Media
- Zoom yapılabilir görseller
- Kaydırılabilir içerik
- Etkileşimli videolar

### Cinemagraph
- Nabız dalgası (monitör ekranında)
- Emzirme pozisyonu (bebeğin hareketi)
- Ateş termometresi (cıva yükselişi)

### Dinamik İllüstrasyon
- Bağırsak peristaltizmi (dalgalı hareket)
- Nöral bağlantılar (dönen ağ)
- Bağışıklık hücreleri (dönen savunma)

---

## 🔐 Güvenlik ve Gizlilik

- **IndexedDB**: Tarayıcıda yerel depolama, sunucuya gönderilmez
- **Kişisel Veriler**: Çocuk adı opsiyonel, tarayıcıda saklanır
- **İçerik Üretimi**: API çağrıları HTTPS üzerinden

---

## 📈 Gelecek Genişletmeler

1. **Çok Bölümlü Kitap Modu**: Uzun kitaplar, birden fazla bölümle
2. **Kullanıcı Hesapları**: Cloud senkronizasyonu
3. **E-Kitap İhracat**: PDF, EPUB, Kindle formatları
4. **Sosyal Paylaşım**: Kitapları sosyal medyada paylaş
5. **Yorum ve Derecelendirme**: Topluluk geri bildirimi
6. **AI Geliştirmeleri**: Daha kişiselleştirilmiş içerik, görsel üretimi

---

## 🎓 Yazar Bilgisi

**Uzm. Dr. Hüseyin TATAR**

- 25 yıllık klinik tecrübe
- Çocuk sağlığı ve yenidoğan uzmanı
- Yapay zeka teknolojilerine hakim
- Felsefe: "Sadece hastalıkları değil, çocukların geleceğini inşa ediyoruz"

**İletişim**:
- Web: [drhuseyintatar.com](https://drhuseyintatar.com)
- E-posta: [info@drhuseyintatar.com](mailto:info@drhuseyintatar.com)

---

## 📝 Notlar

- Uygulama, AAP (Amerikan Pediatri Akademisi), WHO (Dünya Sağlık Örgütü) ve TND (Türk Neonatoloji Derneği) rehberlerine dayalıdır.
- Tüm içerik, bilimsel temelli ve annelerin anlayabileceği tarzda sunulur.
- Uygulamada yer alan bilgiler, profesyonel tıbbi tavsiye yerine geçmez.

---

**Geliştirme Tarihi**: 2026-05-03  
**Versiyon**: 1.0.0  
**Durum**: Beta
