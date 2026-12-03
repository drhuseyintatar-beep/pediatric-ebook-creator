import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { ebooks, type Ebook, type InsertEbook } from "../drizzle/schema";
import { getDb } from "./db";

async function requireDb() {
  const db = await getDb();
  if (!db) {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Sunucu arşivi kullanılamıyor (veritabanı yapılandırılmamış).",
    });
  }
  return db;
}

export async function listEbooks(userId: number): Promise<Omit<Ebook, "content">[]> {
  const db = await requireDb();
  const { content: _content, ...columns } = getTableColumns(ebooks);
  void _content;
  return db
    .select(columns)
    .from(ebooks)
    .where(eq(ebooks.userId, userId))
    .orderBy(desc(ebooks.createdAt))
    .limit(500);
}

export async function getEbook(userId: number, id: string): Promise<Ebook | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(ebooks)
    .where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

/** Kitabı kaydeder ya da (aynı kullanıcıya aitse) günceller. */
export async function saveEbook(
  userId: number,
  book: Omit<InsertEbook, "userId" | "medicallyReviewed" | "reviewedAt" | "createdAt" | "updatedAt">
): Promise<void> {
  const db = await requireDb();
  const existing = await db
    .select({ userId: ebooks.userId, content: ebooks.content })
    .from(ebooks)
    .where(eq(ebooks.id, book.id))
    .limit(1);

  if (existing[0] && existing[0].userId !== userId) {
    throw new TRPCError({ code: "CONFLICT", message: "Bu kimlikle başka bir kitap var." });
  }

  if (existing[0]) {
    // İçerik değiştiyse önceki hekim onayı geçersiz olur.
    const contentChanged = existing[0].content !== book.content;
    await db
      .update(ebooks)
      .set({
        ...book,
        ...(contentChanged ? { medicallyReviewed: false, reviewedAt: null } : {}),
      })
      .where(and(eq(ebooks.id, book.id), eq(ebooks.userId, userId)));
  } else {
    await db.insert(ebooks).values({ ...book, userId });
  }
}

export async function markEbookReviewed(userId: number, id: string): Promise<void> {
  const db = await requireDb();
  await db
    .update(ebooks)
    .set({ medicallyReviewed: true, reviewedAt: new Date() })
    .where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)));
}

export async function deleteEbook(userId: number, id: string): Promise<void> {
  const db = await requireDb();
  await db.delete(ebooks).where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)));
}
