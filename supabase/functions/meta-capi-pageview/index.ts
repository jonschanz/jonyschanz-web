// Meta Conversions API - PageView + ViewContent
// Espejo server-side de los eventos que dispara el pixel del navegador en index.html.
// Se deduplica con el pixel usando event_id.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const PIXEL_ID = "1616245029650497";
const META_API_VERSION = "v21.0";

const ALLOWED_HOSTS = new Set([
  "jonyschanz.lovable.app",
  "id-preview--427bd9eb-393b-4f65-a3d1-8cc15ef3e9f0.lovable.app",
]);

const ALLOWED_EVENTS = new Set(["PageView", "ViewContent"]);

function genericError(status: number) {
  return new Response(
    JSON.stringify({ error: "Tracking event failed" }),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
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

async function sha256(input: string): Promise<string> {
  const data = new TextEncoder().encode(input.trim().toLowerCase());
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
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
      event_name: rawEventName,
      event_id,
      event_source_url,
      user_agent,
      fbp,
      fbc,
      external_id,
      email,
      value: rawValue,
      currency: rawCurrency,
    } = body ?? {};

    const event_name = typeof rawEventName === "string" && ALLOWED_EVENTS.has(rawEventName)
      ? rawEventName
      : "PageView";

    if (!event_id || typeof event_id !== "string" || event_id.length > 128) {
      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const safeSourceUrl = sanitizeSourceUrl(event_source_url);
    const safeUserAgent = typeof user_agent === "string" && user_agent.length <= 512
      ? user_agent
      : req.headers.get("user-agent") ?? undefined;
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("cf-connecting-ip") ??
      undefined;

    const userData: Record<string, unknown> = {
      client_user_agent: safeUserAgent,
      client_ip_address: clientIp,
    };
    if (typeof fbp === "string" && fbp.length <= 256) userData.fbp = fbp;
    if (typeof fbc === "string" && fbc.length <= 256) userData.fbc = fbc;
    if (typeof external_id === "string" && external_id.length > 0 && external_id.length <= 256) {
      // external_id se hashea también (recomendación de Meta)
      userData.external_id = [await sha256(external_id)];
    }
    if (typeof email === "string" && email.length > 0 && email.length <= 254) {
      userData.em = [await sha256(email)];
    }

    const customData: Record<string, unknown> = {};
    if (event_name === "ViewContent") {
      customData.content_name = "Inteligencia Emocional - Landing";
      customData.content_category = "curso";
      customData.content_ids = ["ie-curso-17"];
      customData.content_type = "product";
      // Meta exige value/currency en ViewContent para diagnóstico de calidad.
      const numValue = typeof rawValue === "number" && isFinite(rawValue) && rawValue > 0
        ? Math.round(rawValue * 100) / 100
        : 17;
      const cur = typeof rawCurrency === "string" && /^[A-Z]{3}$/.test(rawCurrency)
        ? rawCurrency
        : "USD";
      customData.value = numValue;
      customData.currency = cur;
    }

    const payload = {
      data: [
        {
          event_name,
          event_time: Math.floor(Date.now() / 1000),
          event_id,
          event_source_url: safeSourceUrl,
          action_source: "website",
          user_data: userData,
          ...(Object.keys(customData).length ? { custom_data: customData } : {}),
        },
      ],
    };

    const url = `https://graph.facebook.com/${META_API_VERSION}/${PIXEL_ID}/events?access_token=${accessToken}`;

    const metaRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!metaRes.ok) {
      const metaJson = await metaRes.json().catch(() => ({}));
      console.error("Meta CAPI pageview error:", metaRes.status, metaJson);
      return genericError(502);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("meta-capi-pageview exception:", err);
    return genericError(500);
  }
});
