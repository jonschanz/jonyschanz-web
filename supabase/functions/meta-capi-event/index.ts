// Meta Conversions API - InitiateCheckout event
// Disparado desde el servidor cuando el usuario hace click en el botón de Hotmart.
// Se envía en paralelo al pixel del navegador, deduplicado por event_id.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const PIXEL_ID = "1616245029650497";
const META_API_VERSION = "v21.0";

// Validación server-side
const ALLOWED_CURRENCIES = new Set(["USD", "EUR", "ARS", "MXN", "COP", "CLP", "PEN", "BRL"]);
const ALLOWED_HOSTS = new Set([
  "jonyschanz.lovable.app",
  "id-preview--427bd9eb-393b-4f65-a3d1-8cc15ef3e9f0.lovable.app",
]);
const MAX_VALUE = 10000;
const MIN_VALUE = 0;

// Generic error response — no internal details leaked to callers
function genericError(status: number) {
  return new Response(
    JSON.stringify({ error: "Tracking event failed" }),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

// Hash SHA-256 (lowercase hex) requerido por Meta para datos de usuario
async function sha256(input: string): Promise<string> {
  const data = new TextEncoder().encode(input.trim().toLowerCase());
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function sanitizeSourceUrl(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) return undefined;
  try {
    const u = new URL(raw);
    if (!ALLOWED_HOSTS.has(u.hostname)) return undefined;
    return u.toString();
  } catch {
    return undefined;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const accessToken = Deno.env.get("META_CAPI_ACCESS_TOKEN");
    if (!accessToken) {
      console.error("Missing META_CAPI_ACCESS_TOKEN env var");
      return genericError(500);
    }

    const body = await req.json().catch(() => ({}));
    const {
      event_id,
      event_source_url,
      user_agent,
      email,
      value: rawValue = 17,
      currency: rawCurrency = "USD",
    } = body ?? {};

    if (!event_id || typeof event_id !== "string" || event_id.length > 128) {
      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Validar y clampear value
    const numValue = Number(rawValue);
    const value = Number.isFinite(numValue)
      ? Math.min(MAX_VALUE, Math.max(MIN_VALUE, numValue))
      : 17;

    // Whitelist de monedas
    const currency = typeof rawCurrency === "string" && ALLOWED_CURRENCIES.has(rawCurrency.toUpperCase())
      ? rawCurrency.toUpperCase()
      : "USD";

    // Validar event_source_url (debe ser de un dominio propio)
    const safeSourceUrl = sanitizeSourceUrl(event_source_url);

    // IP del cliente para mejor match quality
    const fbp = typeof body?.fbp === "string" ? body.fbp : null;
    const fbc = typeof body?.fbc === "string" ? body.fbc : null;
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("cf-connecting-ip") ??
      undefined;

    const safeUserAgent = typeof user_agent === "string" && user_agent.length <= 512
      ? user_agent
      : req.headers.get("user-agent") ?? undefined;

    const userData: Record<string, unknown> = {
      client_user_agent: safeUserAgent,
      client_ip_address: clientIp,
    };
    if (typeof email === "string" && email.length <= 254 && email.length > 0) {
      userData.em = [await sha256(email)];
    }
    const external_id = typeof body?.external_id === "string" ? body.external_id : null;
    if (external_id && external_id.length > 0 && external_id.length <= 256) {
      userData.external_id = [await sha256(external_id)];
    }
    if (fbp) userData.fbp = fbp;
    if (fbc) userData.fbc = fbc;

    const payload = {
      data: [
        {
          event_name: "InitiateCheckout",
          event_time: Math.floor(Date.now() / 1000),
          event_id, // dedupe key con el pixel del navegador
          event_source_url: safeSourceUrl,
          action_source: "website",
          user_data: userData,
          custom_data: {
            currency,
            value: String(value),
          },
        },
      ],
    };

    const url = `https://graph.facebook.com/${META_API_VERSION}/${PIXEL_ID}/events?access_token=${accessToken}`;

    const metaRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const metaJson = await metaRes.json().catch(() => ({}));

    if (!metaRes.ok) {
      // Log completo solo del lado del servidor
      console.error("Meta CAPI error:", metaRes.status, metaJson);
      return genericError(502);
    }

    // Solo devolvemos confirmación, sin reenviar payload de Meta
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    // Log completo solo del lado del servidor
    console.error("meta-capi-event exception:", err);
    return genericError(500);
  }
});
