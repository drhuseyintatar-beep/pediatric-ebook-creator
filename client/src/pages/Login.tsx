import { useEffect, useMemo, useState, type FormEvent } from "react";
import { BookOpen, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAuthConfigured, supabase } from "@/lib/supabase";
import { trpc } from "@/lib/trpc";

/** Yalnızca site içi göreli adreslere yönlendir (açık yönlendirmeyi önler). */
function readNext(): string {
  const raw = new URLSearchParams(window.location.search).get("next") ?? "/";
  return raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/giris") ? raw : "/";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * E-posta ile şifresiz giriş: kullanıcıya hem tıklanabilir bir bağlantı hem de
 * tek kullanımlık bir kod gönderilir. Telefonda e-postayı başka uygulamada
 * açanlar kodu buraya yazarak devam edebilir.
 */
export default function Login() {
  const next = useMemo(readNext, []);
  const utils = trpc.useUtils();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bağlantıyla dönüldüyse ya da zaten giriş yapılmışsa doğrudan devam et.
  useEffect(() => {
    if (!supabase) return;
    const finish = () => {
      void utils.auth.me.invalidate();
      window.location.replace(next);
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) finish();
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) finish();
    });
    return () => data.subscription.unsubscribe();
  }, [next, utils]);

  async function sendCode(e?: FormEvent) {
    e?.preventDefault();
    if (!supabase) return;
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setError("Lütfen geçerli bir e-posta adresi girin.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/giris?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (err) {
      setError(
        err.status === 429
          ? "Çok sık deneme yapıldı. Lütfen bir dakika sonra tekrar deneyin."
          : "Giriş e-postası gönderilemedi. Lütfen tekrar deneyin."
      );
      return;
    }
    setEmail(trimmed);
    setStep("code");
  }

  async function verifyCode(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,8}$/.test(token)) {
      setError("Kod 6 haneli olmalıdır.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (err) setError("Kod hatalı ya da süresi dolmuş. Yeni kod isteyebilirsiniz.");
    // Başarılıysa onAuthStateChange yönlendirmeyi yapar.
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">PediBook AI</h1>
            <p className="text-xs text-gray-500">Uzm. Dr. Hüseyin TATAR</p>
          </div>
        </div>

        {!isAuthConfigured ? (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-4">
            Giriş sistemi henüz yapılandırılmamış (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY eksik).
          </p>
        ) : step === "email" ? (
          <form onSubmit={sendCode} className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Giriş yap veya hesap oluştur</h2>
              <p className="text-sm text-gray-600 mt-1">
                Şifre gerekmez. E-posta adresinize bir giriş bağlantısı ve kod göndereceğiz.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-posta adresi</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="ornek@eposta.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={busy}
                autoFocus
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              <Mail className="w-4 h-4" />
              {busy ? "Gönderiliyor…" : "Giriş bağlantısı gönder"}
            </Button>
          </form>
        ) : (
          <form onSubmit={verifyCode} className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">E-postanızı kontrol edin</h2>
              <p className="text-sm text-gray-600 mt-1">
                <strong>{email}</strong> adresine gönderdiğimiz bağlantıya tıklayın ya da e-postadaki
                kodu aşağıya yazın.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Doğrulama kodu</Label>
              <Input
                id="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123456"
                maxLength={8}
                value={code}
                onChange={e => setCode(e.target.value)}
                disabled={busy}
                autoFocus
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Doğrulanıyor…" : "Giriş yap"}
            </Button>
            <div className="flex justify-between text-sm">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900"
                onClick={() => {
                  setStep("email");
                  setCode("");
                  setError(null);
                }}
              >
                <ArrowLeft className="w-4 h-4" /> E-postayı değiştir
              </button>
              <button
                type="button"
                className="text-blue-700 hover:underline disabled:opacity-50"
                onClick={() => sendCode()}
                disabled={busy}
              >
                Kodu tekrar gönder
              </button>
            </div>
          </form>
        )}

        <a href="/" className="block text-center text-sm text-gray-500 hover:text-gray-700 mt-6">
          Ana sayfaya dön
        </a>
      </div>
    </div>
  );
}
