import { Check, Gift, Clock } from "lucide-react";
import { useMidnightTimer } from "@/hooks/use-midnight-timer";

const includes = [
  "19 módulos · +2,5h de contenido transformador",
  "Acceso de por vida desde cualquier dispositivo",
  "Comunidad y soporte directo de Jony",
  "Compra 100% segura vía Hotmart",
];

const bonuses = [
  "Sesión 1 a 1 con Jony · 55 min",
  "Meditación guiada para uso diario",
  "Programa Sana tu Niño Interior",
  "5 Pack con 43 herramientas y ejercicios (PDF, DOCX, Excel)",
];

const OfferIncludes = () => {
  const { hours, minutes, seconds } = useMidnightTimer();

  return (
    <section className="py-14 md:py-20 bg-surface relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-primary opacity-5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[150px]" />

      <div className="container relative max-w-3xl">
        <div className="text-center mb-10 space-y-4" data-reveal>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">
            Qué incluye esta oferta
          </div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight">
            Todo lo que vas a recibir{" "}
            <span className="italic text-gradient-crimson pb-[5px]">hoy</span>
          </h2>
        </div>

        <div
          className="rounded-3xl bg-gradient-card border border-border/60 shadow-card p-6 md:p-10 space-y-8"
          data-reveal
          style={{ ["--reveal-delay" as string]: "0.1s" }}
        >
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-4">
              Programa completo
            </p>
            <ul className="grid sm:grid-cols-2 gap-3">
              {includes.map((f, i) => (
                <li key={i} className="flex gap-2.5 items-start text-sm">
                  <div className="shrink-0 w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                    <Check className="w-3 h-3 text-primary-glow" />
                  </div>
                  <span className="text-primary-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-accent" />
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">
                + 4 BONUS DE LANZAMIENTO
              </p>
            </div>
            <ul className="grid sm:grid-cols-2 gap-3">
              {bonuses.map((b, i) => (
                <li key={i} className="flex gap-2.5 items-start text-sm">
                  <div className="shrink-0 w-5 h-5 rounded-full bg-gradient-gold flex items-center justify-center mt-0.5 shadow-gold">
                    <Check className="w-3 h-3 text-accent-foreground" />
                  </div>
                  <span className="text-foreground/95">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/10 to-transparent p-5 md:p-6 text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/30">
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-accent">
                Oferta de lanzamiento
              </span>
            </div>
            <p className="font-serif md:text-2xl leading-snug text-foreground/95 text-lg">
              Este precio es de lanzamiento y no va a estar disponible{" "}
              <span className="italic text-gradient-gold whitespace-nowrap">para siempre</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Si estás viendo esto ahora… aprovechalo.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-center text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground">
              La oferta termina hoy a medianoche
            </p>
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {[
                { label: "Horas", value: hours },
                { label: "Min", value: minutes },
                { label: "Seg", value: seconds },
              ].map((u, i) => (
                <div key={u.label} className="flex items-center gap-2 sm:gap-3">
                  <div className="flex flex-col items-center px-3 py-2 sm:px-4 sm:py-3 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 border border-accent/30 min-w-[64px] sm:min-w-[80px] shadow-gold">
                    <span className="font-serif text-3xl sm:text-4xl font-bold text-gradient-gold tabular-nums leading-none">
                      {String(u.value).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground mt-1">
                      {u.label}
                    </span>
                  </div>
                  {i < 2 && (
                    <span className="font-serif text-2xl sm:text-3xl text-accent/60">:</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfferIncludes;
