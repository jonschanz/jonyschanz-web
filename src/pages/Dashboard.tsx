import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, subDays, differenceInCalendarDays } from "date-fns";
import { es } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  LogOut,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Target,
  MousePointerClick,
  Volume2,
  Users,
  Globe,
  Smartphone,
  Filter,
  Clock,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { countryCodeToFlag } from "@/lib/geoLocation";

// ============================================================
// Types
// ============================================================
type Insight = {
  id: string;
  date_start: string;
  ad_id: string;
  ad_name: string | null;
  campaign_name: string | null;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  conversion_value: number;
  roas: number;
  cost_per_conversion: number;
};

type Demographic = {
  date_start: string;
  ad_id: string;
  age: string | null;
  gender: string | null;
  country: string | null;
  device_platform: string | null;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  conversion_value: number;
};

type ButtonClick = {
  button_id: string;
  button_label: string | null;
  location: string | null;
  session_id: string | null;
  country: string | null;
  time_to_click_ms: number | null;
  created_at: string;
};

type ClickAgg = {
  button_id: string;
  button_label: string;
  location: string;
  total: number;
  unique_sessions: number;
  countries: { code: string; count: number }[];
};

type VideoEvent = {
  event_type: string;
  video_id: string | null;
  video_time_seconds: number | null;
  session_id: string | null;
  country: string | null;
  created_at: string;
};

type PageVisit = {
  session_id: string | null;
  country: string | null;
  device: string | null;
  created_at: string;
};

type Preset = "7" | "30" | "90" | "custom";

// ============================================================
// Section selector — definimos qué tarjetas existen, en qué orden
// y cuáles aparecen por defecto.
// ============================================================
type SectionId =
  | "kpis"
  | "trend"
  | "topAds"
  | "adsTable"
  | "funnel"
  | "demoAge"
  | "demoGender"
  | "demoCountryMeta"
  | "demoDevice"
  | "topCountriesOnsite"
  | "topDevicesOnsite"
  | "hourDay"
  | "timeToClick"
  | "buttonClicks"
  | "videoUnmute";

type SectionDef = { id: SectionId; label: string; group: "Anuncios" | "Audiencia" | "On-site" };

const SECTIONS: SectionDef[] = [
  { id: "kpis", label: "KPIs principales", group: "Anuncios" },
  { id: "trend", label: "Tendencia temporal", group: "Anuncios" },
  { id: "topAds", label: "Comparativa entre anuncios (gráfico)", group: "Anuncios" },
  { id: "adsTable", label: "Detalle por anuncio (tabla)", group: "Anuncios" },
  { id: "funnel", label: "Embudo de conversión", group: "On-site" },
  { id: "demoAge", label: "Performance por edad (Meta)", group: "Audiencia" },
  { id: "demoGender", label: "Performance por sexo (Meta)", group: "Audiencia" },
  { id: "demoCountryMeta", label: "Performance por país (Meta)", group: "Audiencia" },
  { id: "demoDevice", label: "Performance por dispositivo (Meta)", group: "Audiencia" },
  { id: "topCountriesOnsite", label: "Top países visitantes (on-site)", group: "On-site" },
  { id: "topDevicesOnsite", label: "Mobile vs desktop (on-site)", group: "On-site" },
  { id: "hourDay", label: "Performance por hora y día", group: "On-site" },
  { id: "timeToClick", label: "Tiempo hasta el primer click", group: "On-site" },
  { id: "buttonClicks", label: "Clicks por botón", group: "On-site" },
  { id: "videoUnmute", label: "Activación de audio del video", group: "On-site" },
];

const DEFAULT_VISIBLE: SectionId[] = SECTIONS.map((s) => s.id);
const SECTION_PREF_KEY = "dashboard_visible_sections_v1";

function loadVisibleSections(): Set<SectionId> {
  if (typeof window === "undefined") return new Set(DEFAULT_VISIBLE);
  try {
    const raw = localStorage.getItem(SECTION_PREF_KEY);
    if (!raw) return new Set(DEFAULT_VISIBLE);
    const arr = JSON.parse(raw) as string[];
    if (!Array.isArray(arr)) return new Set(DEFAULT_VISIBLE);
    return new Set(arr.filter((id) => SECTIONS.some((s) => s.id === id)) as SectionId[]);
  } catch {
    return new Set(DEFAULT_VISIBLE);
  }
}

function saveVisibleSections(set: Set<SectionId>) {
  try {
    localStorage.setItem(SECTION_PREF_KEY, JSON.stringify(Array.from(set)));
  } catch {
    /* noop */
  }
}

// ============================================================
// Formatters
// ============================================================
const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK", maximumFractionDigits: 2 }).format(n || 0);
const fmtNumber = (n: number) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(n || 0);
const fmtPct = (n: number) =>
  `${new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }).format(n || 0)}%`;
