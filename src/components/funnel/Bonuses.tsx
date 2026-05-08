import { Button } from "@/components/ui/button";
import { Gift, Download, FileText, Infinity as InfinityIcon, ArrowRight, Sparkles } from "lucide-react";
import bonusAutoconocimiento from "@/assets/bonus-autoconocimiento.webp";
import bonusInteligencia from "@/assets/bonus-inteligencia.webp";
import bonusHerramientas from "@/assets/bonus-herramientas.webp";
import bonusTiempo from "@/assets/bonus-tiempo.webp";
import bonusMision from "@/assets/bonus-mision.webp";
import { useLeadModal } from "@/components/funnel/LeadModalContext";


const bonuses = [
  {
    img: bonusAutoconocimiento,
    title: "Autoconocimiento",
    count: "10 herramientas",
    subtitle: "Para conocerte, comprenderte y transformarte",
    glow: "from-blue-500/30 to-indigo-600/20",
    accent: "text-blue-300",
    benefits: [
      "Mejora la toma de decisiones",
      "Fomenta la confianza personal",
      "Facilita el desarrollo de habilidades",
      "Reduce el estrés y la ansiedad",
      "Fortalece las relaciones interpersonales",
      "Alinea metas con valores reales",
    ],
  },
  {
    img: bonusInteligencia,
    title: "Inteligencia Emocional",
    count: "18 ejercicios",
    subtitle: "Para entender tus emociones y gestionarlas con consciencia",
    glow: "from-rose-500/30 to-red-600/20",
    accent: "text-rose-300",
    benefits: [
      "Mejora tus relaciones interpersonales",
      "Gestiona el estrés y la ansiedad",
      "Aumenta la empatía y comprensión",
      "Toma mejores decisiones",
      "Desarrolla mayor resiliencia",
      "Potencia tu liderazgo",
      "Alcanza el equilibrio emocional",
    ],
  },
  {
    img: bonusHerramientas,
    title: "Herramientas Esenciales",
    count: "7 técnicas",
    subtitle: "Para mejorar tu mentalidad, tus hábitos y tus resultados",
    glow: "from-purple-500/30 to-fuchsia-600/20",
    accent: "text-purple-300",
    benefits: [
      "Optimiza tu productividad y eficiencia",
      "Desarrolla hábitos positivos y sostenibles",
      "Fortalece tu mentalidad de crecimiento",
      "Mejora la toma de decisiones estratégicas",
      "Alcanza tus metas con mayor claridad y enfoque",
    ],
  },
  {
    img: bonusTiempo,
    title: "Gestión del Tiempo",
    count: "6 métodos",
    subtitle: "Para organizarte, enfocarte y lograr más en menos tiempo",
    glow: "from-emerald-500/30 to-green-600/20",
    accent: "text-emerald-300",
    benefits: [
      "Aumenta la productividad y eficiencia",
      "Reduce el estrés y la ansiedad",
      "Mejora el enfoque y la concentración",
      "Facilita el logro de metas personales y profesionales",
      "Optimiza el equilibrio entre vida laboral y personal",
      "Permite más tiempo libre para vos",
    ],
  },
  {
    img: bonusMision,
    title: "Misión y Visión",
    count: "2 ejercicios",
    subtitle: "Para descubrir tu propósito y diseñar tu mejor futuro",
    glow: "from-amber-500/30 to-yellow-600/20",
    accent: "text-amber-300",
    benefits: [
      "Claridad en tu propósito de vida",
      "Mayor motivación y dirección",
      "Enfoque en tus metas a largo plazo",
      "Mejores decisiones alineadas con tus valores",
      "Diseño de un futuro más satisfactorio",
    ],
  },
];

const perks = [
  { icon: Download, title: "Acceso inmediato", desc: "Descargá y empezá hoy mismo." },
  { icon: FileText, title: "Contenido de valor", desc: "Estrategias prácticas aplicables a tu vida." },
  { icon: InfinityIcon, title: "Para siempre", desc: "Son tuyos para siempre." },
  { icon: Gift, title: "Bonus exclusivo", desc: "Solo por tiempo limitado." },
];

