import { useState } from "react";

const phases = [
  {
    number: "01",
    name: "Entendé tu mente",
    tagline: "Antes de cambiar, tenés que ver.",
    description: "Descubrí cómo funciona tu programa mental — el diálogo interno que te define, los patrones que te repiten y las claves para aprender de verdad.",
    pain: "¿Por qué seguís pensando lo mismo aunque querés cambiar?",
    modules: [
      { n: "01", title: "Introducción", desc: "Bienvenida al curso y cómo aprovecharlo al máximo." },
      { n: "02", title: "Aprendiendo a aprender", desc: "Las claves para incorporar el contenido de forma profunda." },
      { n: "03", title: "Diálogo interno", desc: "Reescribí la voz que te habla todo el día." },
      { n: "04", title: "Pensamiento dominante", desc: "Identificá los patrones mentales que dirigen tu vida." },
    ],
    color: "from-primary/20 to-primary/5",
    border: "border-primary/30",
    accent: "text-primary-glow",
    dot: "bg-primary",
    icon: "🧠",
  },
  {
    number: "02",
    name: "Gestioná lo que sentís",
    tagline: "Las emociones no son el problema. Son la señal.",
    description: "Aprendé a regular tu mundo emocional en tiempo real — sin suprimirlo ni explotar. Tu energía, tu motivación y tu propósito, alineados.",
    pain: "¿Reaccionás y después te arrepentís?",
    modules: [
      { n: "05", title: "Autorregulación", desc: "Aprendé a gestionar tus emociones en el momento." },
      { n: "06", title: "Tu templo sagrado", desc: "Cuidá tu mente y tu energía como base de todo." },
      { n: "07", title: "Automotivación", desc: "Encendé tu motor interno sin depender de nadie." },
      { n: "08", title: "Propósito", desc: "Descubrí qué te mueve realmente." },
      { n: "13", title: "Estrés", desc: "Herramientas prácticas para volver a tu centro." },
      { n: "14", title: "Meditación", desc: "Una práctica guiada para calmar la mente." },
    ],
    color: "from-accent/20 to-accent/5",
    border: "border-accent/30",
    accent: "text-accent",
    dot: "bg-accent",
    icon: "💛",
  },
  {
    number: "03",
    name: "Reprogramá tus patrones",
    tagline: "Lo que se aprendió, se puede desaprender.",
    description: "Trabajá las raíces del cambio real — las heridas del pasado, las creencias que te frenan y los valores que quizás nunca definiste.",
    pain: "¿Sabés que algo te frena pero no podés verlo?",
    modules: [
      { n: "15", title: "Descubre tu propósito", desc: "Un proceso profundo para encontrar tu dirección." },
      { n: "16", title: "Sana tu niño interior", desc: "Liberá heridas del pasado que aún te condicionan." },
      { n: "17", title: "Creencias en relaciones", desc: "Detectá qué creés sobre el amor y los vínculos." },
      { n: "18", title: "¿Cuáles son tus valores?", desc: "Definí lo que es realmente importante para vos." },
    ],
    color: "from-purple-500/20 to-purple-500/5",
    border: "border-purple-500/30",
    accent: "text-purple-400",
    dot: "bg-purple-500",
    icon: "🔓",
  },
  {
    number: "04",
    name: "Conectá con el mundo",
    tagline: "Cuando cambiás por dentro, todo cambia por fuera.",
    description: "Llevá tu transformación a los vínculos y a la forma en que te comunicás. Relaciones más sanas, límites claros, presencia real.",
    pain: "¿Las mismas relaciones, los mismos finales?",
    modules: [
      { n: "09", title: "Empatía", desc: "Conectá genuinamente con los demás." },
      { n: "10", title: "Postura corporal", desc: "Tu cuerpo comunica antes que tus palabras." },
      { n: "11", title: "Habilidades sociales", desc: "Las herramientas para vincularte mejor." },
      { n: "12", title: "Comunicación asertiva", desc: "Decí lo que pensás sin agredir ni someterte." },
      { n: "19", title: "Mi relación", desc: "Construí vínculos sanos desde la conciencia." },
    ],
    color: "from-emerald-500/20 to-emerald-500/5",
    border: "border-emerald-500/30",
    accent: "text-emerald-400",
    dot: "bg-emerald-500",
    icon: "🤝",
  },
];

