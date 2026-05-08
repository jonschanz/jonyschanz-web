import { CheckCircle2 } from "lucide-react";
import brainImg from "@/assets/brain-glow.webp";
import brainImg480 from "@/assets/brain-glow-480.webp";

const benefits = [
  "Transformá tu diálogo interno y dejá de pelearte con vos mismo/a",
  "Reprogramá tus pensamientos con técnicas concretas de PNL",
  "Usá tus emociones como aliadas, no como enemigas",
  "Construí relaciones y resultados que sí elegís",
  "Aprendé a estar motivado, a saltar de la cama incluso cuando cuesta",
];

const About = () => {
  return (
    <section id="curso" className="md:py-20 bg-surface relative overflow-hidden py-[25px]">
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[150px] -translate-y-1/2" />

      <div className="container relative grid lg:grid-cols-2 gap-16 items-center">
        <div className="relative order-2 lg:order-1">
          <div className="relative rounded-3xl overflow-hidden shadow-elegant border border-border/50">
            <img
              src={brainImg480}
              srcSet={`${brainImg480} 480w, ${brainImg} 700w`}
              sizes="(max-width: 640px) 480px, (max-width: 1024px) 100vw, 50vw"
              alt="Visualización de red neuronal y conexiones emocionales"
              width={700}
              height={700}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-auto"
            />
          </div>
          <div className="absolute -bottom-6 -right-6 lg:-right-12 p-6 rounded-2xl bg-gradient-card border border-accent/30 shadow-gold backdrop-blur-md max-w-[280px]">
            <div className="font-serif text-2xl italic text-gradient-gold leading-tight">"No vas a aprender teoría."</div>
            <div className="text-sm text-muted-foreground mt-2">Vas a vivir un proceso de transformación real.</div>
          </div>
        </div>

        <div className="space-y-8 order-1 lg:order-2">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">El método</div>
          <h2 className="font-serif text-3xl md:text-5xl leading-[1.1]">
            Dejá de reaccionar.<br />
            Empezá a <span className="italic text-gradient-crimson pb-[5px]">elegir.</span>
          </h2>
          <p className="text-base leading-relaxed text-primary-foreground">
            Acá vas a descubrir cómo dejar de reaccionar desde el miedo, la carencia o la culpa
            para empezar a <strong className="text-foreground">elegir desde la claridad, la calma y el poder personal</strong>.
          </p>
          <p className="text-base text-muted-foreground leading-relaxed">
            Este curso te guía paso a paso para que:
          </p>
          <ul className="space-y-3">
            {benefits.map((b, i) => (
              <li key={i} className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-primary-glow shrink-0 mt-0.5" />
                <span className="text-primary-foreground text-sm">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default About;
