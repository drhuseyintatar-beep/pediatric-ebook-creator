/**
 * Sunucu ortam değişkenleri. Tümü .env dosyasından ya da barındırma
 * ortamından okunur; örnek değerler için .env.example dosyasına bakın.
 */
const parseList = (value: string | undefined): string[] =>
  (value ?? "")
    .split(",")
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);

export const ENV = {
  isProduction: process.env.NODE_ENV === "production",

  /** Supabase Postgres bağlantı adresi (Project Settings → Database → Connection string). */
  databaseUrl: process.env.DATABASE_URL ?? "",

  /** Supabase proje adresi, ör. https://abcd1234.supabase.co */
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  /** Yalnızca sunucuda kullanılır; asla istemciye gönderilmez. */
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  /** PDF/EPUB dosyalarının yükleneceği özel (private) depolama kovası. */
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET ?? "ebooks",
  /** İndirme bağlantılarının geçerlilik süresi (saniye). */
  signedUrlTtlSeconds: Number(process.env.SIGNED_URL_TTL_SECONDS ?? 3600),

  /** Hekim/yönetici yetkisi verilecek e-posta adresleri (virgülle ayrılmış). */
  adminEmails: parseList(process.env.ADMIN_EMAILS),

  /**
   * OpenAI uyumlu sohbet uç noktası. Varsayılan: Google Gemini'nin OpenAI
   * uyumlu API'si. OpenAI kullanmak için
   * https://api.openai.com/v1/chat/completions yazın.
   */
  llmApiUrl:
    process.env.LLM_API_URL ??
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  llmApiKey: process.env.LLM_API_KEY ?? "",
  llmModel: process.env.LLM_MODEL ?? "gemini-2.5-flash",
  /**
   * Düşünme düzeyi (OpenAI uyumlu "reasoning_effort": none/low/medium/high).
   * Boş bırakılırsa gönderilmez. Gemini 2.5 için "low" hız ve maliyet dengesi sağlar.
   */
  llmReasoningEffort: process.env.LLM_REASONING_EFFORT ?? "low",
};
