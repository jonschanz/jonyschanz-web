import { useEffect, useRef, useState } from "react";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Brain, Clock, Gift, ArrowRight, Flame, Users, X } from "lucide-react";
import { useLeadModal } from "@/components/funnel/LeadModalContext";

const STORAGE_KEY = "exit_intent_shown";

const ExitIntentPopup = () => {
  const { open: openLeadModal } = useLeadModal();
  const [open, setOpen] = useState(false);
  const triggeredRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const maxScrollYRef = useRef(0);
  const upwardTravelRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const alreadyShownThisSession = () => {
      try {
        return !!window.sessionStorage.getItem(STORAGE_KEY);
      } catch {
        return false;
      }
    };

    // Triggers automáticos: solo una vez por sesión
    const trigger = (reason: string) => {
      if (triggeredRef.current) return;
      if (alreadyShownThisSession()) return;
      triggeredRef.current = true;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // ignore
      }
      console.log("[ExitIntent] triggered:", reason);
      setOpen(true);
    };

    // Trigger manual (cierre del lead modal): siempre, sin límite por sesión
    const triggerAlways = (reason: string) => {
      console.log("[ExitIntent] triggered (always):", reason);
      triggeredRef.current = false;
      setOpen(true);
    };

    const isMobile = window.matchMedia("(max-width: 767px)").matches;

    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) trigger("mouseleave-top");
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      maxScrollYRef.current = Math.max(maxScrollYRef.current, currentY);

      const delta = lastScrollYRef.current - currentY;

      if (delta > 0) {
        upwardTravelRef.current += delta;
      } else {
        upwardTravelRef.current = 0;
      }

      if (
        maxScrollYRef.current > window.innerHeight * 0.45 &&
        (delta > 28 || upwardTravelRef.current > 120)
      ) {
        trigger("scroll-up-intent");
      }

      lastScrollYRef.current = currentY;
    };

    const onPopState = () => {
      try {
        window.history.pushState({ exitGuard: true }, "");
      } catch {
        // ignore
      }
      trigger("popstate-back");
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        try {
          window.sessionStorage.setItem("exit_intent_was_hidden", "1");
        } catch {
          // ignore
        }
      } else if (document.visibilityState === "visible") {
        try {
          if (window.sessionStorage.getItem("exit_intent_was_hidden") === "1") {
            window.sessionStorage.removeItem("exit_intent_was_hidden");
            trigger("visibility-return");
          }
        } catch {
          // ignore
        }
      }
    };

    const onLeadModalDismissed = (event: Event) => {
      const customEvent = event as CustomEvent<{ reason?: string }>;
      triggerAlways(customEvent.detail?.reason ?? "lead-modal-dismissed");
    };

    let dwellTimer: number | undefined;

    window.addEventListener("show-exit-intent", onLeadModalDismissed);

    if (isMobile) {
      try {
        window.history.pushState({ exitGuard: true }, "");
      } catch {
        // ignore
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("popstate", onPopState);
      document.addEventListener("visibilitychange", onVisibility);
      dwellTimer = window.setTimeout(() => trigger("dwell-45s"), 45000);
    } else {
      document.addEventListener("mouseleave", onMouseLeave);
      dwellTimer = window.setTimeout(() => trigger("dwell-60s"), 60000);
    }

    return () => {
      window.removeEventListener("show-exit-intent", onLeadModalDismissed);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("mouseleave", onMouseLeave);
      if (dwellTimer) window.clearTimeout(dwellTimer);
    };
  }, []);

  const handleCta = () => {
    setOpen(false);
    openLeadModal("exit_intent");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md overflow-hidden border-accent/30 bg-gradient-to-b from-card to-background p-0"
      >
        <DialogClose
          aria-label="Cerrar"
          className="absolute right-3 top-3 z-20 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          <X className="h-3.5 w-3.5" />
          <span className="sr-only">Cerrar</span>
        </DialogClose>

        <div className="relative bg-gradient-to-b from-accent/10 to-transparent px-6 pb-6 pt-8 text-center">
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 rounded-full bg-accent/20 blur-[80px]" />
          <div className="relative mb-4 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent">
            <Gift className="h-3.5 w-3.5" />
            Espera · Regalo exclusivo
          </div>

          <h2 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">
            No te vayas sin tu<br />
            <span className="text-gradient-crimson italic">&nbsp;sesión 1:1</span> con Jony
          </h2>
        </div>

        <div className="space-y-4 px-6 pb-6">
          <div className="relative overflow-hidden rounded-xl border-2 border-destructive/50 bg-destructive/10 p-3 animate-pulse-slow">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-destructive/20 via-transparent to-destructive/20" />
            <div className="relative flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-destructive/20">
                <Flame className="h-5 w-5 text-destructive" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive">
                  <Users className="h-3 w-3" />
                  SOLO QUEDA 7 SESIONES MAS
                </p>
                <p className="mt-0.5 text-xs font-medium leading-tight text-foreground/90">
                  Porque los que <span className="font-bold text-destructive">toman acción</span> se merecen un premio
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-gold shadow-gold">
                <Brain className="h-5 w-5 text-accent-foreground" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold leading-tight text-foreground">
                  Sesión de coaching con PNL transformadora
                </p>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  55 minutos · 1 a 1 con Jony
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Trabajamos <strong className="text-foreground">tu caso real</strong>: el patrón
              que querés romper, la decisión que estás postergando o la emoción que te bloquea.
              Salís con un plan claro.
            </p>
          </div>

          <div className="space-y-1 text-center">
            <p className="text-sm text-muted-foreground">
              Esta sesión sola vale <span className="line-through">$60</span>
            </p>
            <p className="font-serif text-lg font-semibold">
              Y hoy se incluye <span className="text-accent">gratis</span> con tu acceso de{" "}
              <span className="text-gradient-primary">$24</span>
            </p>
            <p className="text-[11px] italic text-muted-foreground">
              Te llevás más del triple del valor que pagás.
            </p>
          </div>

          <Button
            onClick={handleCta}
            className="h-14 w-full bg-gradient-gold text-base font-semibold text-accent-foreground shadow-gold transition-bounce hover:opacity-95 group"
          >
            Quiero el curso + la sesión por $24
            <ArrowRight className="ml-1 transition-smooth group-hover:translate-x-1" />
          </Button>

          <button
            onClick={() => setOpen(false)}
            className="w-full text-xs text-muted-foreground transition-smooth hover:text-foreground"
          >
            No, prefiero seguir igual
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExitIntentPopup;
