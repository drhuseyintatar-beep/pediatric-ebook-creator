import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ENV } from "./env.js";

let _admin: SupabaseClient | null = null;

/**
 * Sunucu tarafı Supabase istemcisi (service role). Token doğrulama ve
 * depolama için kullanılır. Bu anahtar RLS'yi atlar; yalnızca sunucuda kalmalıdır.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (_admin) return _admin;
  if (!ENV.supabaseUrl || !ENV.supabaseServiceRoleKey) {
    throw new Error(
      "Supabase yapılandırılmamış: SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli."
    );
  }
  _admin = createClient(ENV.supabaseUrl, ENV.supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return _admin;
}
