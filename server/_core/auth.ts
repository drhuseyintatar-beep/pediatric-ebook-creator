import type { Request } from "express";
import type { User } from "../../drizzle/schema.js";
import * as db from "../db.js";
import { getSupabaseAdmin } from "./supabase.js";

/** Doğrulanmış Supabase kullanıcısının uygulamanın ihtiyaç duyduğu kısmı. */
export type VerifiedIdentity = {
  authId: string;
  email: string | null;
  emailConfirmed: boolean;
  name: string | null;
  loginMethod: string | null;
};

export type IdentityVerifier = (token: string) => Promise<VerifiedIdentity | null>;

/** "Authorization: Bearer <token>" başlığından erişim token'ını çıkarır. */
export function extractBearerToken(req: Pick<Request, "headers">): string | null {
  const header = req.headers.authorization;
  if (typeof header !== "string") return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  const token = match?.[1]?.trim();
  return token ? token : null;
}

/** Token'ı Supabase Auth'a sordurarak doğrular (imza, süre ve oturumun iptali dahil). */
export const verifyWithSupabase: IdentityVerifier = async token => {
  const { data, error } = await getSupabaseAdmin().auth.getUser(token);
  if (error || !data.user) return null;
  const u = data.user;
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const name =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    null;
  return {
    authId: u.id,
    email: u.email ?? null,
    emailConfirmed: Boolean(u.email_confirmed_at),
    name,
    loginMethod: (u.app_metadata?.provider as string | undefined) ?? null,
  };
};

/**
 * Aynı token ile gelen ardışık istekler için doğrulama sonucunu kısa süre
 * önbellekte tutar; böylece her tRPC çağrısı Supabase'e ve veritabanına gitmez.
 */
const CACHE_TTL_MS = 60_000;
const CACHE_MAX = 1000;
const cache = new Map<string, { user: User; expiresAt: number }>();

export function clearAuthCache() {
  cache.clear();
}

export async function authenticateRequest(
  req: Pick<Request, "headers">,
  verify: IdentityVerifier = verifyWithSupabase,
  now = Date.now()
): Promise<User | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const cached = cache.get(token);
  if (cached && cached.expiresAt > now) return cached.user;

  const identity = await verify(token);
  if (!identity) return null;

  const user = await db.upsertUser({
    authId: identity.authId,
    // Doğrulanmamış e-posta yönetici yetkisi için kullanılamaz.
    email: identity.emailConfirmed ? identity.email : null,
    name: identity.name,
    loginMethod: identity.loginMethod,
  });
  if (!user) return null;

  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(token, { user, expiresAt: now + CACHE_TTL_MS });
  return user;
}
