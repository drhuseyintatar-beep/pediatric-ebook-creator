import { TRPCError } from "@trpc/server";
import { systemRouter } from "./_core/systemRouter.js";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc.js";
import { checkRateLimit } from "./_core/rateLimit.js";
import { z } from "zod";
import { generatePromo } from "./services/promoService.js";
import { generateContentWithAI, generateTitleWithAI } from "./services/contentService.js";
import { generateAndUploadPDF, generateAndUploadEPUB } from "./services/exportService.js";
import {
  approveEbook,
  deleteEbook,
  getEbook,
  getReviewStatus,
  isApprovedVersion,
  listEbooks,
  revokeEbookReview,
  saveEbook,
} from "./ebookRepo.js";
import { BookPromo } from "../shared/types.js";
import { DEFAULT_AUTHOR, SUPPORTED_LANGUAGES } from "../shared/ebook.js";

const languageSchema = z.enum(SUPPORTED_LANGUAGES).default("tr");
const shortText = (max: number) => z.string().trim().max(max);

/** LLM çıktısı için üst sınırlar (en uzun kitap ~5000 kelime ≈ 40 bin karakter). */
const MAX_CONTENT_CHARS = 200_000;
const MAX_TITLE_CHARS = 300;

const DRAFT_AUTHOR = "PediBook AI — hekim onayı bekleyen taslak";

/**
 * Hekim adı yalnızca şu durumda kullanılır: istek yöneticiden (hekimden) gelir ve
 * gönderilen başlık + metin, sunucuda kayıtlı ve hekimce onaylanmış sürümle birebir
 * aynıdır. İstemcinin "onayladım" beyanına güvenilmez.
 */
async function resolveAuthor(
  user: { id: number; role: string },
  input: { bookId?: string; title: string; content: string }
): Promise<string> {
  if (user.role !== "admin" || !input.bookId) return DRAFT_AUTHOR;
  const approved = await isApprovedVersion(user.id, input.bookId, input.title, input.content).catch(
    () => false
  );
  return approved ? DEFAULT_AUTHOR : DRAFT_AUTHOR;
}

const exportInput = z.object({
  bookId: z.string().uuid().optional(),
  title: shortText(MAX_TITLE_CHARS).min(1),
  content: z.string().min(1).max(MAX_CONTENT_CHARS),
  language: languageSchema,
  /** Eski istemcilerle uyumluluk için kabul edilir ama dikkate alınmaz; onay sunucudan okunur. */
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
    // Oturum tarayıcıda Supabase tarafından tutulur; çıkış istemcide yapılır.
    // Bu uç nokta eski istemcilerle uyumluluk için duruyor.
    logout: publicProcedure.mutation(() => ({ success: true }) as const),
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
      const author = await resolveAuthor(ctx.user, input);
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
      const author = await resolveAuthor(ctx.user, input);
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
  // yönetici, sunucuda onaylanmış kitabın aynı sürümü için üretebilir.
  promo: router({
    generate: adminProcedure
      .input(
        z.object({
          bookId: z.string().uuid(),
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
        })
      )
      .mutation(async ({ input, ctx }): Promise<BookPromo> => {
        checkRateLimit("promo", ctx.user.id);
        const { bookId, ...rest } = input;
        const approved = await isApprovedVersion(ctx.user.id, bookId, input.title, input.content);
        if (!approved) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Tanıtım için kitabın bu sürümünü önce onaylamalısınız.",
          });
        }
        return await generatePromo({ ...rest, authorname: DEFAULT_AUTHOR });
      }),
  }),

  // Hekim onayı: onay, kaydedilen başlık + metnin özetine bağlanır.
  review: router({
    status: protectedProcedure
      .input(z.object({ id: z.string().uuid() }))
      .query(({ ctx, input }) => getReviewStatus(ctx.user.id, input.id)),

    /** Verilen sürümü kaydeder ve aynı anda onaylar (hekim ne gördüyse onu onaylar). */
    approve: adminProcedure.input(ebookInput).mutation(async ({ ctx, input }) => {
      await saveEbook(ctx.user.id, input);
      return approveEbook(ctx.user.id, input.id);
    }),

    revoke: adminProcedure
      .input(z.object({ id: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        await revokeEbookReview(ctx.user.id, input.id);
        return { success: true } as const;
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
