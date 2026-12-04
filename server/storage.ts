// Supabase Storage yardımcıları.
// Dosyalar özel (private) bir kovaya yüklenir ve kullanıcıya süreli, imzalı
// bir indirme bağlantısı verilir. Kova herkese açık olmamalıdır.

import { ENV } from "./_core/env.js";
import { getSupabaseAdmin } from "./_core/supabase.js";

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

/** Aynı adlı dosyaların birbirinin üzerine yazılmaması için kısa rastgele ek. */
function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

function baseName(key: string): string {
  return key.slice(key.lastIndexOf("/") + 1);
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const supabase = getSupabaseAdmin();
  const bucket = supabase.storage.from(ENV.storageBucket);
  const originalName = baseName(normalizeKey(relKey));
  const key = appendHashSuffix(normalizeKey(relKey));

  const body = typeof data === "string" ? Buffer.from(data, "utf-8") : data;
  const { error: uploadError } = await bucket.upload(key, body, {
    contentType,
    upsert: false,
  });
  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const url = await storageGetSignedUrl(key, originalName);
  return { key, url };
}

/** Süreli indirme bağlantısı üretir; downloadName verilirse tarayıcı o adla kaydeder. */
export async function storageGetSignedUrl(relKey: string, downloadName?: string): Promise<string> {
  const { data, error } = await getSupabaseAdmin()
    .storage.from(ENV.storageBucket)
    .createSignedUrl(normalizeKey(relKey), ENV.signedUrlTtlSeconds, {
      download: downloadName ?? true,
    });
  if (error || !data?.signedUrl) {
    throw new Error(`Storage signed URL failed: ${error?.message ?? "empty url"}`);
  }
  return data.signedUrl;
}
