import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Lore",
    role: "Estudiante del curso",
    text: "Este programa me devolvió la claridad y la confianza que había perdido. ¡Voy por más! Gracias Jony.",
    rating: 5,
  },
  {
    name: "María Fernández",
    role: "Emprendedora",
    text: "Cambió la manera en que me relaciono con mi pareja y mis hijos. Las técnicas de PNL son oro puro.",
    rating: 5,
  },
  {
    name: "Carlos Rivera",
    role: "Ingeniero",
    text: "Llegué con ataques de ansiedad. A las 3 semanas ya tenía herramientas reales para gestionarlos. Increíble.",
    rating: 5,
  },
  {
    name: "Lucía Méndez",
    role: "Diseñadora",
    text: "Jony explica con una claridad que pocos tienen. Cada módulo me dio un descubrimiento sobre mí misma.",
    rating: 5,
  },
  {
    name: "Andrés Pérez",
    role: "Médico",
    text: "Por el precio que pagué, esto debería costar 10 veces más. Una inversión que se paga sola en autoconocimiento.",
    rating: 5,
  },
  {
    name: "Roberto Núñez",
    role: "Padre de familia",
    text: "Aprendí a no explotar con mis hijos. Mi familia entera lo agradece. Gracias Jony.",
    rating: 5,
  },
];

const Testimonials = () => {
  return (
    <section id="testimonios" className="md:py-20 py-[15px] pt-[10px] pb-[10px]">
      <div className="container">
        <div className="text-center mb-16 space-y-4">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">Testimonios reales</div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight max-w-3xl mx-auto">
            Lo que dicen quienes ya <span className="italic text-gradient-crimson pb-[5px]">transformaron su vida</span>
          </h2>
        </div>

        <div
          className="relative overflow-hidden group"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          }}
        >
          <div className="flex gap-5 w-max animate-marquee group-hover:[animation-play-state:paused]">
            {[...testimonials, ...testimonials].map((t, i) => (
              <div
                key={i}
                className="relative p-7 rounded-2xl bg-gradient-card border border-border/50 shadow-card hover:border-primary/40 transition-smooth pt-[15px] pb-[15px] px-[20px] w-[320px] md:w-[380px] flex-shrink-0"
              >
                <Quote className="absolute top-6 right-6 w-8 h-8 text-primary/20" />
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-foreground/90 leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                  <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center font-semibold text-primary-foreground">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
