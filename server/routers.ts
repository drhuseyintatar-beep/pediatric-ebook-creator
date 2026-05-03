import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { generatePromo } from "./services/promoService";
import { EbookData, BookPromo } from "@shared/types";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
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
