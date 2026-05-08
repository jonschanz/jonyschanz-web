// Helpers de identidad de usuario para mejorar el Event Match Quality (EMQ) de Meta.
// - external_id: UUID anónimo persistente en localStorage.
// - fbc: si el usuario llega con ?fbclid=... y aún no hay cookie _fbc, la construimos.
// - email guardado: persistimos el email del lead form para reusarlo en eventos posteriores.

const EXTERNAL_ID_KEY = "ie_ext_id_v1";
const LEAD_KEY = "ie_lead_v1";

export function getExternalId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = localStorage.getItem(EXTERNAL_ID_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `ext_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(EXTERNAL_ID_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[2]) : null;
}

function setCookie(name: string, value: string, days = 90) {
  if (typeof document === "undefined") return;
  const exp = new Date(Date.now() + days * 864e5).toUTCString();
  // Dominio sin subdominio explícito: el navegador lo asigna al host actual.
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${exp}; path=/; SameSite=Lax`;
}

// Si llega con ?fbclid=... y no hay _fbc, generamos el _fbc en el formato que Meta espera:
// fb.<subdomain_index>.<creation_time>.<fbclid>
// Referencia: https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/fbp-and-fbc/
export function ensureFbcFromFbclid(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = getCookie("_fbc");
    if (existing) return existing;
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get("fbclid");
    if (!fbclid) return null;
    const fbc = `fb.1.${Date.now()}.${fbclid}`;
    setCookie("_fbc", fbc, 90);
    return fbc;
  } catch {
    return null;
  }
}

export function getStoredLead(): { name?: string; email?: string } {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LEAD_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === "string" ? parsed.name : undefined,
      email: typeof parsed?.email === "string" ? parsed.email : undefined,
    };
  } catch {
    return {};
  }
}
