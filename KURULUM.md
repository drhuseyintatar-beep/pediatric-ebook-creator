# PediBook AI — Kurulum (Supabase + kendi yapay zekâ anahtarınız)

Uygulama artık Manus altyapısına bağlı değil. Giriş, veritabanı ve dosya depolama
Supabase üzerinde; yapay zekâ çağrıları kendi Gemini (veya OpenAI) anahtarınızla çalışır.

| Bileşen | Önce (Manus) | Şimdi |
|---|---|---|
| Giriş | Manus OAuth (kullanıcının Manus hesabı gerekiyordu) | Supabase Auth — e-postayla şifresiz giriş (bağlantı + 6 haneli kod) |
| Veritabanı | MySQL | Supabase Postgres (RLS açık) |
| Yapay zekâ | `forge.manus.im` | Kendi anahtarınız; varsayılan Gemini 2.5 Flash |
| PDF/EPUB depolama | Manus depolama vekili | Supabase Storage (özel kova, süreli indirme bağlantısı) |

## 1. Supabase projesi

1. https://supabase.com üzerinde yeni proje açın. Bölge olarak Avrupa'yı (ör. Frankfurt)
   seçmeniz önerilir.
2. **Project Settings → API Keys** bölümünden iki anahtarı alın:
   - `anon` / publishable → `VITE_SUPABASE_ANON_KEY` (tarayıcıya gider, herkese açıktır)
   - `service_role` / secret → `SUPABASE_SERVICE_ROLE_KEY` (**gizli**, yalnızca sunucuda)
3. **Project Settings → Database → Connection string → Session pooler** adresini
   `DATABASE_URL` olarak alın.

## 2. Veritabanı tabloları

```bash
cp .env.example .env      # değerleri doldurun
pnpm install
pnpm db:migrate           # users ve ebooks tablolarını oluşturur
```

Tablolarda Row Level Security açıktır ve hiçbir politika yoktur. Bu bilinçli bir
tercihtir: tarayıcıdaki anon anahtar tablolara doğrudan erişemez, tüm erişim
sunucu üzerinden ve kullanıcı kontrolüyle yapılır.

Şemayı değiştirdiğinizde: `pnpm db:generate` → `pnpm db:migrate`.

## 3. Depolama kovası

**Storage → New bucket** → ad: `ebooks`, **Public bucket: KAPALI**.
Dosyalar yalnızca sunucunun ürettiği süreli bağlantılarla indirilebilir.

## 4. Giriş ayarları

1. **Authentication → Sign In / Providers → Email** açık olsun.
2. **Authentication → URL Configuration**
   - Site URL: `https://alanadiniz.com`
   - Redirect URLs: `https://alanadiniz.com/giris` ve yerel geliştirme için
     `http://localhost:3000/giris`
3. **Authentication → Emails → Magic Link** şablonuna kodu da ekleyin; böylece
   e-postayı telefonda başka uygulamada açan kullanıcılar kodla devam edebilir:

   ```html
   <h2>PediBook AI'ya giriş</h2>
   <p><a href="{{ .ConfirmationURL }}">Giriş yapmak için tıklayın</a></p>
   <p>veya bu kodu girin: <strong>{{ .Token }}</strong></p>
   ```

   Aynı değişikliği **Confirm signup** şablonuna da yapın (ilk girişte o şablon gider).
4. **Canlıya çıkmadan önce:** Supabase'in yerleşik e-posta servisi saatte çok az
   e-posta gönderir ve yalnızca deneme içindir. **Authentication → Emails → SMTP
   Settings** bölümünden kendi SMTP servisinizi (ör. Resend, Brevo, Amazon SES)
   tanımlayın.

## 5. Hekim (yönetici) hesabı

`ADMIN_EMAILS` içine kendi e-posta adresinizi yazın (birden fazlaysa virgülle).
Bu adresle giriş yaptığınızda kitapları onaylayıp kendi adınızla yayımlayabilirsiniz.
Yetki her girişte bu listeye göre yeniden belirlenir; e-postası doğrulanmamış bir
hesap hiçbir zaman yönetici olamaz.

## 6. Yapay zekâ anahtarı

https://aistudio.google.com/apikey adresinden bir Gemini anahtarı alıp `LLM_API_KEY`
değişkenine yazın. OpenAI'ye geçmek için `.env.example` içindeki örneğe bakın.

## 7. Çalıştırma

```bash
pnpm dev                  # geliştirme: http://localhost:3000
pnpm build && pnpm start  # canlı ortam
pnpm test                 # testler
```

## Notlar

- Eski Manus/MySQL veritabanındaki kullanıcı ve kitaplar otomatik taşınmaz. Taşınması
  gereken veri varsa ayrıca bir aktarım betiği yazılmalı.
- Tarayıcıdaki (IndexedDB) arşiv etkilenmez.
