# PediBook AI — Tasarım Felsefesi Brainstorm'u

## Seçilen Tasarım Felsefesi: "Tıbbi Şefkat Minimalizmi"

Üç tasarım yaklaşımı arasından **Tıbbi Şefkat Minimalizmi** seçilmiştir. Bu felsefe, tıbbi doğruluğun sıcaklığı ve annelerin endişelerini giderici şefkatin minimalist estetikle birleştirilmesidir.

---

## Tasarım Hareketi: Tıbbi Şefkat Minimalizmi

### Çekirdek İlkeler

1. **Bilimsel Güven + İnsan Sıcaklığı**: Akademik içerik, ebeveyn-dostu dille sunulur. Her bilimsel terim, anlaşılır açıklamalarla eşleştirilir.

2. **Hiyerarşik Netlik**: Bilgi, en önemli ve pratik içerikten başlayarak sunulur. Teknik detaylar, isteyen okuyucular için derinlemesine bölümlerde yer alır.

3. **Görsel Rahatlama**: Metin-ağır sayfalar yerine, stratejik olarak yerleştirilmiş görsel öğeler (infografik, animasyon, cinemagraph) bilgiyi sindirmesi kolay hale getirir.

4. **Duygusal Bağlantı**: Tasarım, annelerin endişelerini ve sevgisini tanır. Her etkileşim, güven ve rahatlatma hissi vermek için tasarlanmıştır.

---

## Renk Felsefesi

### Palet

- **Birincil**: #0A2A43 (Koyu Mavi-Yeşil) — Tıbbi güven, sakinlik, profesyonellik
- **İkincil**: #5AB9EA (Açık Mavi) — Umut, iyileşme, pozitif enerji
- **Aksent**: #CFAF6E (Altın) — Sıcaklık, değer, sevgi
- **Arka Plan**: #FFFFFF (Beyaz) — Temizlik, açıklık, güvenlik
- **Metin**: #1F2937 (Koyu Gri) — Okunabilirlik, profesyonellik
- **Destekleyici**: #F3F4F6 (Açık Gri) — Bölüm ayrımı, hafif vurgu

### Duygusal İntensiyon

- Koyu mavi: "Doktor gibi güvenilir, ama korkutucu değil"
- Açık mavi: "Umut, iyileşme, pozitif sonuçlar"
- Altın: "Annelerin sevgisi, değerli içerik, özel ilgi"
- Beyaz: "Temiz, güvenli, açık ortam"

---

## Layout Paradigması: Asimetrik Akış

Geleneksel grid yerine, **asimetrik akış** kullanılır:

1. **Hero Bölümü**: Tam genişlik, sol-hizalı başlık + sağda görsel
2. **Filtre Paneli**: Yukarıdan aşağıya, sol kenar sabit, sağ tarafta dinamik içerik
3. **Hızlı Başlangıç Serileri**: 3 sütunlu grid, ancak her kartın yüksekliği dinamik
4. **E-Kitap Görüntüleyici**: Sayfalar, kitap açılır gibi render edilir (2 sayfa yan yana)
5. **Arşiv Paneli**: Sağ kenardan kaydırılır, sabit genişlik (420px)

---

## İmza Öğeleri

### 1. Altın Çizgi Vurgusu
Her bölümün başında, başlığın altında ince bir altın çizgi. Bu, "tıbbi doğruluk" ile "annelerin sevgisi" arasındaki bağlantıyı sembolize eder.

### 2. Şefkat İkonları
Emoji tabanlı ikonlar (💗, 🔬, ✨, 📋, 🍼, 🌱, vb.), her stil ve yaş grubunu hızlı tanımlamayı sağlar. Oyuncu ama profesyonel.

### 3. Dinamik Medya Çerçeveleri
Animasyonlu infografik, rich media ve cinemagraph'lar, hafif gölge ve yuvarlak köşeli çerçevelerde sunulur. Çerçeveler, içeriğin önemini vurgular.

### 4. Kademeli Açıklama Sistemi
Her teknik terim, ilk geçişte **kalın** yapılır ve açıklaması hemen altında veya tooltip'te görünür.

---

## Etkileşim Felsefesi

### Hoverlar ve Geçişler

- **Buton Hover**: Arka plan rengi açık maviye değişir, hafif yukarı kaydırma animasyonu
- **Kart Hover**: Hafif gölge artışı, arka plan açık griye değişir
- **Link Hover**: Altın renk vurgusu, underline animasyonu

### Geçiş Animasyonları