const Modules = () => {
  const [openPhase, setOpenPhase] = useState<number | null>(null);

  const toggle = (i: number) => setOpenPhase(openPhase === i ? null : i);

  return (
    <section id="modulos" className="md:py-20 py-10">
      <div className="container">

        {/* Header */}
        <div className="text-center mb-14 space-y-4 max-w-2xl mx-auto">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">
            Contenido del curso
          </div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight">
            Un camino de{" "}
            <span className="italic text-gradient-crimson pb-[5px]">
              transformación real
            </span>
          </h2>
          <p className="text-muted-foreground">
            19 módulos · +2,5 horas · 4 fases que te llevan de adentro hacia afuera
          </p>
        </div>

        {/* Phases */}
        <div className="space-y-4 max-w-3xl mx-auto">
          {phases.map((phase, i) => (
            <div
              key={phase.number}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 0.1}s` }}
              className={`rounded-2xl border ${phase.border} bg-gradient-to-br ${phase.color} overflow-hidden transition-all duration-300`}
            >
              {/* Phase header — always visible */}
              <button
                onClick={() => toggle(i)}
                className="w-full text-center px-4 py-3 group relative"
              >
                {/* Top row: number + title + chevron, centered single line */}
                <div className="flex items-center justify-center gap-2">
                  <span className={`font-serif text-sm font-bold ${phase.accent} opacity-70 leading-none`}>
                    {phase.number}
                  </span>
                  <span className="text-base leading-none">{phase.icon}</span>
                  <h3 className={`font-serif text-base sm:text-lg font-semibold ${phase.accent} leading-tight whitespace-nowrap`}>
                    {phase.name}
                  </h3>
                  <span
                    className={`text-muted-foreground transition-transform duration-300 ${
                      openPhase === i ? "rotate-180" : ""
                    }`}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground italic mt-1">
                  {phase.tagline} · {phase.modules.length} módulos
                </p>
              </button>

              {/* Expanded modules */}
              {openPhase === i && (
                <div className="px-4 pb-5">
                  {/* Description */}
                  <p className={`text-xs font-medium mb-2 ${phase.accent} opacity-80 text-center`}>
                    {phase.pain}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4 border-t border-border/40 pt-3 text-center">
                    {phase.description}
                  </p>

                  {/* Module list */}
                  <div className="grid sm:grid-cols-2 gap-2 pl-0">
                    {phase.modules.map((m) => (
                      <div
                        key={m.n}
                        className="flex items-start gap-3 rounded-xl bg-background/40 border border-border/40 px-4 py-3"
                      >
                        <div className={`font-serif text-lg font-bold ${phase.accent} opacity-70 leading-none shrink-0 mt-0.5`}>
                          {m.n}
                        </div>
                        <div>
                          <div className="font-serif font-semibold text-sm leading-tight mb-0.5">
                            {m.title}
                          </div>
                          <div className="text-xs text-muted-foreground leading-relaxed">
                            {m.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom summary */}
        <div className="flex flex-wrap justify-center gap-6 mt-12 text-center">
          {[
            { val: "19", label: "Módulos completos" },
            { val: "+2,5hs", label: "De contenido" },
            { val: "4", label: "Fases de transformación" },
            { val: "∞", label: "Acceso de por vida" },
          ].map((s) => (
            <div key={s.val} className="space-y-1">
              <div className="font-serif text-3xl font-bold text-gradient-primary">
                {s.val}
              </div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Modules;
