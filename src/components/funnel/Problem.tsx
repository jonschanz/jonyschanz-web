import { Check } from "lucide-react";

const signs = [
  "Estás cansado/a de sentirte mal",
  
  "Sentís que tu mente no para y te cuesta encontrar paz o claridad",
  "Te sentís agotada/o emocionalmente, como si sostuvieras todo sin poder soltar",
  "Sabés que tenés potencial, pero algo te frena cada vez que querés avanzar",
  "Querés elegir desde la calma y no desde la reacción",
  "Querés reprogramar tu mente para vivir con claridad, propósito y bienestar",
  
  
  "Sos curioso/a y querés aprender más",
  
];

const Problem = () => {
  return (
    <section className="md:py-20 relative py-[25px] text-white">
      <div className="container max-w-5xl py-0">
        <div className="text-center mb-6 md:mb-10 space-y-3">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">¿Te suena familiar?</div>
          <h2 className="font-serif text-2xl md:text-5xl leading-tight">
            Esto es <span className="italic text-gradient-crimson pb-[5px]">para vos</span> si:
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-1.5 md:gap-2">
          {signs.map((s, i) => (
            <div
              key={i}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 6) * 0.05}s` }}
              className="group flex items-center px-3 py-2 md:px-4 md:py-2.5 rounded-xl bg-gradient-card border border-border/50 hover:border-primary/40 transition-smooth shadow-card gap-2.5"
            >
              <div className="shrink-0 w-6 h-6 rounded-md bg-primary/15 flex items-center justify-center group-hover:bg-primary/25 transition-smooth">
                <Check className="w-3.5 h-3.5 text-primary-glow" />
              </div>
              <p className="leading-snug text-[14px] md:text-[14px] text-primary-foreground">{s}</p>
            </div>
          ))}
        </div>

        <p className="text-center mt-8 md:mt-12 text-lg md:text-2xl font-serif italic max-w-3xl mx-auto leading-relaxed text-primary-foreground">
          "Vas a vivir un proceso de transformación real, para volver a tu centro,<br className="hidden md:block" />
          priorizarte y diseñar una vida que te refleje."
        </p>
      </div>
    </section>
  );
};

export default Problem;
