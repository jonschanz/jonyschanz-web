import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLeadModal } from "@/components/funnel/LeadModalContext";
import { useStickyCta } from "@/components/funnel/StickyCtaContext";
import { trackButtonClick } from "@/lib/buttonTracking";

const StickyMobileCTA = () => {
  const { open } = useLeadModal();
  const { stickyVisible } = useStickyCta();

  return (
    <div
      aria-hidden={!stickyVisible}
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 bg-gradient-to-t from-background via-background/95 to-background/0 transition-all duration-300 ${
        stickyVisible ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <Button
        onClick={() => {
          trackButtonClick({ buttonId: "sticky_mobile_cta", buttonLabel: "Tienes un bono de $234 Accede ya!", location: "sticky_mobile" });
          open("sticky_mobile");
        }}
        className="w-full h-14 bg-gradient-gold text-accent-foreground font-semibold text-base shadow-gold hover:opacity-95 hover:scale-[1.02] active:scale-[0.98] transition-bounce group"
      >
        <span className="flex items-baseline gap-2">
          <span>Tienes un bono de</span>
          <span className="font-serif text-lg font-bold">$234</span>
          <span>Accede ya!</span>
        </span>
        
      </Button>
    </div>
  );
};

export default StickyMobileCTA;