const fmtMmSs = (totalSeconds: number) => {
  if (!isFinite(totalSeconds) || totalSeconds < 0) return "—";
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};
const fmtDuration = (ms: number) => {
  if (!isFinite(ms) || ms < 0) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}m ${r}s`;
};

const GENDER_LABELS: Record<string, string> = {
  male: "Hombres",
  female: "Mujeres",
  unknown: "Sin dato",
};

const DEVICE_LABELS: Record<string, string> = {
  mobile_app: "App móvil",
  mobile_web: "Web móvil",
  desktop: "Desktop",
  unknown: "Sin dato",
};

const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

// ============================================================
// Component
// ============================================================
export default function Dashboard() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [rows, setRows] = useState<Insight[]>([]);
  const [demos, setDemos] = useState<Demographic[]>([]);
  const [clicks, setClicks] = useState<ButtonClick[]>([]);
  const [videoEvents, setVideoEvents] = useState<VideoEvent[]>([]);
  const [visits, setVisits] = useState<PageVisit[]>([]);
  const [preset, setPreset] = useState<Preset>("30");
  const [from, setFrom] = useState<Date>(subDays(new Date(), 29));
  const [to, setTo] = useState<Date>(new Date());

  // Personalización de qué tarjetas mostrar (persistida en localStorage)
  const [visible, setVisible] = useState<Set<SectionId>>(() => loadVisibleSections());
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const isVisible = (id: SectionId) => visible.has(id);
  const toggle = (id: SectionId, value: boolean) => {
    setVisible((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      saveVisibleSections(next);
      return next;
    });
  };
  const showAll = () => {
    const next = new Set<SectionId>(DEFAULT_VISIBLE);
    setVisible(next);
    saveVisibleSections(next);
  };
  const hideAll = () => {
    const next = new Set<SectionId>();
    setVisible(next);
    saveVisibleSections(next);
  };

  // Auth guard
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/auth", { replace: true });
      else setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) navigate("/auth", { replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const applyPreset = (p: Preset) => {
    setPreset(p);
    if (p === "custom") return;
    const days = Number(p);
    setTo(new Date());
    setFrom(subDays(new Date(), days - 1));
  };

  const fromStr = useMemo(() => format(from, "yyyy-MM-dd"), [from]);
  const toStr = useMemo(() => format(to, "yyyy-MM-dd"), [to]);

  const loadData = async () => {
    setLoading(true);
    const fromIso = `${fromStr}T00:00:00.000Z`;
    const toIso = `${toStr}T23:59:59.999Z`;
    const [insightsRes, demosRes, clicksRes, videoRes, visitsRes] = await Promise.all([
      supabase
        .from("meta_ads_insights")
        .select(
          "id,date_start,ad_id,ad_name,campaign_name,spend,impressions,clicks,ctr,conversions,conversion_value,roas,cost_per_conversion",
        )
        .gte("date_start", fromStr)
        .lte("date_start", toStr)
        .order("date_start", { ascending: true }),
      supabase
        .from("meta_ads_demographics")
        .select(
          "date_start,ad_id,age,gender,country,device_platform,spend,impressions,clicks,conversions,conversion_value",
        )
        .gte("date_start", fromStr)
        .lte("date_start", toStr)
        .limit(20000),
      supabase
        .from("button_clicks")
        .select("button_id,button_label,location,session_id,country,time_to_click_ms,created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .order("created_at", { ascending: false })
        .limit(5000),
      supabase
        .from("video_events")
        .select("event_type,video_id,video_time_seconds,session_id,country,created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .order("created_at", { ascending: false })
        .limit(5000),
      supabase
        .from("page_visits")
        .select("session_id,country,device,created_at")
        .gte("created_at", fromIso)
        .lte("created_at", toIso)
        .order("created_at", { ascending: false })
        .limit(10000),
    ]);
    setLoading(false);
    if (insightsRes.error) toast.error("Error cargando datos", { description: insightsRes.error.message });
    if (clicksRes.error) toast.error("Error cargando clicks", { description: clicksRes.error.message });
    if (videoRes.error) toast.error("Error cargando eventos de video", { description: videoRes.error.message });
    if (visitsRes.error) toast.error("Error cargando visitas", { description: visitsRes.error.message });
    setRows((insightsRes.data || []) as Insight[]);
    setDemos((demosRes.data || []) as Demographic[]);
    setClicks((clicksRes.data || []) as ButtonClick[]);
    setVideoEvents((videoRes.data || []) as VideoEvent[]);
    setVisits((visitsRes.data || []) as PageVisit[]);
  };

  useEffect(() => {
    if (!checking) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checking, fromStr, toStr]);

  const sync = async () => {
    setSyncing(true);
    const { data, error } = await supabase.functions.invoke("meta-ads-sync", {
      body: { since: fromStr, until: toStr },
    });
    setSyncing(false);
    if (error) {
      toast.error("Error sincronizando con Meta", { description: error.message });
      return;
    }
    if ((data as { error?: string })?.error) {
      toast.error("Meta API", { description: (data as { error: string }).error });
      return;
    }
    const d = data as { rows: number; demo_rows?: number };
    toast.success(`Sincronizado: ${d.rows} filas · ${d.demo_rows ?? 0} demográficas`);
    loadData();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/auth", { replace: true });
  };

  // ============================================================
  // Aggregates
  // ============================================================
  const totals = useMemo(() => {
    const t = rows.reduce(
      (acc, r) => {
        acc.spend += Number(r.spend) || 0;
        acc.impressions += Number(r.impressions) || 0;
        acc.clicks += Number(r.clicks) || 0;
        acc.conversions += Number(r.conversions) || 0;
        acc.conversion_value += Number(r.conversion_value) || 0;
        return acc;
      },
      { spend: 0, impressions: 0, clicks: 0, conversions: 0, conversion_value: 0 },
    );
    const ctr = t.impressions > 0 ? (t.clicks / t.impressions) * 100 : 0;
    const roas = t.spend > 0 ? t.conversion_value / t.spend : 0;
    const cpr = t.conversions > 0 ? t.spend / t.conversions : 0;
    return { ...t, ctr, roas, cpr };
  }, [rows]);

  const trend = useMemo(() => {
    const map = new Map<string, { date: string; spend: number; conversions: number; roas: number; conv_value: number }>();
    rows.forEach((r) => {
      const cur = map.get(r.date_start) ?? { date: r.date_start, spend: 0, conversions: 0, roas: 0, conv_value: 0 };
      cur.spend += Number(r.spend) || 0;
      cur.conversions += Number(r.conversions) || 0;
      cur.conv_value += Number(r.conversion_value) || 0;
      map.set(r.date_start, cur);
    });
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        ...d,
        roas: d.spend > 0 ? d.conv_value / d.spend : 0,
        label: format(new Date(d.date), "dd MMM", { locale: es }),
      }));
  }, [rows]);

  const byAd = useMemo(() => {
    const map = new Map<string, Insight & { _agg: true }>();
    rows.forEach((r) => {
      const cur = map.get(r.ad_id);
      if (!cur) map.set(r.ad_id, { ...r, _agg: true });
      else {
        cur.spend += Number(r.spend) || 0;
        cur.impressions += Number(r.impressions) || 0;
        cur.clicks += Number(r.clicks) || 0;
        cur.conversions += Number(r.conversions) || 0;
        cur.conversion_value += Number(r.conversion_value) || 0;
      }
    });
    return Array.from(map.values())
      .map((r) => ({
        ...r,
        ctr: r.impressions > 0 ? (r.clicks / r.impressions) * 100 : 0,
        roas: r.spend > 0 ? r.conversion_value / r.spend : 0,
        cost_per_conversion: r.conversions > 0 ? r.spend / r.conversions : 0,
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [rows]);

  const top10 = byAd.slice(0, 10);

  // Demographics aggregator helper
  const aggregateBy = (
    key: keyof Pick<Demographic, "age" | "gender" | "country" | "device_platform">,
  ) => {
    const map = new Map<string, { spend: number; impressions: number; clicks: number; conversions: number; conv_value: number }>();
    demos.forEach((d) => {
      const k = (d[key] as string | null) || "unknown";
      const cur = map.get(k) ?? { spend: 0, impressions: 0, clicks: 0, conversions: 0, conv_value: 0 };
      cur.spend += Number(d.spend) || 0;
      cur.impressions += Number(d.impressions) || 0;
      cur.clicks += Number(d.clicks) || 0;
      cur.conversions += Number(d.conversions) || 0;
      cur.conv_value += Number(d.conversion_value) || 0;
      map.set(k, cur);
    });
    return Array.from(map.entries())
      .map(([k, v]) => ({
        key: k,
        ...v,
        ctr: v.impressions > 0 ? (v.clicks / v.impressions) * 100 : 0,
        roas: v.spend > 0 ? v.conv_value / v.spend : 0,
        cpr: v.conversions > 0 ? v.spend / v.conversions : 0,
      }))
      .sort((a, b) => b.spend - a.spend);
  };

  const byAge = useMemo(() => aggregateBy("age"), [demos]);
  const byGender = useMemo(() => aggregateBy("gender"), [demos]);
  const byCountryMeta = useMemo(() => aggregateBy("country"), [demos]);
  const byDeviceMeta = useMemo(() => aggregateBy("device_platform"), [demos]);

  // Click aggregation
  const clickAgg = useMemo<ClickAgg[]>(() => {
    const map = new Map<string, { label: string; location: string; total: number; sessions: Set<string>; countries: Map<string, number> }>();
    clicks.forEach((c) => {
      const cur = map.get(c.button_id) ?? {
        label: c.button_label || c.button_id,
        location: c.location || "—",
        total: 0,
        sessions: new Set<string>(),
        countries: new Map<string, number>(),
      };
      cur.total += 1;
      if (c.session_id) cur.sessions.add(c.session_id);
      if (c.country) cur.countries.set(c.country, (cur.countries.get(c.country) || 0) + 1);
      map.set(c.button_id, cur);
    });
    return Array.from(map.entries())
      .map(([button_id, v]) => ({
        button_id,
        button_label: v.label,
        location: v.location,
        total: v.total,
        unique_sessions: v.sessions.size,
        countries: Array.from(v.countries.entries())
          .map(([code, count]) => ({ code, count }))
          .sort((a, b) => b.count - a.count),
      }))
      .sort((a, b) => b.total - a.total);
  }, [clicks]);

  const totalClicks = clickAgg.reduce((s, c) => s + c.total, 0);

  // Video stats
  const videoStats = useMemo(() => {
    const unmutes = videoEvents.filter((e) => e.event_type === "audio_unmute");
    const sessions = new Set<string>();
    unmutes.forEach((e) => {
      if (e.session_id) sessions.add(e.session_id);
    });
    const buckets = [
      { label: "0-10s", min: 0, max: 10, count: 0 },
      { label: "10-30s", min: 10, max: 30, count: 0 },
      { label: "30-60s", min: 30, max: 60, count: 0 },
      { label: "1-2min", min: 60, max: 120, count: 0 },
      { label: "2-5min", min: 120, max: 300, count: 0 },
      { label: "5min+", min: 300, max: Infinity, count: 0 },
    ];
    let withTime = 0;
    let totalSeconds = 0;
    unmutes.forEach((e) => {
      const t = Number(e.video_time_seconds);
      if (!isFinite(t)) return;
      withTime += 1;
      totalSeconds += t;
      const b = buckets.find((b) => t >= b.min && t < b.max);
      if (b) b.count += 1;
    });
    return {
      totalUnmutes: unmutes.length,
      uniqueSessions: sessions.size,
      avgSeconds: withTime > 0 ? totalSeconds / withTime : 0,
      buckets,
      recent: unmutes.slice(0, 20),
    };
  }, [videoEvents]);

  // ============================================================
  // FUNNEL
  // ============================================================
  const funnel = useMemo(() => {
    const visitorSessions = new Set(visits.map((v) => v.session_id).filter(Boolean) as string[]);
    const unmuteSessions = new Set(
      videoEvents.filter((e) => e.event_type === "audio_unmute").map((e) => e.session_id).filter(Boolean) as string[],
    );
    const clickSessions = new Set(
      clicks.map((c) => c.session_id).filter(Boolean) as string[],
    );
    const purchaseConvs = totals.conversions;

    const visitors = visitorSessions.size;
    const unmutes = unmuteSessions.size;
    const clickers = clickSessions.size;

    return [
      { stage: "Visitas", value: visitors, pct: 100 },
      { stage: "Desmuteo VSL", value: unmutes, pct: visitors > 0 ? (unmutes / visitors) * 100 : 0 },
      { stage: "Click CTA", value: clickers, pct: visitors > 0 ? (clickers / visitors) * 100 : 0 },
      { stage: "Conversiones", value: Math.round(purchaseConvs), pct: visitors > 0 ? (purchaseConvs / visitors) * 100 : 0 },
    ];
  }, [visits, videoEvents, clicks, totals.conversions]);

  // ============================================================
  // TOP COUNTRIES / DEVICES (on-site)
  // ============================================================
  const topCountriesOnsite = useMemo(() => {
    const map = new Map<string, { visits: number; clicks: number; sessions: Set<string> }>();
    visits.forEach((v) => {
      const k = v.country || "—";
      const cur = map.get(k) ?? { visits: 0, clicks: 0, sessions: new Set<string>() };
      cur.visits += 1;
      if (v.session_id) cur.sessions.add(v.session_id);
      map.set(k, cur);
    });
    clicks.forEach((c) => {
      const k = c.country || "—";
      const cur = map.get(k) ?? { visits: 0, clicks: 0, sessions: new Set<string>() };
      cur.clicks += 1;
      map.set(k, cur);
    });
    return Array.from(map.entries())
      .map(([country, v]) => ({
        country,
        visits: v.visits,
        clicks: v.clicks,
        sessions: v.sessions.size,
        ctr: v.visits > 0 ? (v.clicks / v.visits) * 100 : 0,
      }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 12);
  }, [visits, clicks]);

  const topDevicesOnsite = useMemo(() => {
    const map = new Map<string, { visits: number; sessions: Set<string> }>();
    visits.forEach((v) => {
      const k = v.device || "unknown";
      const cur = map.get(k) ?? { visits: 0, sessions: new Set<string>() };
      cur.visits += 1;
      if (v.session_id) cur.sessions.add(v.session_id);
      map.set(k, cur);
    });
    return Array.from(map.entries())
      .map(([device, v]) => ({
        device,
        visits: v.visits,
        sessions: v.sessions.size,
      }))
      .sort((a, b) => b.visits - a.visits);
  }, [visits]);

  // ============================================================
  // HOUR / DAY HEATMAP DATA
  // ============================================================
  const hourDayData = useMemo(() => {
    // visits + clicks combinados, hora local del navegador
    const hourCounts = new Array(24).fill(0).map(() => ({ visits: 0, clicks: 0 }));
    const dayCounts = new Array(7).fill(0).map(() => ({ visits: 0, clicks: 0 }));
    visits.forEach((v) => {
      const d = new Date(v.created_at);
      hourCounts[d.getHours()].visits += 1;
      dayCounts[d.getDay()].visits += 1;
    });
    clicks.forEach((c) => {
      const d = new Date(c.created_at);
      hourCounts[d.getHours()].clicks += 1;
      dayCounts[d.getDay()].clicks += 1;
    });
    return {
      byHour: hourCounts.map((h, i) => ({ hour: `${i}h`, ...h })),
      byDay: dayCounts.map((d, i) => ({ day: DAY_NAMES[i], ...d })),
    };
  }, [visits, clicks]);

  // ============================================================
  // TIME TO CLICK
  // ============================================================
  const timeToClickStats = useMemo(() => {
    const values = clicks
      .map((c) => Number(c.time_to_click_ms))
      .filter((n) => isFinite(n) && n >= 0 && n <= 86400000);
    if (values.length === 0) {
      return { avg: 0, median: 0, count: 0, buckets: [] as { label: string; count: number }[] };
    }
    const sorted = [...values].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const avg = values.reduce((s, n) => s + n, 0) / values.length;
    const buckets = [
      { label: "<5s", min: 0, max: 5000, count: 0 },
      { label: "5-15s", min: 5000, max: 15000, count: 0 },
      { label: "15-30s", min: 15000, max: 30000, count: 0 },
      { label: "30-60s", min: 30000, max: 60000, count: 0 },
      { label: "1-3min", min: 60000, max: 180000, count: 0 },
      { label: "3-10min", min: 180000, max: 600000, count: 0 },
      { label: "10min+", min: 600000, max: Infinity, count: 0 },
    ];
    values.forEach((v) => {
      const b = buckets.find((b) => v >= b.min && v < b.max);
      if (b) b.count += 1;
    });
    return {
      avg,
      median,
      count: values.length,
      buckets: buckets.map((b) => ({ label: b.label, count: b.count })),
    };
  }, [clicks]);

  if (checking) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Verificando sesión…</div>
      </main>
    );
  }

  // Helper: render only if visible
  const Section = ({ id, children }: { id: SectionId; children: React.ReactNode }) =>
    isVisible(id) ? <>{children}</> : null;

  const days = differenceInCalendarDays(to, from) + 1;

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Meta Ads · Dashboard</h1>
            <p className="text-xs text-muted-foreground">
              ROAS, conversiones, audiencia, embudo on-site · {days} días
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Popover open={customizeOpen} onOpenChange={setCustomizeOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4" />
                  Personalizar ({visible.size}/{SECTIONS.length})
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between border-b border-border px-3 py-2">
                  <span className="text-sm font-semibold">Tarjetas visibles</span>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={showAll}>
                      Todas
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={hideAll}>
                      Ninguna
                    </Button>
                  </div>
                </div>
                <div className="max-h-[60vh] overflow-y-auto p-3 space-y-3">
                  {(["Anuncios", "Audiencia", "On-site"] as const).map((group) => (
                    <div key={group} className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {group}
                      </div>
                      {SECTIONS.filter((s) => s.group === group).map((s) => (
                        <label
                          key={s.id}
                          className="flex items-center gap-2 cursor-pointer rounded px-2 py-1.5 hover:bg-muted/50"
                        >
                          <Checkbox
                            checked={isVisible(s.id)}
                            onCheckedChange={(v) => toggle(s.id, !!v)}
                          />
                          <span className="text-sm">{s.label}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
                <div className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
                  Tu selección queda guardada en este navegador.
                </div>
              </PopoverContent>
            </Popover>
            <Button onClick={sync} disabled={syncing} size="sm">
              <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
              {syncing ? "Sincronizando…" : "Sincronizar Meta"}
            </Button>
            <Button onClick={logout} variant="outline" size="sm">
              <LogOut className="h-4 w-4" /> Salir
            </Button>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-6 space-y-6">
        {/* Filtros de fecha */}
        <Card>
          <CardContent className="flex flex-wrap items-center gap-2 p-4">
            {(["7", "30", "90"] as Preset[]).map((p) => (
              <Button
                key={p}
                size="sm"
                variant={preset === p ? "default" : "outline"}
                onClick={() => applyPreset(p)}
              >
                Últimos {p} días
              </Button>
            ))}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant={preset === "custom" ? "default" : "outline"}
                  onClick={() => setPreset("custom")}
                >
                  <CalendarIcon className="h-4 w-4" />
                  {format(from, "dd MMM", { locale: es })} – {format(to, "dd MMM", { locale: es })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  numberOfMonths={2}
                  selected={{ from, to }}
                  onSelect={(range) => {
                    if (range?.from) setFrom(range.from);
                    if (range?.to) setTo(range.to);
                    setPreset("custom");
                  }}
                />
              </PopoverContent>
            </Popover>
            {loading && <span className="text-xs text-muted-foreground ml-auto">Cargando…</span>}
          </CardContent>
        </Card>

        {visible.size === 0 && (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No hay tarjetas seleccionadas. Tocá <strong>Personalizar</strong> arriba para elegir cuáles ver.
            </CardContent>
          </Card>
        )}

        {/* KPIs */}
        <Section id="kpis">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <KpiCard label="ROAS" value={`${totals.roas.toFixed(2)}x`} icon={<TrendingUp className="h-4 w-4" />} accent />
            <KpiCard label="Conversiones" value={fmtNumber(totals.conversions)} icon={<Target className="h-4 w-4" />} />
            <KpiCard label="Costo / resultado" value={fmtCurrency(totals.cpr)} icon={<DollarSign className="h-4 w-4" />} />
            <KpiCard label="CTR" value={fmtPct(totals.ctr)} icon={<MousePointerClick className="h-4 w-4" />} />
          </div>
        </Section>

        {/* Embudo */}
        <Section id="funnel">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-accent" />
                Embudo de conversión
              </CardTitle>
              <CardDescription>
                Visitas → Desmuteo VSL → Click CTA → Conversiones (sesiones únicas)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {funnel[0].value === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-3">
                  {funnel.map((step, i) => {
                    const prev = i > 0 ? funnel[i - 1].value : null;
                    const dropoff = prev !== null && prev > 0 ? ((prev - step.value) / prev) * 100 : 0;
                    return (
                      <div key={step.stage} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{step.stage}</span>
                          <span className="tabular-nums">
                            <strong>{fmtNumber(step.value)}</strong>
                            <span className="text-muted-foreground ml-2">{step.pct.toFixed(1)}%</span>
                            {prev !== null && step.value < prev && (
                              <span className="text-rose-400 ml-2 text-xs">−{dropoff.toFixed(0)}%</span>
                            )}
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all"
                            style={{ width: `${Math.min(100, step.pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Tendencia */}
        <Section id="trend">
          <Card>
            <CardHeader>
              <CardTitle>Tendencia temporal</CardTitle>
              <CardDescription>Gasto y ROAS día a día</CardDescription>
            </CardHeader>
            <CardContent>
              {trend.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="grad-spend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="grad-roas" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis yAxisId="l" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis yAxisId="r" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                        }}
                        formatter={(value: number, name: string) => {
                          if (name === "Gasto") return fmtCurrency(value);
                          if (name === "ROAS") return `${value.toFixed(2)}x`;
                          return value;
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Area yAxisId="l" type="monotone" dataKey="spend" name="Gasto" stroke="hsl(var(--primary))" fill="url(#grad-spend)" strokeWidth={2} />
                      <Area yAxisId="r" type="monotone" dataKey="roas" name="ROAS" stroke="hsl(var(--accent))" fill="url(#grad-roas)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Demografía: Edad */}
        <Section id="demoAge">
          <DemographicsCard
            title="Performance por edad"
            description="Datos de Meta Ads desglosados por rango de edad"
            icon={<Users className="h-4 w-4 text-accent" />}
            data={byAge}
            keyLabel="Edad"
            sortByAge
          />
        </Section>

        {/* Demografía: Sexo */}
        <Section id="demoGender">
          <DemographicsCard
            title="Performance por sexo"
            description="Datos de Meta Ads desglosados por género"
            icon={<Users className="h-4 w-4 text-accent" />}
            data={byGender}
            keyLabel="Sexo"
            labelMap={GENDER_LABELS}
          />
        </Section>

        {/* Demografía: País Meta */}
        <Section id="demoCountryMeta">
          <DemographicsCard
            title="Performance por país (Meta)"
            description="Países a los que les llega tu pauta"
            icon={<Globe className="h-4 w-4 text-accent" />}
            data={byCountryMeta}
            keyLabel="País"
            withFlag
            limit={15}
          />
        </Section>

        {/* Demografía: Dispositivo Meta */}
        <Section id="demoDevice">
          <DemographicsCard
            title="Performance por dispositivo (Meta)"
            description="Mobile vs Desktop según Meta Ads"
            icon={<Smartphone className="h-4 w-4 text-accent" />}
            data={byDeviceMeta}
            keyLabel="Dispositivo"
            labelMap={DEVICE_LABELS}
          />
        </Section>

        {/* Top países on-site */}
        <Section id="topCountriesOnsite">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-accent" />
                Top países visitantes (on-site)
              </CardTitle>
              <CardDescription>
                Detectado por IP de cada visitante. {fmtNumber(visits.length)} visitas registradas.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {topCountriesOnsite.length === 0 ? (
                <div className="p-6"><EmptyState /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>País</TableHead>
                      <TableHead className="text-right">Visitas</TableHead>
                      <TableHead className="text-right">Sesiones únicas</TableHead>
                      <TableHead className="text-right">Clicks CTA</TableHead>
                      <TableHead className="text-right">CTR on-site</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topCountriesOnsite.map((c) => (
                      <TableRow key={c.country}>
                        <TableCell className="font-medium">
                          <span className="inline-flex items-center gap-2">
                            <span className="text-base leading-none">{countryCodeToFlag(c.country)}</span>
                            <span>{c.country}</span>
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNumber(c.visits)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNumber(c.sessions)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNumber(c.clicks)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtPct(c.ctr)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Mobile vs Desktop on-site */}
        <Section id="topDevicesOnsite">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-accent" />
                Mobile vs Desktop (on-site)
              </CardTitle>
              <CardDescription>Detectado en cada visita real a la página</CardDescription>
            </CardHeader>
            <CardContent>
              {topDevicesOnsite.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {topDevicesOnsite.map((d) => {
                    const total = topDevicesOnsite.reduce((s, x) => s + x.visits, 0);
                    const pct = total > 0 ? (d.visits / total) * 100 : 0;
                    return (
                      <div key={d.device} className="rounded-lg border border-border bg-card p-4">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground capitalize">{d.device}</div>
                        <div className="mt-1 text-2xl font-semibold tabular-nums">{fmtNumber(d.visits)}</div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {fmtNumber(d.sessions)} sesiones · {pct.toFixed(1)}% del tráfico
                        </div>
                        <div className="mt-3 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Hora / Día */}
        <Section id="hourDay">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                Performance por hora y día
              </CardTitle>
              <CardDescription>
                Cuándo entra y hace click la gente · hora del navegador del visitante
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {visits.length === 0 ? (
                <EmptyState />
              ) : (
                <>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                      Por hora del día
                    </div>
                    <div className="h-[220px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={hourDayData.byHour} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                          <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                          <Tooltip
                            contentStyle={{
                              background: "hsl(var(--popover))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: 8,
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="visits" name="Visitas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="clicks" name="Clicks" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                      Por día de la semana
                    </div>
                    <div className="h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={hourDayData.byDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                          <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                          <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                          <Tooltip
                            contentStyle={{
                              background: "hsl(var(--popover))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: 8,
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="visits" name="Visitas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="clicks" name="Clicks" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Tiempo hasta el click */}
        <Section id="timeToClick">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" />
                Tiempo hasta el click
              </CardTitle>
              <CardDescription>
                Cuánto tarda la gente desde que entra hasta que toca un botón de comprar
              </CardDescription>
            </CardHeader>
            <CardContent>
              {timeToClickStats.count === 0 ? (
                <EmptyState />
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <KpiCard label="Promedio" value={fmtDuration(timeToClickStats.avg)} icon={<Clock className="h-4 w-4" />} accent />
                    <KpiCard label="Mediana" value={fmtDuration(timeToClickStats.median)} icon={<Clock className="h-4 w-4" />} />
                    <KpiCard label="Clicks medidos" value={fmtNumber(timeToClickStats.count)} icon={<MousePointerClick className="h-4 w-4" />} />
                  </div>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={timeToClickStats.buckets} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: 8,
                          }}
                        />
                        <Bar dataKey="count" name="Clicks" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Top anuncios bar chart */}
        <Section id="topAds">
          <Card>
            <CardHeader>
              <CardTitle>Comparativa entre anuncios</CardTitle>
              <CardDescription>Top 10 por gasto · ROAS y costo por resultado</CardDescription>
            </CardHeader>
            <CardContent>
              {top10.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={top10.map((r) => ({
                        name: (r.ad_name || r.ad_id).slice(0, 18),
                        ROAS: Number(r.roas.toFixed(2)),
                        "Costo/resultado": Number(r.cost_per_conversion.toFixed(2)),
                      }))}
                      margin={{ top: 10, right: 10, left: 0, bottom: 40 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-25} textAnchor="end" />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="ROAS" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Costo/resultado" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Tabla anuncios */}
        <Section id="adsTable">
          <Card>
            <CardHeader>
              <CardTitle>Detalle por anuncio</CardTitle>
              <CardDescription>{byAd.length} anuncios en el rango seleccionado</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {byAd.length === 0 ? (
                <div className="p-6"><EmptyState /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Anuncio</TableHead>
                      <TableHead className="text-right">Gasto</TableHead>
                      <TableHead className="text-right">Conv.</TableHead>
                      <TableHead className="text-right">ROAS</TableHead>
                      <TableHead className="text-right">Costo/res.</TableHead>
                      <TableHead className="text-right">CTR</TableHead>
                      <TableHead className="text-right">Impr.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {byAd.map((r) => (
                      <TableRow key={r.ad_id}>
                        <TableCell>
                          <div className="font-medium">{r.ad_name || r.ad_id}</div>
                          {r.campaign_name && (
                            <div className="text-xs text-muted-foreground">{r.campaign_name}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(r.spend)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNumber(r.conversions)}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          <span className={cn(r.roas >= 1 ? "text-emerald-400" : "text-rose-400")}>
                            {r.roas.toFixed(2)}x
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(r.cost_per_conversion)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtPct(r.ctr)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtNumber(r.impressions)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Clicks por botón */}
        <Section id="buttonClicks">
          <Card>
            <CardHeader>
              <CardTitle>Clicks por botón</CardTitle>
              <CardDescription>
                {fmtNumber(totalClicks)} clicks totales · {clickAgg.length} botones distintos · rango seleccionado
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {clickAgg.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  Aún no hay clicks registrados en este rango.
                </div>
              ) : (
                <>
                  <div className="h-[260px] w-full p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={clickAgg.slice(0, 10).map((c) => ({
                          name: c.button_label.slice(0, 22),
                          Clicks: c.total,
                          "Sesiones únicas": c.unique_sessions,
                        }))}
                        margin={{ top: 10, right: 10, left: 0, bottom: 50 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} angle={-25} textAnchor="end" />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: 8,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="Clicks" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Sesiones únicas" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Botón</TableHead>
                        <TableHead>Sección</TableHead>
                        <TableHead>Países</TableHead>
                        <TableHead className="text-right">Clicks</TableHead>
                        <TableHead className="text-right">Sesiones únicas</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {clickAgg.map((c) => (
                        <TableRow key={c.button_id}>
                          <TableCell>
                            <div className="font-medium">{c.button_label}</div>
                            <div className="text-xs text-muted-foreground">{c.button_id}</div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{c.location}</TableCell>
                          <TableCell className="text-xs">
                            {c.countries.length === 0 ? (
                              <span className="text-muted-foreground">—</span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {c.countries.slice(0, 5).map((co) => (
                                  <span
                                    key={co.code}
                                    className="inline-flex items-center gap-1 rounded bg-muted/50 px-1.5 py-0.5 font-mono"
                                    title={`${co.code}: ${co.count} clicks`}
                                  >
                                    <span>{countryCodeToFlag(co.code)}</span>
                                    <span>{co.code}</span>
                                    <span className="text-muted-foreground">×{co.count}</span>
                                  </span>
                                ))}
                                {c.countries.length > 5 && (
                                  <span className="text-muted-foreground">+{c.countries.length - 5}</span>
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold">{fmtNumber(c.total)}</TableCell>
                          <TableCell className="text-right tabular-nums">{fmtNumber(c.unique_sessions)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </>
              )}
            </CardContent>
          </Card>
        </Section>

        {/* Activación de audio del video */}
        <Section id="videoUnmute">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-accent" />
                Activación de audio del video
              </CardTitle>
              <CardDescription>
                Cuántas personas presionan para escuchar el VSL · y en qué segundo del video lo hacen
              </CardDescription>
            </CardHeader>
            <CardContent>
              {videoStats.totalUnmutes === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  Aún no hay activaciones de audio registradas en este rango.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    <KpiCard label="Activaciones" value={fmtNumber(videoStats.totalUnmutes)} icon={<Volume2 className="h-4 w-4" />} accent />
                    <KpiCard label="Personas únicas" value={fmtNumber(videoStats.uniqueSessions)} icon={<MousePointerClick className="h-4 w-4" />} />
                    <KpiCard label="Segundo promedio" value={fmtMmSs(videoStats.avgSeconds)} icon={<TrendingUp className="h-4 w-4" />} />
                  </div>

                  <div className="h-[240px] w-full mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={videoStats.buckets.map((b) => ({ name: b.label, Activaciones: b.count }))} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: 8,
                          }}
                        />
                        <Bar dataKey="Activaciones" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="text-xs font-semibold tracking-wide uppercase text-muted-foreground mb-2 mt-2">
                    Últimas 20 activaciones
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha y hora</TableHead>
                        <TableHead>País</TableHead>
                        <TableHead>Sesión</TableHead>
                        <TableHead className="text-right">Segundo del video</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {videoStats.recent.map((e, i) => (
                        <TableRow key={`${e.session_id}-${e.created_at}-${i}`}>
                          <TableCell className="text-xs">
                            {format(new Date(e.created_at), "dd MMM yyyy · HH:mm", { locale: es })}
                          </TableCell>
                          <TableCell className="text-xs">
                            {e.country ? (
                              <span className="inline-flex items-center gap-1 font-mono">
                                <span className="text-base leading-none">{countryCodeToFlag(e.country)}</span>
                                <span>{e.country}</span>
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {e.session_id ? e.session_id.slice(0, 14) + "…" : "—"}
                          </TableCell>
                          <TableCell className="text-right tabular-nums font-semibold">
                            {fmtMmSs(Number(e.video_time_seconds) || 0)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </>
              )}
            </CardContent>
          </Card>
        </Section>
      </section>
    </main>
  );
}

// ============================================================
// Sub-components
// ============================================================
function KpiCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <Card className={cn(accent && "border-primary/40 bg-gradient-to-br from-primary/10 to-transparent")}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wide text-muted-foreground">{label}</span>
          <span className={cn("text-muted-foreground", accent && "text-primary")}>{icon}</span>
        </div>
        <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-10 text-sm text-muted-foreground">
      No hay datos en este rango. Tocá <strong>Sincronizar Meta</strong> para traer las métricas.
    </div>
  );
}

type DemoRow = {
  key: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  conv_value: number;
  ctr: number;
  roas: number;
  cpr: number;
};

function DemographicsCard({
  title,
  description,
  icon,
  data,
  keyLabel,
  labelMap,
  withFlag,
  sortByAge,
  limit,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  data: DemoRow[];
  keyLabel: string;
  labelMap?: Record<string, string>;
  withFlag?: boolean;
  sortByAge?: boolean;
  limit?: number;
}) {
  const rows = useMemo(() => {
    let arr = [...data];
    if (sortByAge) {
      arr = arr.sort((a, b) => {
        const aa = parseInt(a.key.split("-")[0]) || 999;
        const bb = parseInt(b.key.split("-")[0]) || 999;
        return aa - bb;
      });
    }
    if (limit) arr = arr.slice(0, limit);
    return arr;
  }, [data, sortByAge, limit]);

  const totalSpend = rows.reduce((s, r) => s + r.spend, 0);

  // Ranking helper: cuál es el segmento más eficiente (mayor ROAS con al menos 5% del gasto)
  const winner = useMemo(() => {
    const eligible = rows.filter((r) => totalSpend > 0 && r.spend / totalSpend >= 0.05 && r.conversions > 0);
    if (eligible.length === 0) return null;
    return eligible.reduce((best, cur) => (cur.roas > best.roas ? cur : best));
  }, [rows, totalSpend]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">{icon}{title}</CardTitle>
        <CardDescription>
          {description}
          {winner && (
            <span className="ml-2 text-emerald-400">
              · Mejor: <strong>{labelMap?.[winner.key] ?? winner.key}</strong> ({winner.roas.toFixed(2)}x ROAS)
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            Aún no hay datos demográficos. Tocá <strong>Sincronizar Meta</strong> para traerlos.
          </div>
        ) : (
          <>
            <div className="h-[220px] w-full p-4 pb-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rows.slice(0, 10).map((r) => ({
                    name: (labelMap?.[r.key] ?? r.key).slice(0, 14),
                    Gasto: Number(r.spend.toFixed(2)),
                    ROAS: Number(r.roas.toFixed(2)),
                  }))}
                  margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis yAxisId="l" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis yAxisId="r" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar yAxisId="l" dataKey="Gasto" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  <Bar yAxisId="r" dataKey="ROAS" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{keyLabel}</TableHead>
                  <TableHead className="text-right">Gasto</TableHead>
                  <TableHead className="text-right">Impr.</TableHead>
                  <TableHead className="text-right">CTR</TableHead>
                  <TableHead className="text-right">Conv.</TableHead>
                  <TableHead className="text-right">ROAS</TableHead>
                  <TableHead className="text-right">Costo/res.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.key}>
                    <TableCell className="font-medium">
                      {withFlag ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="text-base leading-none">{countryCodeToFlag(r.key)}</span>
                          <span>{r.key}</span>
                        </span>
                      ) : (
                        labelMap?.[r.key] ?? r.key
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(r.spend)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtNumber(r.impressions)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtPct(r.ctr)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmtNumber(r.conversions)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className={cn(r.roas >= 1 ? "text-emerald-400" : "text-rose-400")}>
                        {r.roas.toFixed(2)}x
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{fmtCurrency(r.cpr)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </CardContent>
    </Card>
  );
}
