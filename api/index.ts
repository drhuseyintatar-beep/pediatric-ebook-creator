/**
 * Vercel sunucusuz fonksiyonu: /api/* isteklerini tRPC uygulamasına iletir.
 * Ön yüz (dist/public) Vercel tarafından statik olarak sunulur.
 */
import { createApp } from "../server/_core/app.js";

export default createApp();
