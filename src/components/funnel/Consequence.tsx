import { AlertTriangle, X } from "lucide-react";

const consequences = [
  "Vas a seguir repitiendo",
  "Vas a seguir frustrándote",
  "Y vas a seguir sintiendo que no avanzás",
];

const Consequence = () => {
  return (
    <section className="md:py-20 relative overflow-hidden py-[25px]">
      {/* Subtle warning glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-destructive/5 blur-[120px]" />

      <div className="container relative max-w-3xl">
        <div className="mb-10 space-y-4 flex flex-col items-center text-center" data-reveal>
          <div className="inline-flex items-center gap-2 py-1.5 rounded-full border border-destructive/30 bg-destructive/5 text-destructive text-xs font-semibold tracking-[0.2em] uppercase px-[10px]">
            <AlertTriangle className="w-3.5 h-3.5" />
            CUIDADO!
          </div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight">
            Si no cambiás esto, <span className="italic text-gradient-crimson pb-[5px]">nada cambia.</span>
          </h2>
        </div>

        <div
          className="p-6 md:p-10 rounded-2xl bg-gradient-card border border-border/50 shadow-card space-y-6 py-[15px] px-[15px]"
          data-reveal
          style={{ ["--reveal-delay" as string]: "0.1s" }}
        >
          <p className="md:text-lg leading-relaxed text-primary-foreground text-sm text-center">
            Podés seguir intentando <em className="text-foreground/90">"pensar positivo"</em>…
            leer más… distraerte… o pensar que solo es depresión lo que tenés.
          </p>

          <p className="md:text-lg leading-relaxed text-primary-foreground text-sm">
            Pero si no entendés cómo funcionan tus emociones:
          </p>

          <ul className="space-y-1.5 pt-2">
            {consequences.map((c, i) => (
              <li
                key={i}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${0.2 + i * 0.08}s` }}
                className="flex items-center gap-2.5 px-3 py-2 md:px-4 md:py-2.5 rounded-xl bg-destructive/5 border border-destructive/20"
              >
                <div className="shrink-0 w-6 h-6 rounded-md bg-destructive/15 flex items-center justify-center">
                  <X className="w-3.5 h-3.5 text-destructive" />
                </div>
                <p className="leading-snug text-[14px] font-medium text-primary-foreground">
                  {c}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Consequence;
