import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Giriş sistemi yapılandırılmış mı (VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY)? */
export const isAuthConfigured = Boolean(url && anonKey);

/**
 * Tarayıcı tarafı Supabase istemcisi. Yalnızca herkese açık (anon/publishable)
 * anahtarı kullanır; oturumu tarayıcıda saklar ve süresi dolmadan yeniler.
 */
export const supabase: SupabaseClient | null = isAuthConfigured
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

/** API çağrılarına eklenecek güncel erişim token'ı (yoksa null). */
export async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
