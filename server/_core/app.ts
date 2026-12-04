import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "../routers.js";
import { createContext } from "./context.js";

/**
 * API uygulaması (tRPC). Hem yerel sunucu (index.ts) hem de Vercel
 * fonksiyonu (api/index.ts) bu uygulamayı kullanır.
 */
export function createApp() {
  const app = express();
  // Body limit: en uzun e-kitap ~200 bin karakter; 2 MB yeterli
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ limit: "2mb", extended: true }));
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  return app;
}
