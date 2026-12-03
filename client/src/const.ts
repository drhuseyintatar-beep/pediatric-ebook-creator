/** Giriş sayfasının adresi; girişten sonra kullanıcı bulunduğu sayfaya döner. */
export const getLoginUrl = (next?: string) => {
  const target =
    next ?? (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
  const safeTarget = target.startsWith("/giris") ? "/" : target;
  return `/giris?next=${encodeURIComponent(safeTarget)}`;
};
