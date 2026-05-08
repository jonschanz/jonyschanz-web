// Lightweight client-side video event tracker.
// Inserts a row into public.video_events via the public anon key (RLS allows insert).
import { supabase } from "@/integrations/supabase/client";
import { getCachedCountryCode, getCountryCode } from "@/lib/geoLocation";

// Reuse the same session id as button tracking so we can correlate
// "this person unmuted the video AND clicked the pricing CTA".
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

export type VideoEventType =
  | "audio_unmute"
  | "play"
  | "pause"
  | "complete"
  | "progress_25"
  | "progress_50"
  | "progress_75";

export interface TrackVideoEventOpts {
  eventType: VideoEventType;
  videoId?: string;            // ej: "hero_vsl_vimeo_1187161941"
  videoTimeSeconds?: number;   // segundo del video cuando ocurrió
}

export function trackVideoEvent(opts: TrackVideoEventOpts) {
  void getCountryCode();
  const country = getCachedCountryCode();

  const payload = {
    event_type: opts.eventType.slice(0, 64),
    video_id: opts.videoId?.slice(0, 128) ?? null,
    video_time_seconds:
      typeof opts.videoTimeSeconds === "number" && isFinite(opts.videoTimeSeconds)
        ? Math.max(0, Math.round(opts.videoTimeSeconds * 100) / 100)
        : null,
    page_path: typeof window !== "undefined" ? window.location.pathname : null,
    session_id: getSessionId().slice(0, 128),
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 512) : null,
    referrer: typeof document !== "undefined" ? document.referrer.slice(0, 2048) : null,
    country: country ?? null,
  };
  void supabase.from("video_events").insert(payload).then(({ error }) => {
    if (error) console.warn("video event track failed", error.message);
  });
}
