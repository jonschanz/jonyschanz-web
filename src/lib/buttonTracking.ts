// Lightweight client-side button click tracker.
// Inserts a row into public.button_clicks via the public anon key (RLS allows insert).
import { supabase } from "@/integrations/supabase/client";
import { getCachedCountryCode, getCountryCode } from "@/lib/geoLocation";
import { getPageLoadedAt } from "@/lib/visitTracking";

const SESSION_KEY = "btn_track_session_v1";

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

export interface TrackButtonOpts {
  buttonId: string;       // identificador único y estable (ej: "hero_primary_cta")
  buttonLabel?: string;   // texto visible
  location?: string;      // sección (ej: "hero", "pricing", "sticky_mobile")
}

export function trackButtonClick(opts: TrackButtonOpts) {
  // Disparamos el lookup (no bloquea). Si ya hay cache, lo usamos sincrónicamente.
  void getCountryCode();
  const country = getCachedCountryCode();

  // Tiempo desde que entró a la página hasta este click (ms).
  const ttc = Math.max(0, Math.min(86400000, Date.now() - getPageLoadedAt()));

  const payload = {
    button_id: opts.buttonId.slice(0, 64),
    button_label: opts.buttonLabel?.slice(0, 200) ?? null,
    location: opts.location?.slice(0, 64) ?? null,
    page_path: typeof window !== "undefined" ? window.location.pathname : null,
    session_id: getSessionId().slice(0, 128),
    fbp: getCookie("_fbp")?.slice(0, 256) ?? null,
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 512) : null,
    referrer: typeof document !== "undefined" ? document.referrer.slice(0, 2048) : null,
    country: country ?? null,
    time_to_click_ms: ttc,
  };
  // Fire-and-forget; never block the UI
  void supabase.from("button_clicks").insert(payload).then(({ error }) => {
    if (error) console.warn("button click track failed", error.message);
  });
}
