import { TRPCClientError } from "@trpc/client";

/** tRPC hatalarını kullanıcıya gösterilecek Türkçe mesaja çevirir. */
export function describeError(error: unknown, fallback: string): string {
  if (error instanceof TRPCClientError) {
    const code = (error.data as { code?: string } | undefined)?.code;
    switch (code) {
      case "UNAUTHORIZED":
        return "Bu işlem için giriş yapmanız gerekiyor.";
      case "FORBIDDEN":
        return "Bu işlem yalnızca hesap sahibi hekim tarafından yapılabilir.";
      case "TOO_MANY_REQUESTS":
      case "BAD_REQUEST":
      case "PRECONDITION_FAILED":
        // Sunucu bu durumlarda kullanıcıya yönelik Türkçe mesaj döner.
        // (Zod doğrulama hataları JSON dizisi olarak gelir; onları gösterme.)
        if (error.message && !error.message.trim().startsWith("[")) return error.message;
        return fallback;
    }
  }
  return fallback;
}
