import { TRPCError } from "@trpc/server";

/**
 * Basit, bellek içi sabit pencereli istek sınırlayıcı.
 * Tek sunucu örneği için yeterlidir; birden fazla örnekte çalışılacaksa
 * Redis gibi paylaşılan bir depoya taşınmalıdır.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export const RATE_LIMITS = {
  content: { max: 20, windowMs: 60 * 60 * 1000 }, // saatte 20 kitap
  promo: { max: 30, windowMs: 60 * 60 * 1000 },
  export: { max: 60, windowMs: 60 * 60 * 1000 },
} as const;

export type RateLimitName = keyof typeof RATE_LIMITS;

export function checkRateLimit(name: RateLimitName, key: string | number, now = Date.now()) {
  const { max, windowMs } = RATE_LIMITS[name];
  const id = `${name}:${key}`;
  const bucket = buckets.get(id);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(id, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (bucket.count >= max) {
    const minutes = Math.ceil((bucket.resetAt - now) / 60000);
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: `İstek sınırına ulaştınız. Lütfen ${minutes} dakika sonra tekrar deneyin.`,
    });
  }

  bucket.count++;
}

/** Testler için. */
export function resetRateLimits() {
  buckets.clear();
}

// Süresi dolan kayıtları temizle (bellek sızıntısını önler).
setInterval(() => {
  const now = Date.now();
  buckets.forEach((bucket, id) => {
    if (bucket.resetAt <= now) buckets.delete(id);
  });
}, 10 * 60 * 1000).unref();
