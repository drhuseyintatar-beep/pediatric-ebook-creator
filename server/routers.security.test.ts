import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers.js";
import type { TrpcContext } from "./_core/context.js";
import { RATE_LIMITS, resetRateLimits } from "./_core/rateLimit.js";

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({ choices: [{ message: { content: "# Başlık\n## Bölüm\nMetin" } }] })),
}));

const uploads: { key: string; size: number }[] = [];
vi.mock("./storage", () => ({
  storagePut: vi.fn(async (key: string, data: Buffer) => {
    uploads.push({ key, size: data.length });
    return { key, url: `https://example.supabase.co/storage/v1/object/sign/${key}` };
  }),
}));

// Bellek içi arşiv: veritabanı olmadan onay kurallarını sınamak için
type Stored = { userId: number; title: string; content: string; reviewedHash: string | null };
const store = new Map<string, Stored>();
vi.mock("./ebookRepo", async () => {
  const { reviewHash } = await import("@shared/review");
  const status = async (userId: number, id: string) => {
    const b = store.get(id);
    if (!b || b.userId !== userId) return { saved: false, reviewed: false, reviewedAt: null, savedHash: null };
    const savedHash = await reviewHash(b.title, b.content);
    const reviewed = b.reviewedHash === savedHash;
    return { saved: true, reviewed, reviewedAt: reviewed ? new Date() : null, savedHash };
  };
  return {
    listEbooks: vi.fn(async () => []),
    getEbook: vi.fn(async () => null),
    deleteEbook: vi.fn(async () => {}),
    saveEbook: vi.fn(async (userId: number, b: { id: string; title: string; content: string }) => {
      const prev = store.get(b.id);
      const changed = !prev || prev.title !== b.title || prev.content !== b.content;
      store.set(b.id, { userId, title: b.title, content: b.content, reviewedHash: changed ? null : prev!.reviewedHash });
    }),
    approveEbook: vi.fn(async (userId: number, id: string) => {
      const b = store.get(id)!;
      b.reviewedHash = await reviewHash(b.title, b.content);
      return status(userId, id);
    }),
    revokeEbookReview: vi.fn(async (_userId: number, id: string) => {
      const b = store.get(id);
      if (b) b.reviewedHash = null;
    }),
    getReviewStatus: vi.fn(status),
    isApprovedVersion: vi.fn(async (userId: number, id: string, title: string, content: string) => {
      const st = await status(userId, id);
      return st.reviewed && (await reviewHash(title, content)) === st.savedHash;
    }),
  };
});

const pdfAuthors: string[] = [];
vi.mock("./services/exportService", async (orig) => {
  const real = await orig<typeof import("./services/exportService.js")>();
  return {
    ...real,
    generateAndUploadPDF: vi.fn(async (input: { authorName?: string }, userId: number) => {
      pdfAuthors.push(input.authorName ?? "");
      return real.generateAndUploadPDF(input as never, userId);
    }),
  };
});

