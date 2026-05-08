import { Award, Users, GraduationCap } from "lucide-react";
import instructorImg from "@/assets/instructor.webp";
import instructorImg480 from "@/assets/instructor-480.webp";

const stats = [
  { icon: Users, value: "111", label: "Vidas transformadas" },
  { icon: Award, value: "4+", label: "Años acompañando cambios" },
  { icon: GraduationCap, value: "Master", label: "Certificado en PNL" },
];

const Instructor = () => {
  return (
    <section id="instructor" className="md:py-20 bg-surface relative overflow-hidden py-[20px]">
      <div className="absolute -top-20 right-0 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[150px]" />

      <div className="container relative grid lg:grid-cols-5 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-2 relative" data-reveal>
          <div className="absolute inset-0 bg-gradient-primary blur-3xl opacity-30" />
          <div className="relative rounded-3xl overflow-hidden border border-border/50 shadow-elegant">
            <img
              src={instructorImg480}
              srcSet={`${instructorImg480} 480w, ${instructorImg} 700w`}
              sizes="(max-width: 640px) 480px, (max-width: 1024px) 100vw, 40vw"
              alt="Jony Schanz, Coach y Master en PNL"
              width={700}
              height={933}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-auto"
            />
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6" data-reveal style={{ ["--reveal-delay" as string]: "0.1s" }}>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">Mi historia</div>
          <h2 className="font-serif text-3xl md:text-5xl leading-[1.1]">
            Esta es mi historia,
            <span className="block italic text-gradient-gold mt-2">
              por qué creé este curso.
            </span>
          </h2>
          <div className="space-y-4 text-lg text-muted-foreground leading-relaxed">
            <p className="text-base">Durante años, busqué afuera lo que creía que me faltaba adentro.</p>
            <p className="text-base">Probé distintas herramientas, terapias y técnicas… pero seguía reaccionando igual.</p>
            <p className="text-base">Sentía que algo más profundo necesitaba cambiar.</p>
            <p className="text-base">
              Hasta que entendí que la clave no era eliminar mis emociones, sino aprender
              a relacionarme de otra manera con ellas.
            </p>
            <p className="text-foreground font-medium text-base">
              Ese fue el inicio de mi transformación. Y hoy, mi propósito es acompañarte
              a <span className="text-gradient-gold italic">transformar la tuya.</span>
            </p>
            <p className="text-base">
              Hace más de <strong className="text-foreground">3 años</strong> me dedico a acompañar a personas
              a generar un cambio real en sus vidas, y llevo más de <strong className="text-foreground">20 años</strong> transitando
              el camino espiritual, habiendo aprendido y crecido con leyes espirituales básicas
              desde muy pequeño.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-px">
            {stats.map((s, i) => (
              <div key={i} className="p-5 rounded-2xl bg-gradient-card border border-border/50 text-center py-[15px] pl-[15px] pr-[15px]">
                <s.icon className="w-6 h-6 text-primary-glow mx-auto mb-2" />
                <div className="font-serif text-2xl font-semibold">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Instructor;
