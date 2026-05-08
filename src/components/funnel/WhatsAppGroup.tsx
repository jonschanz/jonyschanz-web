import { MessageCircle } from "lucide-react";
import { trackButtonClick } from "@/lib/buttonTracking";

const WHATSAPP_URL = "https://chat.whatsapp.com/GLDQOIgItxzGOjMydi293e?mode=gi_t";

const WhatsAppGroup = () => {
  return (
    <section className="md:py-16 bg-surface/40 py-px">
      <div className="container max-w-2xl">
        <div
          className="rounded-2xl border border-border/60 bg-gradient-card p-6 md:p-8 text-center space-y-4"
          data-reveal
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366]/15 border border-[#25D366]/30">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
          </div>

          <h3 className="font-serif text-2xl md:text-3xl leading-tight">
            ¿Todavía no es tu momento?
          </h3>

          <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-lg mx-auto">
            Sumate gratis al grupo de WhatsApp y recibí contenido, tips de inteligencia
            emocional y avisos antes que nadie. Sin spam, podés salir cuando quieras.
          </p>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackButtonClick({
                buttonId: "whatsapp_group",
                buttonLabel: "Sumarme al grupo de WhatsApp",
                location: "whatsapp_section",
              })
            }
            className="inline-flex items-center gap-2 h-12 px-6 rounded-md bg-[#25D366] text-white font-semibold text-sm hover:opacity-95 hover:scale-[1.02] transition-bounce shadow-card"
          >
            <MessageCircle className="w-4 h-4" />
            Sumarme al grupo gratuito
          </a>

          <p className="text-xs text-muted-foreground pt-1">
            Grupo privado · 100% gratis
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhatsAppGroup;
