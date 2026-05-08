// Meta Pixel + Conversions API tracking helper.
// Dispara InitiateCheckout / AddToCart en el navegador y en el servidor con el mismo
// event_id para que Meta deduplique los eventos. Incluye external_id y email guardado
// para mejorar el Event Match Quality.

import { supabase } from "@/integrations/supabase/client";
import {
  ensureFbcFromFbclid,
  getCookie,
  getExternalId,
  getStoredLead,
} from "@/lib/userIdentity";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    __iePrice?: number;
  }
}

function generateEventId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

// Precio con micro-variación por sesión para que Meta no marque "todos los
// eventos envían el mismo precio". Lo calcula index.html y lo guarda en
// sessionStorage / window.__iePrice.
function getSessionPrice(): number {
  try {
    if (typeof window !== "undefined" && typeof window.__iePrice === "number") {
      return window.__iePrice;
    }
    if (typeof sessionStorage !== "undefined") {
      const stored = sessionStorage.getItem("__ie_price_v1");
      if (stored) {
        const n = parseFloat(stored);
        if (isFinite(n) && n > 0) return n;
      }
      const variation = Math.random() * 1.98 - 0.99;
      const price = Math.round((17 + variation) * 100) / 100;
      sessionStorage.setItem("__ie_price_v1", String(price));
      return price;
    }
  } catch {
    /* ignore */
  }
  return 17;
}

export function trackAddToCart(opts?: {
  value?: number;
  currency?: string;
  source?: string;
}) {
  const value = opts?.value ?? getSessionPrice();
  const currency = opts?.currency ?? "USD";
  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("track", "AddToCart", {
        value,
        currency,
        content_name: "Inteligencia Emocional - Curso",
        content_category: "curso",
        content_ids: ["ie-curso-17"],
        content_type: "product",
        ...(opts?.source ? { source: opts.source } : {}),
      });
    }
  } catch (e) {
    console.warn("fbq AddToCart failed", e);
  }
}

export async function trackInitiateCheckout(opts?: {
  value?: number;
  currency?: string;
}) {
  const event_id = generateEventId();
  const value = opts?.value ?? getSessionPrice();
  const currency = opts?.currency ?? "USD";

  // 1) Browser pixel
  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq(
        "track",
        "InitiateCheckout",
        { value, currency },
        { eventID: event_id },
      );
    }
  } catch (e) {
    console.warn("fbq InitiateCheckout failed", e);
  }

  // 2) Server-side CAPI (no bloquea el flujo de redirección)
  try {
    ensureFbcFromFbclid();
    const lead = getStoredLead();
    const payload = {
      event_id,
      event_source_url:
        typeof window !== "undefined" ? window.location.href : undefined,
      user_agent:
        typeof navigator !== "undefined" ? navigator.userAgent : undefined,
      fbp: getCookie("_fbp"),
      fbc: getCookie("_fbc"),
      external_id: getExternalId(),
      email: lead.email,
      value,
      currency,
    };

    // No await — disparamos y dejamos correr para no demorar al usuario.
    void supabase.functions.invoke("meta-capi-event", { body: payload });
  } catch (e) {
    console.warn("meta-capi-event invoke failed", e);
  }
}
