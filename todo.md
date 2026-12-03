# PediBook AI — Proje Yapılacaklar Listesi

## ✅ Tamamlanan Özellikler (v1.0)

### Dashboard & UI
- [x] Responsive dashboard tasarımı
- [x] Dil seçimi (6 dil: Türkçe, İngilizce, Almanca, Arapça, Fransızca, İspanyolca)
- [x] Tarz seçimi (Sıcak & Şefkatli, Bilimsel & Net, Çok Sade, Profesyonel)
- [x] Yaş grubu seçimi (0-1 ay, 1-6 ay, 6-12 ay, 1-3 yaş, 3-6 yaş, Tüm yaşlar)
- [x] Karmaşıklık seviyesi (Basit, Orta, İleri)
- [x] Yazı uzunluğu (Kısa, Orta, Uzun)
- [x] Görsel seviye (Minimal, Dengeli, Zengin)
- [x] Koyu/Açık mod desteği

### E-Kitap Oluşturma
- [x] Konu tabanlı e-kitap oluşturucu
- [x] Parametreli içerik üretimi
- [x] Sayfa bazlı görüntüleyici
- [x] Sayfa navigasyonu (Önceki/Sonraki)
- [x] Arşive kaydetme fonksiyonu

### Arşiv Sistemi
- [x] IndexedDB tabanlı kalıcı arşiv
- [x] Kitap arama ve filtreleme
- [x] Kitap silme fonksiyonu
- [x] Arşivden kitap görüntüleme

### Zengin Medya Bileşenleri
- [x] Animasyonlu İnfografik bileşeni
- [x] Rich Media (Zengin Medya) bileşeni
- [x] Cinemagraph (Kısmi Hareketli) bileşeni
- [x] Dinamik İllüstrasyon bileşeni

### Backend & Veritabanı
- [x] Express.js backend kurulumu
- [x] tRPC API entegrasyonu
- [x] Supabase Auth (e-posta ile şifresiz giriş) — Manus OAuth kaldırıldı
- [x] MySQL veritabanı desteği

### Tanıtım Oluştur Özelliği (YENİ)
- [x] Gemini AI entegrasyonu
- [x] BookPromo türü tanımı
- [x] promoService.ts - Tanıtım metni oluşturucu
- [x] tRPC promo.generate mutation
- [x] PromoModal bileşeni
- [x] EbookViewer'a "Tanıtım Oluştur" butonu
- [x] Sosyal medya tanıtım metinleri (Instagram, WhatsApp)
- [x] Hashtag oluşturma
- [x] Kopyala fonksiyonu

### Test & Kalite Güvence
- [x] promoService.test.ts - 7 test
- [x] auth.logout.test.ts - 1 test
- [x] Tüm testler geçiyor (8/8 ✅)

---

## 📋 Yapılacak Özellikler (v2.0+)

### 🔴 KRİTİK EKSIKLIKLER (Hemen Yapılmalı)
- [x] Gerçek AI İçerik Üretimi (Gemini / OpenAI uyumlu API, kendi anahtarımız)
- [x] PDF/EPUB İhracat Fonksiyonu (Backend + Frontend entegre)
- [ ] Kullanıcı Profili & Kütüphane Sayfası
- [x] Çok Dilli İçerik Üretimi (6 dil desteği)
- [x] Arşiv Kitapları Gösterme Hatası Düzeltildi
- [x] İndir Butonu Uygulandı
- [x] İçindekiler Sayfası Eklendi
- [x] Dinamik İçerik Uzunluğu (short/medium/long)

### 🟠 ÖNEMLİ EKLEMELER (1-2 Hafta)
- [ ] Kitap Paylaşımı (Link, QR, Sosyal Medya)
- [ ] Gelişmiş Arama & Filtreleme
- [ ] E-Kitap Şablonları & Özelleştirme
- [ ] Tanıtım Metni Geçmişi & Versiyonlama
- [ ] Email Bildirimleri Sistemi
- [ ] Analitik & İstatistikler Dashboard

### 🟡 BONUS ÖZELLİKLER (Nice-to-Have)
- [ ] Yapay Zeka Destekli Öneriler
- [ ] Çok Bölümlü Kitap Desteği
- [ ] Kolaboratif Düzenleme
- [ ] Mobil Uygulama (React Native)
- [ ] API & Entegrasyonlar
- [ ] Gamification
- [ ] Erişilebilirlik (A11y)
- [ ] Performans Optimizasyonu

### Gelişmiş E-Kitap Özellikleri
- [x] PDF/EPUB ihracat fonksiyonu