function ctx(role: "user" | "admin" | null, id = 1): TrpcContext {
  return {
    user: role
      ? {
          id,
          authId: `00000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
          email: null,
          name: "Test",
          loginMethod: "email",
          role,
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        }
      : null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

const genInput = { topic: "Kolik", language: "tr" as const };
const exportInput = { title: "Kolik Rehberi", content: "# Kolik\n## Giriş\nMetin", language: "tr" as const };

beforeEach(() => {
  store.clear();
  resetRateLimits();
  uploads.length = 0;
  pdfAuthors.length = 0;
});

describe("endpoint protection", () => {
  it("rejects anonymous content generation, export and promo", async () => {
    const anon = appRouter.createCaller(ctx(null));
    await expect(anon.content.generate(genInput)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anon.export.toPDF(exportInput)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anon.export.toEPUB(exportInput)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anon.archive.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("allows signed-in users to generate content", async () => {
    const res = await appRouter.createCaller(ctx("user")).content.generate(genInput);
    expect(res.content).toContain("# Başlık");
  });

  it("rate limits content generation per user", async () => {
    const caller = appRouter.createCaller(ctx("user", 7));
    for (let i = 0; i < RATE_LIMITS.content.max; i++) await caller.content.generate(genInput);
    await expect(caller.content.generate(genInput)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    // Başka kullanıcı etkilenmez
    await expect(appRouter.createCaller(ctx("user", 8)).content.generate(genInput)).resolves.toBeDefined();
  });

  it("rejects oversized and unsupported-language input", async () => {
    const caller = appRouter.createCaller(ctx("user"));
    await expect(
      caller.export.toPDF({ ...exportInput, content: "x".repeat(200_001) })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      caller.content.generate({ ...genInput, language: "xx" as never })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("only allows promo for the admin's approved version", async () => {
    const bookId = "33333333-3333-4333-8333-333333333333";
    const promoInput = {
      bookId, title: "T", content: "c", topic: "t", ageGroup: "0-1", language: "tr" as const, style: "warm",
      complexity: "basic", visualLevel: "balanced", contentLength: "short", region: "tr",
    };
    await expect(appRouter.createCaller(ctx("user")).promo.generate(promoInput)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    // Onaysız kitap için hekim de tanıtım üretemez
    await expect(appRouter.createCaller(ctx("admin")).promo.generate(promoInput)).rejects.toMatchObject({
      code: "PRECONDITION_FAILED",
    });
  });

  it("only admins can approve or revoke", async () => {
    const user = appRouter.createCaller(ctx("user"));
    await expect(user.review.approve(bookInput())).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(user.review.revoke({ id: BOOK_ID })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

const BOOK_ID = "22222222-2222-4222-8222-222222222222";
const bookInput = (over: Partial<{ title: string; content: string }> = {}) => ({
  id: BOOK_ID,
  title: exportInput.title,
  topic: "Kolik",
  language: "tr" as const,
  ageGroup: "0-1",
  style: "warm",
  complexity: "basic",
  visualLevel: "balanced",
  contentLength: "short",
  region: "tr",
  content: exportInput.content,
  wordCount: 3,
  ...over,
});

describe("medical review", () => {
  it("ignores the client's approval claim; doctor's name requires a server-side approval", async () => {
    const admin = appRouter.createCaller(ctx("admin"));
    await admin.archive.save(bookInput());
    await admin.export.toPDF({ ...exportInput, bookId: BOOK_ID, medicalReviewConfirmed: true });
    await appRouter.createCaller(ctx("user")).export.toPDF({ ...exportInput, medicalReviewConfirmed: true });
    expect(pdfAuthors[0]).toContain("taslak");
    expect(pdfAuthors[1]).toContain("taslak");
  });

  it("uses the doctor's name only for the exact approved version", async () => {
    const admin = appRouter.createCaller(ctx("admin"));
    const status = await admin.review.approve(bookInput());
    expect(status.reviewed).toBe(true);
    expect(await admin.review.status({ id: BOOK_ID })).toMatchObject({ saved: true, reviewed: true });

    await admin.export.toPDF({ ...exportInput, bookId: BOOK_ID });
    // Kaydedilmemiş bir düzenlemeyle indirme → taslak
    await admin.export.toPDF({ ...exportInput, bookId: BOOK_ID, content: exportInput.content + "\nek" });
    // Başlık değişikliği de onayı geçersiz kılar
    await admin.export.toPDF({ ...exportInput, bookId: BOOK_ID, title: "Başka başlık" });
    expect(pdfAuthors).toEqual(["Uzm. Dr. Hüseyin TATAR", expect.stringContaining("taslak"), expect.stringContaining("taslak")]);
  });

  it("drops the approval when the saved text changes, and on revoke", async () => {
    const admin = appRouter.createCaller(ctx("admin"));
    await admin.review.approve(bookInput());
    await admin.archive.save(bookInput({ content: exportInput.content + "\nyeni paragraf" }));
    expect((await admin.review.status({ id: BOOK_ID })).reviewed).toBe(false);

    await admin.review.approve(bookInput());
    await admin.review.revoke({ id: BOOK_ID });
    expect((await admin.review.status({ id: BOOK_ID })).reviewed).toBe(false);
  });

  it("does not let another doctor's approval apply to someone else's book", async () => {
    await appRouter.createCaller(ctx("admin", 1)).review.approve(bookInput());
    await appRouter.createCaller(ctx("admin", 2)).export.toPDF({ ...exportInput, bookId: BOOK_ID });
    expect(pdfAuthors[0]).toContain("taslak");
  });
});

describe("export files", () => {
  it("uploads a real PDF under the user's folder", async () => {
    const res = await appRouter.createCaller(ctx("user", 42)).export.toPDF(exportInput);
    expect(res.fileName).toBe("kolik_rehberi.pdf");
    expect(uploads[0].key).toBe("ebooks/42/pdf/kolik_rehberi.pdf");
    expect(uploads[0].size).toBeGreaterThan(1000);
  });

  it("refuses Arabic PDF with a clear message but allows EPUB", async () => {
    const caller = appRouter.createCaller(ctx("user"));
    await expect(caller.export.toPDF({ ...exportInput, language: "ar" })).rejects.toThrow(/EPUB/);
    await expect(caller.export.toEPUB({ ...exportInput, language: "ar" })).resolves.toMatchObject({
      fileName: "kolik_rehberi.epub",
    });
  });
});
