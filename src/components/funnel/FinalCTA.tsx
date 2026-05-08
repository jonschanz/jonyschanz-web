import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLeadModal } from "@/components/funnel/LeadModalContext";
import { trackButtonClick } from "@/lib/buttonTracking";

const FinalCTA = () => {
  const { open } = useLeadModal();
  return (
    <section className="py-14 md:py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-hero" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/30 blur-[150px] animate-pulse-glow" />

      <div className="container relative max-w-3xl text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/5 text-accent text-xs font-semibold tracking-wider uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          Tu próximo capítulo empieza hoy
        </div>

        <h2 className="font-serif text-4xl md:text-6xl leading-[1.05] pb-[7px]">
          ¿Vas a seguir reaccionando<br />
          o vas a empezar a <span className="italic text-gradient-crimson pb-[5px]">elegir</span>?
        </h2>

        <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Por menos de lo que cuesta una cena, accedes a un sistema completo
          que puede transformar la forma en que vives tus emociones. Para siempre.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button
            size="lg"
            onClick={() => {
              trackButtonClick({ buttonId: "final_cta", buttonLabel: "Quiero acceder por $24", location: "final_cta" });
              open("final-cta");
            }}
            className="bg-gradient-gold text-accent-foreground font-semibold text-base h-14 px-10 hover:opacity-95 hover:scale-[1.02] transition-bounce shadow-gold group"
          >
            Quiero acceder por $24
            <ArrowRight className="ml-1 group-hover:translate-x-1 transition-smooth" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground pt-4">
          Garantía 15 días · Acceso inmediato · Pago seguro
        </p>
      </div>
    </section>
  );
};

export default FinalCTA;
