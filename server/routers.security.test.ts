import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { RATE_LIMITS, resetRateLimits } from "./_core/rateLimit";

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

const pdfAuthors: string[] = [];
vi.mock("./services/exportService", async (orig) => {
  const real = await orig<typeof import("./services/exportService")>();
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

  it("only promo for admin with explicit medical review", async () => {
    const promoInput = {
      title: "T", content: "c", topic: "t", ageGroup: "0-1", language: "tr" as const, style: "warm",
      complexity: "basic", visualLevel: "balanced", contentLength: "short", region: "tr",
    };
    await expect(
      appRouter.createCaller(ctx("user")).promo.generate({ ...promoInput, medicalReviewConfirmed: true })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      appRouter.createCaller(ctx("admin")).promo.generate({ ...promoInput, medicalReviewConfirmed: false as never })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("export authorship", () => {
  it("uses the doctor's name only for admin-approved books", async () => {
    await appRouter.createCaller(ctx("user")).export.toPDF({ ...exportInput, medicalReviewConfirmed: true });
    await appRouter.createCaller(ctx("admin")).export.toPDF(exportInput);
    await appRouter.createCaller(ctx("admin")).export.toPDF({ ...exportInput, medicalReviewConfirmed: true });
    expect(pdfAuthors[0]).toContain("taslak");
    expect(pdfAuthors[1]).toContain("taslak");
    expect(pdfAuthors[2]).toBe("Uzm. Dr. Hüseyin TATAR");
  });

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
