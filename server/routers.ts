import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { checkRateLimit } from "./_core/rateLimit";
import { z } from "zod";
import { generatePromo } from "./services/promoService";
import { generateContentWithAI, generateTitleWithAI } from "./services/contentService";
import { generateAndUploadPDF, generateAndUploadEPUB } from "./services/exportService";
import { deleteEbook, getEbook, listEbooks, markEbookReviewed, saveEbook } from "./ebookRepo";
import { BookPromo } from "@shared/types";
import { DEFAULT_AUTHOR, SUPPORTED_LANGUAGES } from "@shared/ebook";

const languageSchema = z.enum(SUPPORTED_LANGUAGES).default("tr");
const shortText = (max: number) => z.string().trim().max(max);

/** LLM çıktısı için üst sınırlar (en uzun kitap ~5000 kelime ≈ 40 bin karakter). */
const MAX_CONTENT_CHARS = 200_000;
const MAX_TITLE_CHARS = 300;

const DRAFT_AUTHOR = "PediBook AI — hekim onayı bekleyen taslak";

/** Hekim onayı yalnızca yönetici (hesap sahibi hekim) tarafından verilebilir. */
function resolveAuthor(
  user: { role: string },
  medicalReviewConfirmed: boolean | undefined
): string {
  return user.role === "admin" && medicalReviewConfirmed ? DEFAULT_AUTHOR : DRAFT_AUTHOR;
}

const exportInput = z.object({
  bookId: z.string().uuid().optional(),
  title: shortText(MAX_TITLE_CHARS).min(1),
  content: z.string().min(1).max(MAX_CONTENT_CHARS),
  language: languageSchema,
  /** Hekim içeriği okuyup onayladığını beyan eder (yalnızca yönetici için geçerli). */
  medicalReviewConfirmed: z.boolean().optional(),
});

const ebookInput = z.object({
  id: z.string().uuid(),
  title: shortText(MAX_TITLE_CHARS).min(1),
  topic: shortText(300).min(1),
  language: languageSchema,
  ageGroup: shortText(16),
  style: shortText(32),
  complexity: shortText(32),
  visualLevel: shortText(32),
  contentLength: shortText(16),
  region: shortText(16),
  childName: shortText(100).optional(),
  content: z.string().min(1).max(MAX_CONTENT_CHARS),
  wordCount: z.number().int().min(0).max(1_000_000),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // E-kitap içerik üretimi (giriş zorunlu, istek sınırlı)
  content: router({
    generate: protectedProcedure
      .input(
        z.object({
          topic: shortText(200).min(1),
          language: languageSchema,
          style: shortText(32).default("warm"),
          ageGroup: shortText(16).default("all"),
          complexity: shortText(32).default("intermediate"),
          contentLength: z.enum(["short", "medium", "long"]).default("medium"),
          region: shortText(16).default("tr"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        checkRateLimit("content", ctx.user.id);
        const [content, title] = await Promise.all([
          generateContentWithAI(input),
          generateTitleWithAI(input.topic, input.language),
        ]);
        return { content, title };
      }),
  }),

  // Dışa aktarma (PDF/EPUB)
  export: router({
    toPDF: protectedProcedure.input(exportInput).mutation(async ({ input, ctx }) => {
      checkRateLimit("export", ctx.user.id);
      const author = resolveAuthor(ctx.user, input.medicalReviewConfirmed);
      if (author === DEFAULT_AUTHOR && input.bookId) {
        await markEbookReviewed(ctx.user.id, input.bookId).catch(() => undefined);
      }
      try {
        return await generateAndUploadPDF({ ...input, authorName: author }, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "PDF oluşturulamadı",
        });
      }
    }),

    toEPUB: protectedProcedure.input(exportInput).mutation(async ({ input, ctx }) => {
      checkRateLimit("export", ctx.user.id);
      const author = resolveAuthor(ctx.user, input.medicalReviewConfirmed);
      if (author === DEFAULT_AUTHOR && input.bookId) {
        await markEbookReviewed(ctx.user.id, input.bookId).catch(() => undefined);
      }
      try {
        return await generateAndUploadEPUB({ ...input, authorName: author }, ctx.user.id);
      } catch (error) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "EPUB oluşturulamadı",
        });
      }
    }),
  }),

  // Tanıtım metni: hekim adıyla yapılan pazarlama olduğu için yalnızca
  // yönetici, hekim onayını beyan ederek üretebilir.
  promo: router({
    generate: adminProcedure
      .input(
        z.object({
          title: shortText(MAX_TITLE_CHARS),
          subtitle: shortText(300).optional(),
          content: z.string().max(MAX_CONTENT_CHARS),
          topic: shortText(300),
          ageGroup: shortText(16),
          language: languageSchema,
          style: shortText(32),
          complexity: shortText(32),
          visualLevel: shortText(32),
          contentLength: shortText(16),
          region: shortText(16),
          medicalReviewConfirmed: z.literal(true, {
            error: "Tanıtım oluşturmadan önce içeriği okuyup onaylamalısınız.",
          }),
        })
      )
      .mutation(async ({ input, ctx }): Promise<BookPromo> => {
        checkRateLimit("promo", ctx.user.id);
        const { medicalReviewConfirmed: _confirmed, ...rest } = input;
        void _confirmed;
        return await generatePromo({ ...rest, authorname: DEFAULT_AUTHOR });
      }),
  }),

  // Sunucu arşivi (cihazlar arası)
  archive: router({
    list: protectedProcedure.query(({ ctx }) => listEbooks(ctx.user.id)),
    get: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .query(async ({ ctx, input }) => {
        const book = await getEbook(ctx.user.id, input.id);
        if (!book) throw new TRPCError({ code: "NOT_FOUND", message: "Kitap bulunamadı." });
        return book;
      }),
    save: protectedProcedure.input(ebookInput).mutation(async ({ ctx, input }) => {
      await saveEbook(ctx.user.id, input);
      return { success: true } as const;
    }),
    delete: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        await deleteEbook(ctx.user.id, input.id);
        return { success: true } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;
