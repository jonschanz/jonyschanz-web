// Registra una visita a la página al cargar Index.
// Usamos sessionStorage para no duplicar la misma sesión y para guardar el
// timestamp de entrada (page_loaded_at), que después usamos para calcular el
// "tiempo hasta el click".
import { supabase } from "@/integrations/supabase/client";
import { getCachedCountryCode, getCountryCode } from "@/lib/geoLocation";

const SESSION_KEY = "btn_track_session_v1";
const VISIT_INSERTED_KEY = "ie_visit_inserted_v1";
const PAGE_LOADED_AT_KEY = "ie_page_loaded_at_v1";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[2]) : null;
}

export function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "mobile";
  return "desktop";
}

export function getPageLoadedAt(): number {
  if (typeof window === "undefined") return Date.now();
  try {
    const stored = sessionStorage.getItem(PAGE_LOADED_AT_KEY);
    if (stored) {
      const n = Number(stored);
      if (isFinite(n) && n > 0) return n;
    }
    const now = Date.now();
    sessionStorage.setItem(PAGE_LOADED_AT_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

export async function trackPageVisit() {
  if (typeof window === "undefined") return;
  // Asegura el timestamp de entrada
  getPageLoadedAt();

  // Insertamos solo una vez por sesión por path
  const path = window.location.pathname;
  let alreadyInserted = false;
  try {
    const stored = sessionStorage.getItem(VISIT_INSERTED_KEY);
    if (stored === path) alreadyInserted = true;
    else sessionStorage.setItem(VISIT_INSERTED_KEY, path);
  } catch {
    /* noop */
  }
  if (alreadyInserted) return;

  // Esperamos al país (con timeout corto) para que la fila quede completa.
  let country: string | null = getCachedCountryCode();
  if (!country) {
    try {
      country = await Promise.race([
        getCountryCode(),
        new Promise<null>((res) => setTimeout(() => res(null), 1500)),
      ]);
    } catch {
      country = null;
    }
  }

  const payload = {
    session_id: getSessionId().slice(0, 128),
    page_path: path.slice(0, 512),
    country: country ?? null,
    device: getDeviceType(),
    user_agent: navigator.userAgent.slice(0, 512),
    referrer: document.referrer ? document.referrer.slice(0, 2048) : null,
    fbp: getCookie("_fbp")?.slice(0, 256) ?? null,
    fbc: getCookie("_fbc")?.slice(0, 512) ?? null,
  };

  void supabase.from("page_visits").insert(payload).then(({ error }) => {
    if (error) console.warn("page visit track failed", error.message);
  });
}
