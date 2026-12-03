import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Tablolar Supabase Postgres üzerinde "public" şemasında durur. Supabase bu
 * şemayı varsayılan olarak REST API'ye açtığı için her tabloda RLS açıktır ve
 * hiçbir politika tanımlı değildir: tarayıcıdaki anon anahtar bu tablolara
 * erişemez, yalnızca sunucunun doğrudan veritabanı bağlantısı erişir.
 */

export const userRole = pgEnum("user_role", ["user", "admin"]);

/** Uygulama kullanıcıları. authId, Supabase Auth kullanıcı kimliğidir (auth.users.id). */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  authId: uuid("auth_id").notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("login_method", { length: 64 }),
  role: userRole("role").default("user").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  lastSignedIn: timestamp("last_signed_in", { withTimezone: true }).defaultNow().notNull(),
}).enableRLS();

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Kullanıcıların oluşturduğu e-kitaplar (sunucu arşivi).
 * id istemcide üretilen UUID'dir; böylece tarayıcı arşiviyle eşleşir.
 */
export const ebooks = pgTable(
  "ebooks",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 300 }).notNull(),
    topic: varchar("topic", { length: 300 }).notNull(),
    language: varchar("language", { length: 8 }).notNull(),
    ageGroup: varchar("age_group", { length: 16 }).notNull(),
    style: varchar("style", { length: 32 }).notNull(),
    complexity: varchar("complexity", { length: 32 }).notNull(),
    visualLevel: varchar("visual_level", { length: 32 }).notNull(),
    contentLength: varchar("content_length", { length: 16 }).notNull(),
    region: varchar("region", { length: 16 }).notNull(),
    childName: varchar("child_name", { length: 100 }),
    content: text("content").notNull(),
    wordCount: integer("word_count").notNull().default(0),
    /** Hekim içeriği okuyup onayladı mı? Dışa aktarma ve tanıtım için gerekir. */
    medicallyReviewed: boolean("medically_reviewed").notNull().default(false),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    /** Onayı veren hekim (users.id). */
    reviewedBy: integer("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    /** Onaylanan başlık + metnin SHA-256 özeti (shared/review.ts). Eşleşmezse onay geçersizdir. */
    reviewedHash: varchar("reviewed_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => [index("ebooks_user_created_idx").on(table.userId, table.createdAt)]
).enableRLS();

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;
