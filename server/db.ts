import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../drizzle/schema.js";
import { InsertUser, users } from "../drizzle/schema.js";
import { ENV } from "./_core/env.js";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

/**
 * Drizzle örneğini ilk kullanımda oluşturur; böylece testler ve yerel araçlar
 * veritabanı olmadan da çalışabilir.
 *
 * prepare: false — Supabase'in işlem modundaki bağlantı havuzu (port 6543)
 * hazırlanmış ifadeleri desteklemez; doğrudan bağlantıda da sorun çıkarmaz.
 */
export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try {
      const client = postgres(ENV.databaseUrl, { prepare: false, max: 10 });
      _db = drizzle(client, { schema });
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

/** E-posta yönetici listesindeyse hekim/yönetici rolü verilir. */
export function roleForEmail(email: string | null | undefined): "admin" | "user" {
  if (!email) return "user";
  return ENV.adminEmails.includes(email.trim().toLowerCase()) ? "admin" : "user";
}

/**
 * Supabase Auth kullanıcısını uygulama kullanıcı tablosuna yazar ya da günceller.
 * Rol her girişte ADMIN_EMAILS listesine göre yeniden belirlenir; listeden
 * çıkarılan bir adres bir sonraki istekte yönetici yetkisini kaybeder.
 */
export async function upsertUser(
  user: Pick<InsertUser, "authId" | "email" | "name" | "loginMethod">
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return undefined;
  }

  const now = new Date();
  const values: InsertUser = {
    authId: user.authId,
    email: user.email ?? null,
    name: user.name ?? null,
    loginMethod: user.loginMethod ?? null,
    role: roleForEmail(user.email),
    lastSignedIn: now,
  };

  const [row] = await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({
      target: users.authId,
      set: {
        email: values.email,
        name: values.name,
        loginMethod: values.loginMethod,
        role: values.role,
        lastSignedIn: now,
      },
    })
    .returning();

  return row;
}

export async function getUserByAuthId(authId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.authId, authId)).limit(1);
  return result[0];
}
