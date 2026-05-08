import { Button } from "@/components/ui/button";
import { Check, ShieldCheck, Clock, ArrowRight, Gift } from "lucide-react";
import { useLeadModal } from "@/components/funnel/LeadModalContext";
import { trackButtonClick } from "@/lib/buttonTracking";

const features = [
  "19 módulos · +2,5h de contenido transformador",
  "Acceso de por vida desde cualquier dispositivo",
  "Comunidad y soporte directo de Jony",
  "Compra 100% segura vía Hotmart",
];

const bonuses = [
  { title: "Sesión 1 a 1 con Jony · 55 min", value: "$60", desc: "Coaching personalizado para acelerar tu proceso." },
  { title: "Meditación guiada para uso diario", value: "$19", desc: "Tu ancla de calma para repetir todas las veces que quieras." },
  { title: "Programa Sana tu Niño Interior", value: "$35", desc: "Un proceso guiado para sanar heridas y reconectar con tu esencia." },
  { title: "5 Pack de 43 herramientas y ejercicios", value: "$45", desc: "Plantillas en PDF, DOCX y Excel listas para usar." },
];

// Anclaje de precio — comparación con alternativas reales
// Neuromarketing: el cerebro evalúa $24 contra $80, no contra $0
const priceAnchors = [
  { label: "Este curso + bonos", price: "$99", icon: "🧠" },
  { label: "Una sesión de coaching", price: "$60", icon: "💬" },
  { label: "Este curso completo", price: "$24", icon: "✦", highlight: true },
];