### Gelişmiş Tanıtım Özellikleri
- [ ] Tanıtım metinlerini düzenleme
- [ ] Önceki tanıtımları kaydetme
- [ ] A/B test desteği
- [ ] Sosyal medya otomatik paylaşımı

### Kullanıcı Yönetimi
- [ ] Kullanıcı profili
- [ ] Favoriler sistemi
- [ ] Paylaşım fonksiyonu
- [ ] Kolaboratif düzenleme

### İçerik Geliştirme
- [ ] Daha fazla konu şablonu
- [ ] Özel konular için rehberler
- [ ] Video tutorial'lar
- [ ] İçerik kütüphanesi

### Analitik & Raporlama
- [ ] Kullanım istatistikleri
- [ ] İçerik performans analizi
- [ ] Kullanıcı davranış takibi
- [ ] Raporlama dashboard'u

### Entegrasyonlar
- [ ] Stripe ödeme entegrasyonu
- [ ] Email marketing entegrasyonu
- [ ] SMS bildirimleri
- [ ] Slack entegrasyonu

---

## 🐛 Bilinen Sorunlar

- PDF/EPUB indirme henüz uygulanmadı
- Gerçek AI entegrasyonu Gemini API'ye bağlı

---

## 📝 Notlar

- Uygulama Uzm. Dr. Hüseyin TATAR imzası ile çalışmaktadır
- AAP, WHO, TND rehberlerine dayalı içerik
- Tüm içerik şefkatli ve bilimsel dil ile yazılmaktadır
- Responsive tasarım tüm cihazlarda test edilmiştir

## 🔧 Acil Düzeltmeler (v4.1)
- [x] LLM anahtarı entegrasyonu (LLM_API_KEY / LLM_API_URL / LLM_MODEL)
- [x] ContentService'i kendi LLM anahtarına bağla (Manus LLM'den geçildi)
- [ ] İçerik uzunluğu parametresine göre dinamik prompt (short/medium/long)
- [ ] İçindekiler (TOC) sayfası oluştur
- [ ] Kitap başına TOC ekle (markdown format)

---

## ✅ Hekim Onay Ekranı (feat/review-editor)

- [x] Hekim başlığı ve metni uygulama içinde düzenleyebilir
- [x] "Okudum, onaylıyorum" → onay, kaydedilen başlık + metnin SHA-256 özetine bağlanır
- [x] Onaydan sonra yapılan her değişiklik onayı otomatik düşürür; onay geri alınabilir
- [x] Hekim adı PDF/EPUB'a ve tanıtıma yalnızca sunucudaki onaylı sürümle birebir eşleşirse eklenir (istemci beyanına güvenilmez)

## 🔧 İnceleme Düzeltmeleri (fix/review-fixes)

- [x] Gerçek PDF (pdfkit + DejaVu Sans, Türkçe karakter desteği) ve EPUB 3 (epubcheck ile doğrulandı) üretimi
- [x] Arapça kitaplarda PDF kapalı (pdfkit sağdan sola yazımı desteklemiyor) → EPUB önerilir
- [x] İçerik, dışa aktarma ve arşiv uç noktaları giriş zorunlu; kullanıcı başına saatlik istek sınırı; gövde sınırı 2 MB
- [x] Tanıtım metni yalnızca yönetici (hesap sahibi hekim) ve hekim onayıyla
- [x] Model hekimi taklit etmiyor; uydurma kaynak/istatistik/doz yasak; "Ne Zaman Doktora Başvurmalı?" bölümü zorunlu
- [x] TND → Türk Neonatoloji Derneği düzeltildi
- [x] Her kitapta çok dilli "Önemli Uyarı" sayfası
- [x] Hekim onayı: onaysız dosyalar "hekim onayı bekleyen taslak" ibaresiyle, onaylılar Uzm. Dr. Hüseyin TATAR adıyla
- [x] Başlık tabanlı sayfalama ve doğru sayfa numaralı, çok dilli içindekiler (shared/ebook.ts)
- [x] Tanıtım metni kitabın dilinde; sağlık tanıtımı kuralları prompta eklendi
- [x] Görüntüleyicide Arapça için RTL
- [x] Sunucu arşivi (`ebooks` tablosu) + cihaz arşiviyle birleştirme
- [x] Kullanılmayan şablon bileşenleri kaldırıldı, lockfile senkronize

**Yayına alırken:** `ebooks` tablosu için `pnpm db:push` (migration: drizzle/0001_legal_rhodey.sql).
Hekim onayı ve tanıtım için `OWNER_OPEN_ID` hesabınızın openId'si olmalı.
