// Meta Ads insights sync — pulls daily ad-level metrics from Meta Graph API
// and upserts them into public.meta_ads_insights for the authenticated user.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const GRAPH_VERSION = "v21.0";

interface InsightRow {
  date_start: string;
  ad_id: string;
  ad_name?: string;
  adset_id?: string;
  adset_name?: string;
  campaign_id?: string;
  campaign_name?: string;
  spend?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  cpc?: string;
  cpm?: string;
  reach?: string;
  actions?: Array<{ action_type: string; value: string }>;
  action_values?: Array<{ action_type: string; value: string }>;
  purchase_roas?: Array<{ action_type: string; value: string }>;
}

function pickConversion(actions?: Array<{ action_type: string; value: string }>): number {
  if (!actions) return 0;
  // Priorizamos purchase, luego lead, luego complete_registration
  const priority = [
    "purchase",
    "offsite_conversion.fb_pixel_purchase",
    "lead",
    "offsite_conversion.fb_pixel_lead",
    "complete_registration",
  ];
  for (const key of priority) {
    const found = actions.find((a) => a.action_type === key);
    if (found) return Number(found.value) || 0;
  }
  return 0;
}

function pickValue(actions?: Array<{ action_type: string; value: string }>): number {
  if (!actions) return 0;
  const priority = ["purchase", "offsite_conversion.fb_pixel_purchase"];
  for (const key of priority) {
    const found = actions.find((a) => a.action_type === key);
    if (found) return Number(found.value) || 0;
  }
  return 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const ACCESS_TOKEN = Deno.env.get("META_ADS_ACCESS_TOKEN");
    const ACCOUNT_ID = Deno.env.get("META_ADS_ACCOUNT_ID");

    if (!ACCESS_TOKEN || !ACCOUNT_ID) {
      return new Response(
        JSON.stringify({ error: "Meta Ads credentials are not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Validar usuario autenticado
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    // Body opcional: { since: 'YYYY-MM-DD', until: 'YYYY-MM-DD' }
    let since: string | undefined;
    let until: string | undefined;
    try {
      const body = await req.json();
      since = body?.since;
      until = body?.until;
    } catch {
      // sin body, usamos default
    }
    if (!since || !until) {
      const now = new Date();
      const start = new Date(now);
      start.setDate(start.getDate() - 29);
      until = now.toISOString().slice(0, 10);
      since = start.toISOString().slice(0, 10);
    }

    const accountId = ACCOUNT_ID.startsWith("act_") ? ACCOUNT_ID : `act_${ACCOUNT_ID}`;
    const fields = [
      "date_start",
      "ad_id",
      "ad_name",
      "adset_id",
      "adset_name",
      "campaign_id",
      "campaign_name",
      "spend",
      "impressions",
      "clicks",
      "ctr",
      "cpc",
      "cpm",
      "reach",
      "actions",
      "action_values",
      "purchase_roas",
    ].join(",");

    const params = new URLSearchParams({
      access_token: ACCESS_TOKEN,
      level: "ad",
      time_increment: "1",
      time_range: JSON.stringify({ since, until }),
      fields,
      limit: "500",
    });

    let url: string | null =
      `https://graph.facebook.com/${GRAPH_VERSION}/${accountId}/insights?${params.toString()}`;

    const allRows: InsightRow[] = [];
    let pages = 0;
    while (url && pages < 20) {
      const resp = await fetch(url);
      const json = await resp.json();
      if (!resp.ok) {
        console.error("Meta API error", json);
        return new Response(
          JSON.stringify({ error: "Meta API error", detail: json }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (Array.isArray(json.data)) allRows.push(...json.data);
      url = json.paging?.next ?? null;
      pages++;
    }

    // Mapeo a filas de DB
    const toUpsert = allRows.map((r) => {
      const spend = Number(r.spend ?? 0) || 0;
      const conversions = pickConversion(r.actions);
      const conversion_value = pickValue(r.action_values);
      const roas = spend > 0 ? conversion_value / spend : 0;
      const cost_per_conversion = conversions > 0 ? spend / conversions : 0;
      return {
        user_id: userId,
        date_start: r.date_start,
        ad_id: r.ad_id,
        ad_name: r.ad_name ?? null,
        adset_id: r.adset_id ?? null,
        adset_name: r.adset_name ?? null,
        campaign_id: r.campaign_id ?? null,
        campaign_name: r.campaign_name ?? null,
        spend,
        impressions: Number(r.impressions ?? 0) || 0,
        clicks: Number(r.clicks ?? 0) || 0,
        ctr: Number(r.ctr ?? 0) || 0,
        cpc: Number(r.cpc ?? 0) || 0,
        cpm: Number(r.cpm ?? 0) || 0,
        reach: Number(r.reach ?? 0) || 0,
        conversions,
        conversion_value,
        roas,
        cost_per_conversion,
        raw: r as unknown as Record<string, unknown>,
        synced_at: new Date().toISOString(),
      };
    });

    if (toUpsert.length > 0) {
      // Upsert por (user_id, date_start, ad_id)
      const { error: upsertErr } = await supabase
        .from("meta_ads_insights")
        .upsert(toUpsert, { onConflict: "user_id,date_start,ad_id" });
      if (upsertErr) {
        console.error("Upsert error", upsertErr);
        return new Response(
          JSON.stringify({ error: "DB upsert failed", detail: upsertErr.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // ============================================================
    // BREAKDOWNS DEMOGRÁFICOS: edad, sexo, país y dispositivo.
    // Meta no permite combinar todos los breakdowns en un solo request,
    // así que hacemos requests separados y guardamos en meta_ads_demographics.
    // ============================================================
    const demoFields = [
      "date_start",
      "ad_id",
      "ad_name",
      "campaign_id",
      "campaign_name",
      "spend",
      "impressions",
      "clicks",
      "ctr",
      "actions",
      "action_values",
    ].join(",");

    type Breakdown = "age,gender" | "country" | "device_platform";
    const breakdownConfigs: Breakdown[] = ["age,gender", "country", "device_platform"];
    const allDemoRows: Array<Record<string, unknown>> = [];

    for (const bd of breakdownConfigs) {
      const bdParams = new URLSearchParams({
        access_token: ACCESS_TOKEN,
        level: "ad",
        time_increment: "1",
        time_range: JSON.stringify({ since, until }),
        fields: demoFields,
        breakdowns: bd,
        limit: "500",
      });
      let bdUrl: string | null =
        `https://graph.facebook.com/${GRAPH_VERSION}/${accountId}/insights?${bdParams.toString()}`;
      let bdPages = 0;
      while (bdUrl && bdPages < 20) {
        const bdResp = await fetch(bdUrl);
        const bdJson = await bdResp.json();
        if (!bdResp.ok) {
          console.warn(`Meta API breakdown error (${bd})`, bdJson);
          break;
        }
        if (Array.isArray(bdJson.data)) {
          for (const r of bdJson.data) {
            const spend = Number(r.spend ?? 0) || 0;
            const conversions = pickConversion(r.actions);
            const conversion_value = pickValue(r.action_values);
            allDemoRows.push({
              user_id: userId,
              date_start: r.date_start,
              ad_id: r.ad_id,
              ad_name: r.ad_name ?? null,
              campaign_id: r.campaign_id ?? null,
              campaign_name: r.campaign_name ?? null,
              age: r.age ?? null,
              gender: r.gender ?? null,
              country: r.country ?? null,
              device_platform: r.device_platform ?? null,
              spend,
              impressions: Number(r.impressions ?? 0) || 0,
              clicks: Number(r.clicks ?? 0) || 0,
              ctr: Number(r.ctr ?? 0) || 0,
              conversions,
              conversion_value,
              roas: spend > 0 ? conversion_value / spend : 0,
              cost_per_conversion: conversions > 0 ? spend / conversions : 0,
              raw: r,
              synced_at: new Date().toISOString(),
            });
          }
        }
        bdUrl = bdJson.paging?.next ?? null;
        bdPages++;
      }
    }

    let demoRowsCount = 0;
    if (allDemoRows.length > 0) {
      // Borramos los registros existentes en el rango para evitar duplicados
      // (no podemos hacer onConflict porque las columnas demográficas son nullable y
      // un índice con COALESCE no es soportado por upsert de PostgREST).
      await supabase
        .from("meta_ads_demographics")
        .delete()
        .eq("user_id", userId)
        .gte("date_start", since)
        .lte("date_start", until);

      // Insertamos en chunks de 500 para no exceder límites de tamaño
      const chunkSize = 500;
      for (let i = 0; i < allDemoRows.length; i += chunkSize) {
        const chunk = allDemoRows.slice(i, i + chunkSize);
        const { error: demoErr } = await supabase
          .from("meta_ads_demographics")
          .insert(chunk);
        if (demoErr) {
          console.error("Demographics insert error", demoErr);
          break;
        }
        demoRowsCount += chunk.length;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        rows: toUpsert.length,
        demo_rows: demoRowsCount,
        since,
        until,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("Sync error", e);
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