const Pricing = () => {
  const { open } = useLeadModal();

  return (
    <section id="precio" className="py-14 md:py-20 bg-surface relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-primary opacity-5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/10 blur-[150px]" />

      <div className="container relative max-w-3xl">
        <div className="text-center mb-12 space-y-4" data-reveal>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">Inversión</div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight">
            Acceso completo a tu{" "}
            <span className="italic text-gradient-crimson pb-[5px]">transformación</span>
          </h2>
        </div>

        {/* ── ANCLAJE DE PRECIO ─────────────────────────────────────────
            Mostrar $24 en contexto antes de la tarjeta principal.
            El cerebro fija el primer número que ve como referencia.
            Al ver $80 y $60 primero, $24 se siente extraordinariamente accesible.
        */}
        <div
          className="mb-8 rounded-2xl border border-border/40 bg-surface/60 backdrop-blur-sm overflow-hidden"
          data-reveal
          style={{ ["--reveal-delay" as string]: "0.05s" }}
        >
          <div className="text-center py-4 px-6 border-b border-border/40">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground">
              ¿Cuánto cuesta aprender a gestionar tus emociones?
            </p>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border/40">
            {priceAnchors.map((anchor, i) => (
              <div
                key={i}
                className={`flex flex-col items-center justify-center py-5 px-3 text-center gap-1.5 transition-colors ${
                  anchor.highlight
                    ? "bg-accent/10"
                    : "bg-transparent"
                }`}
              >
                <span className="text-xl">{anchor.icon}</span>
                <span
                  className={`font-serif text-2xl md:text-3xl font-bold ${
                    anchor.highlight ? "text-gradient-gold" : "text-muted-foreground"
                  }`}
                >
                  {anchor.price}
                </span>
                <span
                  className={`text-xs leading-tight ${
                    anchor.highlight
                      ? "text-accent font-semibold"
                      : "text-muted-foreground"
                  }`}
                >
                  {anchor.label}
                </span>
                {anchor.highlight && (
                  <span className="mt-1 text-[10px] font-semibold tracking-wider uppercase text-accent/80">
                    Pago único · De por vida
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── TARJETA PRINCIPAL ─────────────────────────────────────── */}
        <div
          className="relative"
          data-reveal
          style={{ ["--reveal-delay" as string]: "0.1s" }}
        >
          <div className="absolute -inset-1 bg-gradient-primary rounded-3xl blur-xl opacity-50 animate-pulse-glow" />

          <div className="relative rounded-3xl bg-gradient-card border-2 border-primary/40 shadow-elegant overflow-hidden">
            {/* Ribbon */}
            <div className="bg-gradient-gold text-accent-foreground text-center py-3 font-semibold text-sm tracking-wide">
              ⚡ OFERTA DE LANZAMIENTO · PRECIO ESPECIAL
            </div>

            <div className="p-8 md:p-12 space-y-8">

              {/* Nombre del curso */}
              <div className="text-center space-y-3">
                <h3 className="font-serif text-2xl md:text-3xl">
                  Inteligencia Emocional y MindShift
                </h3>
                <p className="text-muted-foreground">
                  Todo y de por vida
                </p>
              </div>

              {/* Precio con anclaje tachado */}
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <span className="text-2xl text-muted-foreground line-through">$99</span>
                  <span className="px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-semibold tracking-wider uppercase">
                    Ahorras $75
                  </span>
                </div>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="font-serif text-7xl md:text-8xl font-bold text-gradient-gold">
                    $24
                  </span>
                  <span className="text-muted-foreground">USD</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Pago único · Sin suscripciones
                </p>
              </div>

              {/* Features */}
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-3">
                  Incluye
                </p>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {features.map((f, i) => (
                    <li key={i} className="flex gap-2.5 items-start text-sm">
                      <div className="shrink-0 w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center mt-0.5">
                        <Check className="w-3 h-3 text-primary-glow" />
                      </div>
                      <span className="text-foreground/90">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bonuses */}
              <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-accent" />
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">
                    4 BONUS EXTRA DE LANZAMIENTO · VALOR +$159
                  </p>
                </div>
                <ul className="space-y-3">
                  {bonuses.map((b, i) => (
                    <li key={i} className="flex gap-3 items-start text-sm">
                      <div className="shrink-0 w-6 h-6 rounded-full bg-gradient-gold flex items-center justify-center mt-0.5 shadow-gold">
                        <Check className="w-3.5 h-3.5 text-accent-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <span className="font-semibold text-foreground/95">
                            {b.title}
                          </span>
                          <span className="text-xs text-accent font-semibold">
                            valuado en {b.value}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {b.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
              <Button
                size="lg"
                onClick={() => {
                  trackButtonClick({
                    buttonId: "pricing_cta",
                    buttonLabel: "Acceder ahora por $24",
                    location: "pricing",
                  });
                  open("pricing");
                }}
                className="w-full bg-gradient-gold text-accent-foreground font-semibold text-base h-16 hover:opacity-95 hover:scale-[1.01] transition-bounce shadow-gold group"
              >
                Acceder ahora por $24
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-smooth" />
              </Button>

              {/* ── GARANTÍA — bloque visual propio ─────────────────────
                  Neuromarketing: la garantía es el último eliminador de
                  objeción. Un icono grande + copy directo bajan la
                  resistencia justo antes de que el cerebro diga que no.
              */}
              <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="shrink-0 w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-primary-glow" />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold">
                      Garantía total de 15 días
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Sin preguntas · Sin formularios · Sin drama
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Entrá, recorré los módulos, usá las herramientas.
                  Si en 15 días sentís que no fue para vos,{" "}
                  <span className="text-foreground font-semibold">
                    te devuelvo el 100% de tu dinero.
                  </span>{" "}
                  Confiamos en lo que enseñamos.
                </p>
              </div>

              {/* Acceso inmediato + Hotmart */}
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4 text-primary-glow shrink-0" />
                <span>Acceso inmediato tras la compra</span>
              </div>

              <p className="text-xs text-center text-muted-foreground leading-relaxed">
                Tu compra se procesa a través de{" "}
                <span className="text-foreground/90 font-semibold">Hotmart</span>,
                la plataforma de cursos online más grande del mundo. 100% privada y
                segura.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
