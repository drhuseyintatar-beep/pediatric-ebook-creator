import { boolean, index, int, mediumtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Kullanıcıların oluşturduğu e-kitaplar (sunucu arşivi).
 * id istemcide üretilen UUID'dir; böylece tarayıcı arşiviyle eşleşir.
 */
export const ebooks = mysqlTable(
  "ebooks",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: int("userId").notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    topic: varchar("topic", { length: 300 }).notNull(),
    language: varchar("language", { length: 8 }).notNull(),
    ageGroup: varchar("ageGroup", { length: 16 }).notNull(),
    style: varchar("style", { length: 32 }).notNull(),
    complexity: varchar("complexity", { length: 32 }).notNull(),
    visualLevel: varchar("visualLevel", { length: 32 }).notNull(),
    contentLength: varchar("contentLength", { length: 16 }).notNull(),
    region: varchar("region", { length: 16 }).notNull(),
    childName: varchar("childName", { length: 100 }),
    content: mediumtext("content").notNull(),
    wordCount: int("wordCount").notNull().default(0),
    /** Hekim içeriği okuyup onayladı mı? Dışa aktarma ve tanıtım için gerekir. */
    medicallyReviewed: boolean("medicallyReviewed").notNull().default(false),
    reviewedAt: timestamp("reviewedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [index("ebooks_user_created_idx").on(table.userId, table.createdAt)]
);

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;