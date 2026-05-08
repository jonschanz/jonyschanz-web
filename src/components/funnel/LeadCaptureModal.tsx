import { useEffect, useState } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, ShieldCheck, Sparkles, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackInitiateCheckout } from "@/lib/metaTracking";
import { trackButtonClick } from "@/lib/buttonTracking";
import { toast } from "sonner";

const HOTMART_URL = "https://pay.hotmart.com/U101830668C?checkoutMode=10";
const STORAGE_KEY = "ie_lead_v1";

const schema = z.object({
  name: z.string().trim().min(2, "Tu nombre es muy corto").max(100, "Nombre demasiado largo"),
  email: z.string().trim().toLowerCase().email("Email inválido").max(254, "Email demasiado largo"),
});

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

function buildHotmartUrl(name: string, email: string) {
  const url = new URL(HOTMART_URL);
  url.searchParams.set("email", email);
  url.searchParams.set("name", name);
  return url.toString();
}

interface LeadCaptureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onManualDismiss?: () => void;
  source?: string;
}

const LeadCaptureModal = ({
  open,
  onOpenChange,
  onManualDismiss,
  source = "cta",
}: LeadCaptureModalProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.name) setName(saved.name);
        if (saved?.email) setEmail(saved.email);
      }
    } catch {
      // ignore
    }
  }, [open]);

  const goToHotmart = (n: string, e: string) => {
    const url = buildHotmartUrl(n, e);
    trackInitiateCheckout({ currency: "USD" });

    // Intentar abrir el widget popup oficial de Hotmart
    const w = window as unknown as {
      checkoutElegantePopup?: { open: (url: string) => void };
      hotmart?: { checkout?: { open?: (url: string) => void } };
    };

    try {
      if (w.checkoutElegantePopup?.open) {
        w.checkoutElegantePopup.open(url);
        return;
      }
      if (w.hotmart?.checkout?.open) {
        w.hotmart.checkout.open(url);
        return;
      }

      // Fallback: crear un anchor con la clase hotmart-fb y disparar click
      // (es así como el widget oficial intercepta el checkout)
      const a = document.createElement("a");
      a.className = "hotmart-fb hotmart__button-checkout";
      a.href = url;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 100);
    } catch (err) {
      console.warn("Hotmart widget failed, opening in new tab", err);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const parsed = schema.safeParse({ name, email });
    if (!parsed.success) {
      const fieldErrors: { name?: string; email?: string } = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as "name" | "email";
        if (k && !fieldErrors[k]) fieldErrors[k] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    trackButtonClick({
      buttonId: "modal_submit_to_hotmart",
      buttonLabel: "Continuar al pago seguro",
      location: `modal_${source}`,
    });

    const { name: cleanName, email: cleanEmail } = parsed.data;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ name: cleanName, email: cleanEmail, ts: Date.now() }),
      );
    } catch {
      // ignore
    }

    try {
      void supabase.functions.invoke("capture-lead", {
        body: {
          name: cleanName,
          email: cleanEmail,
          source,
          fbp: getCookie("_fbp"),
          fbc: getCookie("_fbc"),
          event_source_url: typeof window !== "undefined" ? window.location.href : undefined,
          user_agent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
        },
      });
    } catch (e) {
      console.warn("capture-lead invoke failed", e);
    }

    toast.success("¡Listo! Te llevamos al pago seguro…");
    goToHotmart(cleanName, cleanEmail);
    setSubmitting(false);
    onOpenChange(false);
  };

  const handleManualDismiss = () => {
    onManualDismiss?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onPointerDownOutside={handleManualDismiss}
        onEscapeKeyDown={handleManualDismiss}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          requestAnimationFrame(() => {
            document.getElementById("lead-name")?.focus();
          });
        }}
        className="sm:max-w-[460px] p-0 overflow-hidden border-border/60"
      >
        <DialogClose
          aria-label="Cerrar"
          onClick={handleManualDismiss}
          className="absolute right-3 top-3 z-20 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          <X className="h-3.5 w-3.5" />
          <span className="sr-only">Cerrar</span>
        </DialogClose>

        <div className="relative bg-hero px-6 pt-7 pb-5 border-b border-border/40">
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative">
            <DialogHeader className="space-y-2.5 text-left">
              <DialogTitle className="font-serif text-[26px] leading-[1.15]">
                Un último paso y <span className="italic text-gradient-crimson pb-[5px]">entrás al curso</span>
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-primary-foreground/90">
                Dejame tu nombre y email así te mando el acceso apenas completes el pago.
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 space-y-4 py-5">
          <div className="space-y-1.5">
            <Label htmlFor="lead-name" className="text-sm font-medium text-foreground/80">
              ¿Cómo te llamás?
            </Label>
            <Input
              id="lead-name"
              type="text"
              autoComplete="given-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              maxLength={100}
              required
              className="h-11"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-email" className="text-sm font-medium text-foreground/80">
              ¿A qué email te mando el acceso?
            </Label>
            <Input
              id="lead-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              maxLength={254}
              required
              className="h-11"
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-gold text-accent-foreground font-semibold text-base h-12 hover:opacity-95 transition-bounce shadow-gold group mt-1"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Un segundo…
              </>
            ) : (
              <>
                Continuar al pago seguro
                <ArrowRight className="ml-1 group-hover:translate-x-1 transition-smooth" />
              </>
            )}
          </Button>

          <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground pt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" />
            Pago seguro vía Hotmart · Garantía 15 días
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LeadCaptureModal;