const Bonuses = () => {
  const { open: openLeadModal } = useLeadModal();
  return (
    <section id="bonus" className="py-14 md:py-20 bg-background relative overflow-hidden pt-[25px] pb-[25px]">
      {/* Atmospheric glows */}
      <div className="absolute top-20 -left-32 w-[500px] h-[500px] rounded-full bg-primary/15 blur-[150px]" />
      <div className="absolute bottom-20 -right-32 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[150px]" />

      <div className="container relative">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20 space-y-5" data-reveal>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/5 text-accent text-xs font-semibold tracking-[0.2em] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            5 PACK CON 43 HERRAMIENTAS EXCLUSIVAS DE LANZAMIENTO
          </div>
          <h2 className="font-serif md:text-6xl leading-[1.05] text-3xl">
            Herramientas prácticas para tu&nbsp;transformación
          </h2>
          <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto text-base">
            Además del programa completo, te llevás 5 módulos extra con 43 ejercicios,
            técnicas y plantillas en PDF, DOCX y Excel listas para aplicar desde el día uno.
          </p>
        </div>

        {/* Bonus grid - first 3 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-6 lg:mb-8">
          {bonuses.slice(0, 3).map((b, i) => (
            <div
              key={i}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 0.1}s` }}
            >
              <BonusCard {...b} />
            </div>
          ))}
        </div>

        {/* Last 2 - centered */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto mb-16">
          {bonuses.slice(3).map((b, i) => (
            <div
              key={i + 3}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 0.1}s` }}
            >
              <BonusCard {...b} />
            </div>
          ))}
        </div>

        {/* Perks bar */}
        <div className="rounded-3xl border border-accent/20 bg-gradient-card backdrop-blur-sm p-6 md:p-10 mb-12 pt-[20px] pb-[20px]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {perks.map((p, i) => (
              <div key={i} className="text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full border border-accent/40 bg-accent/5 flex items-center justify-center">
                  <p.icon className="w-5 h-5 text-accent" />
                </div>
                <div className="font-serif text-sm md:text-base font-semibold uppercase tracking-wider">
                  {p.title}
                </div>
                <p className="text-xs md:text-sm text-muted-foreground leading-snug">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Los 5 módulos extra están <span className="text-accent font-semibold">incluidos sin costo extra</span> al adquirir el curso hoy.
          </p>
          <Button
            onClick={() => openLeadModal("bonuses_cta")}
            size="lg"
            className="bg-gradient-gold text-accent-foreground font-semibold text-base h-14 px-10 hover:opacity-95 hover:scale-[1.02] transition-bounce shadow-gold group"
          >
            Sí, quiero cambiar mi mentalidad
            <ArrowRight className="ml-1 group-hover:translate-x-1 transition-smooth" />
          </Button>
        </div>
      </div>
    </section>
  );
};

interface BonusCardProps {
  img: string;
  title: string;
  count: string;
  subtitle: string;
  glow: string;
  accent: string;
  benefits: string[];
}

const BonusCard = ({ img, title, count, subtitle, glow, accent, benefits }: BonusCardProps) => {
  return (
    <article className="group relative rounded-3xl bg-gradient-card border border-border/50 overflow-hidden hover:border-accent/40 transition-smooth shadow-card">
      {/* Atmospheric color glow per book */}
      <div className={`absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gradient-to-br ${glow} blur-3xl opacity-60 group-hover:opacity-90 transition-smooth`} />

      {/* Book image */}
      <div className="relative pt-8 px-6 pb-2 flex items-end justify-center min-h-[280px]">
        <img
          src={img}
          alt={`Libro bonus: ${title}`}
          width={600}
          height={800}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className="relative w-auto h-64 md:h-72 object-contain drop-shadow-2xl group-hover:scale-105 group-hover:-translate-y-1 transition-bounce"
        />
      </div>

      {/* Content */}
      <div className="relative p-6 md:p-7 space-y-4 border-t border-border/40">
        <div className="space-y-1">
          <div className={`text-xs font-semibold tracking-[0.2em] uppercase ${accent}`}>
            {count}
          </div>
          <h3 className="font-serif text-2xl md:text-[1.65rem] leading-tight">{title}</h3>
          <p className="text-sm text-muted-foreground italic leading-snug pt-1">{subtitle}</p>
        </div>

        <ul className="space-y-2 pt-2">
          {benefits.map((benefit, i) => (
            <li key={i} className="flex gap-2.5 items-start text-sm text-foreground/85">
              <span className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-current ${accent} shrink-0`} />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
};

export default Bonuses;
