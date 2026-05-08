// Hotmart Postback (webhook) -> Meta Conversions API
// Recibe el postback de Hotmart cuando hay una venta y dispara
// el evento "Purchase" a Meta CAPI con valor real en USD.
//
// Configurar en Hotmart: Herramientas -> Webhook (Postback)
//   URL: https://<project-ref>.supabase.co/functions/v1/hotmart-webhook
//   Versión: 2.0.0
//   Eventos: PURCHASE_APPROVED, PURCHASE_COMPLETE
//
// Hotmart envía un campo "hottok" en el body que debemos validar
// contra el secret HOTMART_HOTTOK para asegurar que el webhook es legítimo.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-hotmart-hottok",
};

const PIXEL_ID = "1616245029650497";
const META_API_VERSION = "v21.0";

// Eventos de Hotmart que cuentan como compra confirmada
const PURCHASE_EVENTS = new Set([
  "PURCHASE_APPROVED",
  "PURCHASE_COMPLETE",
  "PURCHASE_PROTEST",
]);

function genericError(status: number, message = "Webhook failed") {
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

// Hotmart usa varias formas según versión del postback
function extractHottok(body: Record<string, unknown>, req: Request): string | null {
  const headerTok = req.headers.get("x-hotmart-hottok");
  if (headerTok) return headerTok;
  if (typeof body.hottok === "string") return body.hottok;
  return null;
}

function getNested(obj: unknown, path: string[]): unknown {
  let cur: unknown = obj;
  for (const k of path) {
    if (cur && typeof cur === "object" && k in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[k];
    } else {
      return undefined;
    }
  }
  return cur;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return genericError(405, "Method not allowed");
  }

  try {
    const accessToken = Deno.env.get("META_CAPI_ACCESS_TOKEN");
    const expectedHottok = Deno.env.get("HOTMART_HOTTOK");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!expectedHottok) {
      console.error("Missing HOTMART_HOTTOK env var");
      return genericError(500);
    }

    const body = await req.json().catch(() => ({}));

    // 1) Validar token de Hotmart
    const hottok = extractHottok(body, req);
    if (!hottok || hottok !== expectedHottok) {
      console.warn("Invalid Hotmart hottok received");
      return genericError(401, "Unauthorized");
    }

    // 2) Soportar postback v1 (event en root) y v2 (event en body.event)
    const event =
      (typeof body.event === "string" && body.event) ||
      (typeof getNested(body, ["data", "purchase", "status"]) === "string"
        ? (getNested(body, ["data", "purchase", "status"]) as string)
        : "") ||
      "";

    // Solo disparamos Purchase para eventos de compra aprobada
    if (!PURCHASE_EVENTS.has(event.toUpperCase())) {
      // Igual respondemos 200 para que Hotmart no reintente
      console.log("Hotmart event ignored:", event);
      return new Response(JSON.stringify({ ok: true, ignored: event }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3) Extraer datos de comprador y venta (v2 layout)
    const buyerEmail =
      (getNested(body, ["data", "buyer", "email"]) as string | undefined) ??
      (body.email as string | undefined);
    const buyerName =
      (getNested(body, ["data", "buyer", "name"]) as string | undefined) ??
      (body.name as string | undefined);
    const buyerPhone =
      (getNested(body, ["data", "buyer", "checkout_phone"]) as string | undefined) ??
      (getNested(body, ["data", "buyer", "phone"]) as string | undefined);
    const buyerDocument =
      (getNested(body, ["data", "buyer", "document"]) as string | undefined);
    const buyerAddressCity =
      (getNested(body, ["data", "buyer", "address", "city"]) as string | undefined);
    const buyerAddressState =
      (getNested(body, ["data", "buyer", "address", "state"]) as string | undefined);
    const buyerAddressCountry =
      (getNested(body, ["data", "buyer", "address", "country_iso"]) as string | undefined) ??
      (getNested(body, ["data", "buyer", "address", "country"]) as string | undefined);
    const buyerAddressZip =
      (getNested(body, ["data", "buyer", "address", "zipcode"]) as string | undefined);

    const priceValue =
      (getNested(body, ["data", "purchase", "price", "value"]) as number | undefined) ??
      (body.price as number | undefined) ??
      17;
    const priceCurrency =
      (getNested(body, ["data", "purchase", "price", "currency_value"]) as string | undefined) ??
      (body.currency as string | undefined) ??
      "USD";

    const transaction =
      (getNested(body, ["data", "purchase", "transaction"]) as string | undefined) ??
      (body.transaction as string | undefined) ??
      crypto.randomUUID();

    // 4) Guardar la venta en DB + recuperar fbp/fbc/event_source_url del lead original
    let leadFbp: string | null = null;
    let leadFbc: string | null = null;
    let leadSourceUrl: string | null = null;
    if (supabaseUrl && serviceKey) {
      try {
        const sb = createClient(supabaseUrl, serviceKey);

        // Buscamos el lead original por email para recuperar fbp/fbc (mejor EMQ)
        if (buyerEmail) {
          const { data: priorLead } = await sb
            .from("leads")
            .select("fbp, fbc, event_source_url")
            .eq("email", buyerEmail.toLowerCase())
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (priorLead) {
            leadFbp = (priorLead as { fbp?: string | null }).fbp ?? null;
            leadFbc = (priorLead as { fbc?: string | null }).fbc ?? null;
            leadSourceUrl =
              (priorLead as { event_source_url?: string | null }).event_source_url ?? null;
          }
        }

        // Reusamos la tabla leads para registrar el evento de compra
        await sb.from("leads").insert({
          name: buyerName ?? "Hotmart buyer",
          email: buyerEmail ?? `unknown-${transaction}@hotmart.local`,
          source: `hotmart:${event}`,
          fbp: leadFbp,
          fbc: leadFbc,
          event_source_url: leadSourceUrl,
        });
      } catch (e) {
        console.warn("DB log failed", e);
      }
    }

    // 5) Disparar Purchase a Meta CAPI
    if (!accessToken) {
      console.error("Missing META_CAPI_ACCESS_TOKEN env var");
      return genericError(500);
    }

    // Normalizar teléfono: solo dígitos (formato E.164 sin "+")
    const normalizePhone = (p: string) => p.replace(/\D/g, "");

    const nameParts = buyerName ? buyerName.trim().split(/\s+/) : [];
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : undefined;

    const userData: Record<string, unknown> = {};
    if (buyerEmail) userData.em = [await sha256(buyerEmail)];
    if (firstName) userData.fn = [await sha256(firstName)];
    if (lastName) userData.ln = [await sha256(lastName)];
    if (buyerPhone) userData.ph = [await sha256(normalizePhone(buyerPhone))];
    if (buyerAddressCity) userData.ct = [await sha256(buyerAddressCity.replace(/\s+/g, ""))];
    if (buyerAddressState) userData.st = [await sha256(buyerAddressState.replace(/\s+/g, ""))];
    if (buyerAddressCountry) userData.country = [await sha256(buyerAddressCountry.slice(0, 2))];
    if (buyerAddressZip) userData.zp = [await sha256(buyerAddressZip.replace(/\s+/g, ""))];
    if (buyerDocument) userData.external_id = [await sha256(buyerDocument)];
    else if (buyerEmail) userData.external_id = [await sha256(buyerEmail)];
    if (leadFbp) userData.fbp = leadFbp;
    if (leadFbc) userData.fbc = leadFbc;

    const payload = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: `hotmart_${transaction}`, // dedupe por transacción
          event_source_url: leadSourceUrl ?? "https://jonyschanz.lovable.app/",
          action_source: "website",
          user_data: userData,
          custom_data: {
            currency: String(priceCurrency).toUpperCase(),
            value: Number(priceValue),
            content_name: "Inteligencia Emocional",
            content_category: "curso",
            content_ids: ["ie-curso-17"],
            content_type: "product",
            order_id: transaction,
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
      console.error("Meta CAPI Purchase error:", metaRes.status, metaJson);
      // Devolvemos 200 igual para que Hotmart no reintente en loop
    }

    return new Response(
      JSON.stringify({ ok: true, event, transaction }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("hotmart-webhook exception:", err);
    return genericError(500);
  }
});