- **Sayfa Geçişi**: Fade-in (200ms), yukarıdan aşağıya hafif kaydırma
- **Modal Açılış**: Sağdan kaydırma (250ms), backdrop blur
- **İçerik Yükleme**: Skeleton loading, ardından fade-in

### Kullanıcı Geri Bildirimi

- **Toast Bildirimleri**: Sağ alt köşede, altın sol kenarlı, koyu mavi arka plan
- **Loading Durumu**: Dönen altın ikonlar
- **Başarı Durumu**: Yeşil checkmark + "✅ Kaydedildi" metni

---

## Animasyon Rehberi

### İnfografik Animasyonları

- **Patofizyoloji Aşamaları**: Her aşama, 0.5 saniye aralıklarla fade-in + hafif yukarı kaydırma
- **Veri Gösterimleri**: Çubuk/pasta grafikleri, 1 saniyede 0'dan hedef değerine animasyon
- **Akış Diyagramları**: Oklar, 1.5 saniye döngüde hareket

### Rich Media Etkileşimleri

- **Zoom**: Pinch-zoom mobil, mouse wheel desktop
- **Kaydırma**: Smooth scroll, momentum-based
- **Tıklama**: Detay paneli, fade-in + slide-up

### Cinemagraph Örnekleri

- **Nabız Dalgası**: Monitör ekranında, geri kalanı sabit
- **Emzirme Pozisyonu**: Bebeğin yüzü hareketli, arka plan sabit
- **Ateş Termometresi**: Cıva seviyesi yükseliyor, çerçeve sabit

### Dinamik İllüstrasyon

- **Bağırsak Hareketi**: Peristaltik hareket, 2 saniye döngü
- **Nöral Bağlantılar**: Sinapslar yanıp sönen ışık gibi
- **Bağışıklık Hücreleri**: Hareket eden hücreler, etkileşimli tıklama

---

## Tipografi Sistemi

### Font Seçimi

- **Başlıklar**: Inter (sans-serif), 700 (bold), 32px-48px
- **Alt Başlıklar**: Inter, 600 (semibold), 20px-24px
- **Gövde Metni**: Inter, 400 (regular), 16px, 1.6 line-height
- **Küçük Metin**: Inter, 400, 12px-14px, 1.5 line-height

### Hiyerarşi Kuralları

1. **H1**: Ana başlık, 48px, koyu mavi, altın çizgi altında
2. **H2**: Bölüm başlığı, 32px, koyu mavi, 24px üst margin
3. **H3**: Alt başlık, 24px, açık mavi, 16px üst margin
4. **Gövde**: 16px, koyu gri, 1.6 line-height
5. **Vurgu**: Kalın (600), altın renk veya koyu mavi
6. **Teknik Terimler**: Kalın, ilk geçişte açıklama tooltip

### Satır Uzunluğu

- Desktop: 65-75 karakter (optimal okunabilirlik)
- Mobil: 45-50 karakter

---

## Tasarım Karar Matrisi

| Karar | Seçim | Neden |
|-------|-------|-------|
| Grid vs. Asimetrik | Asimetrik Akış | Doğal, organik hissi, daha insan-merkezli |
| Renk Paleti | Koyu Mavi + Altın | Tıbbi güven + annelerin sevgisi |
| İkonlar | Emoji | Oyuncu ama profesyonel, evrensel anlaşılabilir |
| Animasyon Hızı | 200-500ms | Hızlı yeterli, ancak çok hızlı değil (profesyonel) |
| Medya Yerleşimi | Stratejik (her bölümde 1-2) | Bilgi aşırı yüklenmesi önlenir |
| Tipografi | Inter | Modern, okunabilir, profesyonel |
| Arka Plan | Beyaz | Temiz, güvenli, tıbbi ortam hissi |

---

## Uygulamada Tutarlılık Kontrol Listesi

- [ ] Her başlık altında altın çizgi
- [ ] Tüm butonlar, hover'da açık maviye dönüşür
- [ ] Tüm modal'lar, sağdan kaydırma animasyonu
- [ ] Tüm toast'lar, sağ alt köşede, altın sol kenarlı
- [ ] Tüm teknik terimler, ilk geçişte kalın + tooltip
- [ ] Tüm infografik'ler, hafif gölge + yuvarlak köşe
- [ ] Tüm geçişler, 200-500ms aralığında
- [ ] Tüm metin, koyu gri (#1F2937), 16px, 1.6 line-height
- [ ] Tüm bölüm ayrımları, açık gri (#F3F4F6) çizgi
