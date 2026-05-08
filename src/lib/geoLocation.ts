// Geo-IP lookup ligero, gratis y sin API key.
// Usa ipwho.is (HTTPS, CORS abierto, sin auth). Cacheamos el resultado por
// sesión para no hacer un fetch por cada click/evento.

const COUNTRY_KEY = "ie_geo_country_v1";
let inflight: Promise<string | null> | null = null;

function readCache(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(COUNTRY_KEY);
  } catch {
    return null;
  }
}

function writeCache(code: string) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(COUNTRY_KEY, code);
  } catch {
    /* noop */
  }
}

// Devuelve el código ISO de país de 2 letras (ej "AR", "MX") o null si no se pudo.
export async function getCountryCode(): Promise<string | null> {
  const cached = readCache();
  if (cached) return cached;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch("https://ipwho.is/?fields=country_code,success", {
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) return null;
      const data = (await res.json()) as { success?: boolean; country_code?: string };
      if (data?.success === false) return null;
      const code = (data?.country_code || "").toUpperCase().slice(0, 2);
      if (!code || code.length !== 2) return null;
      writeCache(code);
      return code;
    } catch {
      return null;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

// Versión sincrónica: devuelve lo que haya en cache (puede ser null la primera vez).
export function getCachedCountryCode(): string | null {
  return readCache();
}

// Convierte "AR" -> "🇦🇷" (emoji bandera). Si no es válido devuelve "".
export function countryCodeToFlag(code: string | null | undefined): string {
  if (!code || code.length !== 2) return "";
  const cc = code.toUpperCase();
  const A = 0x1f1e6;
  const a = "A".charCodeAt(0);
  return (
    String.fromCodePoint(A + (cc.charCodeAt(0) - a)) +
    String.fromCodePoint(A + (cc.charCodeAt(1) - a))
  );
}
