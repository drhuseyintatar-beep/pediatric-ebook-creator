import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { ebooks, type Ebook, type InsertEbook } from "../drizzle/schema.js";
import { getDb } from "./db.js";
import { reviewHash, type ReviewStatus } from "../shared/review.js";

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
  book: Omit<
    InsertEbook,
    "userId" | "medicallyReviewed" | "reviewedAt" | "reviewedBy" | "reviewedHash" | "createdAt" | "updatedAt"
  >
): Promise<void> {
  const db = await requireDb();
  const existing = await db
    .select({ userId: ebooks.userId, content: ebooks.content, title: ebooks.title })
    .from(ebooks)
    .where(eq(ebooks.id, book.id))
    .limit(1);

  if (existing[0] && existing[0].userId !== userId) {
    throw new TRPCError({ code: "CONFLICT", message: "Bu kimlikle başka bir kitap var." });
  }

  if (existing[0]) {
    // Başlık ya da metin değiştiyse önceki hekim onayı geçersiz olur.
    const changed = existing[0].content !== book.content || existing[0].title !== book.title;
    await db
      .update(ebooks)
      .set({
        ...book,
        ...(changed
          ? { medicallyReviewed: false, reviewedAt: null, reviewedBy: null, reviewedHash: null }
          : {}),
      })
      .where(and(eq(ebooks.id, book.id), eq(ebooks.userId, userId)));
  } else {
    await db.insert(ebooks).values({ ...book, userId });
  }
}

/** Kayıtlı başlık + metnin özetini hesaplayıp kitabı bu sürümüyle onaylı işaretler. */
export async function approveEbook(userId: number, id: string): Promise<ReviewStatus> {
  const db = await requireDb();
  const book = await getEbook(userId, id);
  if (!book) throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı." });
  const hash = await reviewHash(book.title, book.content);
  const reviewedAt = new Date();
  await db
    .update(ebooks)
    .set({ medicallyReviewed: true, reviewedAt, reviewedBy: userId, reviewedHash: hash })
    .where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)));
  return { saved: true, reviewed: true, reviewedAt, savedHash: hash };
}

export async function revokeEbookReview(userId: number, id: string): Promise<void> {
  const db = await requireDb();
  await db
    .update(ebooks)
    .set({ medicallyReviewed: false, reviewedAt: null, reviewedBy: null, reviewedHash: null })
    .where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)));
}

/** Onay, yalnızca kayıtlı metin onaylanan metinle birebir aynıysa geçerlidir. */
export async function getReviewStatus(userId: number, id: string): Promise<ReviewStatus> {
  const book = await getEbook(userId, id);
  if (!book) return { saved: false, reviewed: false, reviewedAt: null, savedHash: null };
  const savedHash = await reviewHash(book.title, book.content);
  const reviewed = book.medicallyReviewed && book.reviewedHash === savedHash;
  return { saved: true, reviewed, reviewedAt: reviewed ? book.reviewedAt : null, savedHash };
}

/**
 * Verilen başlık + metin, bu kullanıcının hekimce onaylanmış kayıtlı kitabıyla
 * birebir aynı mı? Dışa aktarma ve tanıtımda hekim adının kullanılması buna bağlıdır.
 */
export async function isApprovedVersion(
  userId: number,
  id: string,
  title: string,
  content: string
): Promise<boolean> {
  const status = await getReviewStatus(userId, id);
  if (!status.reviewed || !status.savedHash) return false;
  return (await reviewHash(title, content)) === status.savedHash;
}

export async function deleteEbook(userId: number, id: string): Promise<void> {
  const db = await requireDb();
  await db.delete(ebooks).where(and(eq(ebooks.id, id), eq(ebooks.userId, userId)));
}
