// Captura de lead: guarda en DB + dispara evento "Lead" a Meta CAPI
// con email/nombre hasheados para mejorar match quality.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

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

function genericError(status: number, message = "Request failed") {
  return new Response(
    JSON.stringify({ error: message }),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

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

// Validación simple sin dependencia externa
function validate(body: Record<string, unknown>): { ok: true; name: string; email: string } | { ok: false; error: string } {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "Nombre inválido" };
  }
  if (email.length < 5 || email.length > 254) {
    return { ok: false, error: "Email inválido" };
  }
  // Regex simple de email
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Email inválido" };
  }
  return { ok: true, name, email };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return genericError(405, "Method not allowed");
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const accessToken = Deno.env.get("META_CAPI_ACCESS_TOKEN");

    if (!supabaseUrl || !serviceKey) {
      console.error("Missing Supabase env vars");
      return genericError(500);
    }

    const body = await req.json().catch(() => ({}));
    const validation = validate(body);
    if (!validation.ok) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { name, email } = validation;
    const event_id = typeof body.event_id === "string" && body.event_id.length <= 128
      ? body.event_id
      : crypto.randomUUID();
    const fbp = typeof body.fbp === "string" ? body.fbp : null;
    const fbc = typeof body.fbc === "string" ? body.fbc : null;
    const source = typeof body.source === "string" && body.source.length <= 64 ? body.source : "unknown";
    const safeSourceUrl = sanitizeSourceUrl(body.event_source_url);
    const safeUserAgent = typeof body.user_agent === "string" && body.user_agent.length <= 512
      ? body.user_agent
      : req.headers.get("user-agent") ?? null;

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("cf-connecting-ip") ??
      undefined;

    // 1) Guardar lead en DB
    const supabase = createClient(supabaseUrl, serviceKey);
    const { error: dbError } = await supabase.from("leads").insert({
      name,
      email,
      source,
      fbp,
      fbc,
      user_agent: safeUserAgent,
      event_source_url: safeSourceUrl ?? null,
    });

    if (dbError) {
      console.error("DB insert error:", dbError);
      // No bloqueamos: seguimos al envío de Meta CAPI igualmente
    }

    // 2) Disparar evento Lead a Meta CAPI
    if (accessToken) {
      try {
        const [emHash, fnHash] = await Promise.all([
          sha256(email),
          sha256(name.split(" ")[0] ?? name),
        ]);

        const userData: Record<string, unknown> = {
          em: [emHash],
          fn: [fnHash],
          client_user_agent: safeUserAgent ?? undefined,
          client_ip_address: clientIp,
        };
        if (fbp) userData.fbp = fbp;
        if (fbc) userData.fbc = fbc;

        const payload = {
          data: [
            {
              event_name: "Lead",
              event_time: Math.floor(Date.now() / 1000),
              event_id,
              event_source_url: safeSourceUrl,
              action_source: "website",
              user_data: userData,
              custom_data: {
                content_name: "Inteligencia Emocional - Lead Capture",
                source,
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

        if (!metaRes.ok) {
          const metaJson = await metaRes.json().catch(() => ({}));
          console.error("Meta CAPI Lead error:", metaRes.status, metaJson);
        }
      } catch (e) {
        console.error("Meta CAPI Lead exception:", e);
      }
    }

    return new Response(
      JSON.stringify({ ok: true, event_id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("capture-lead exception:", err);
    return genericError(500);
  }
});
