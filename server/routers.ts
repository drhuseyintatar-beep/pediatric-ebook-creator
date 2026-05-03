import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { generatePromo } from "./services/promoService";
import { generateContentWithAI, generateTitleWithAI } from "./services/contentService";
import { generateAndUploadPDF, generateAndUploadEPUB } from "./services/exportService";
import { EbookData, BookPromo } from "@shared/types";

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

  // E-Book Content Generation (Gerçek AI)
  content: router({
    generate: publicProcedure
      .input(
        z.object({
          topic: z.string().min(1),
          language: z.string().default("tr"),
          style: z.string().default("warm"),
          ageGroup: z.string().default("all"),
          complexity: z.string().default("intermediate"),
          contentLength: z.string().default("medium"),
        })
      )
      .mutation(async ({ input }) => {
        const content = await generateContentWithAI(input);
        const title = await generateTitleWithAI(input.topic, input.language);
        return { content, title };
      }),
  }),

  // E-Book Export (PDF/EPUB)
  export: router({
    toPDF: publicProcedure
      .input(
        z.object({
          title: z.string(),
          content: z.string(),
          authorName: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await generateAndUploadPDF(
          input.title,
          input.content,
          input.authorName
        );
      }),

    toEPUB: publicProcedure
      .input(
        z.object({
          title: z.string(),
          content: z.string(),
          authorName: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await generateAndUploadEPUB(
          input.title,
          input.content,
          input.authorName
        );
      }),
  }),

  // E-Book Promo Generation
  promo: router({
    generate: publicProcedure
      .input(
        z.object({
          title: z.string(),
          subtitle: z.string().optional(),
          authorname: z.string(),
          content: z.string(),
          topic: z.string(),
          ageGroup: z.string(),
          language: z.string(),
          style: z.string(),
          complexity: z.string(),
          visualLevel: z.string(),
          contentLength: z.string(),
          region: z.string(),
        })
      )
      .mutation(async ({ input }): Promise<BookPromo> => {
        const ebookData: EbookData = input;
        return await generatePromo(ebookData);
      }),
  }),
});

export type AppRouter = typeof appRouter;
