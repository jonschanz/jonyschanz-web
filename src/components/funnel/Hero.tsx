import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { ArrowRight, Star, Clock, PlayCircle, Volume2 } from "lucide-react";
import painOverthinking from "@/assets/pain-overthinking.webp";
import painRegret from "@/assets/pain-regret.webp";
import painRelationship from "@/assets/pain-relationship.webp";
import painStuck from "@/assets/pain-stuck.webp";
import avatar1 from "@/assets/avatar-1.webp";
import avatar2 from "@/assets/avatar-2.webp";
import avatar3 from "@/assets/avatar-3.webp";
import avatar4 from "@/assets/avatar-4.webp";
import { useLeadModal } from "@/components/funnel/LeadModalContext";
import { useMidnightTimer } from "@/hooks/use-midnight-timer";
import { trackButtonClick } from "@/lib/buttonTracking";
import { trackVideoEvent } from "@/lib/videoTracking";

const avatars = [avatar1, avatar2, avatar3, avatar4];

const painPoints = [
  {
    img: painOverthinking,
    alt: "Mujer despierta en la noche pensando sin parar",
    short: "Mente que no para",
    text: (
      <>
        No podés parar tu cabeza. <strong className="text-foreground">No es ansiedad.</strong>
      </>
    ),
  },
  {
    img: painRegret,
    alt: "Mujer arrepentida después de discutir",
    short: "Decís y te arrepentís",
    text: <>Decís cosas que no querés y después te <strong className="text-foreground">arrepentís</strong>.</>,
  },
  {
    img: painRelationship,
    alt: "Pareja distante en el sillón",
    short: "Mismo final, distinta gente",
    text: (
      <>
        Tus relaciones son un desastre. <strong className="text-foreground">Repetís el mismo final.</strong>
      </>
    ),
  },
  {
    img: painStuck,
    alt: "Mujer mirando por la ventana, contenida",
    short: "Algo te frena",
    text: <>Sabés que tenés más para dar, pero <strong className="text-foreground">algo te frena</strong>.</>,
  },
];

const Hero = () => {
  const { open } = useLeadModal();
  const { formatted, remaining } = useMidnightTimer();
  const expired = remaining <= 0;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);

  const postToVimeo = (method: string, value?: unknown) => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage(JSON.stringify({ method, value }), "*");
  };

  const handleUnmute = () => {
    trackVideoEvent({
      eventType: "audio_unmute",
      videoId: "hero_vsl_vimeo_1189992787",
      videoTimeSeconds: 0,
    });

    postToVimeo("setVolume", 1);
    postToVimeo("setMuted", false);
    postToVimeo("play");
    setMuted(false);
  };

  return (
    <section id="top" className="relative md:pt-36 md:pb-24 overflow-hidden bg-hero py-[25px] pb-[30px] pt-[80px]">
      {/* Floating glow orbs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 rounded-full bg-primary-glow/20 blur-[120px] animate-pulse-glow" style={{ animationDelay: "2s" }} />

      <div className="container relative max-w-5xl">
        <div className="space-y-5 md:space-y-8 animate-fade-up text-center">
          {/* Banda de urgencia: countdown + precio tachado */}
          {!expired && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 py-2 rounded-full border border-accent/40 bg-accent/10 backdrop-blur-sm"
            >
              <span className="inline-flex items-center gap-1.5 text-accent">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono text-sm font-bold tabular-nums">{formatted}</span>
              </span>
              <span className="h-3 w-px bg-accent/30" aria-hidden="true" />
              <span className="text-xs sm:text-sm text-foreground">
                Termina el <span className="font-bold text-accent">regalo de sesión 1 a 1</span>
                <span className="hidden sm:inline text-muted-foreground"> · solo quedan 7 lugares</span>
              </span>
            </div>
          )}
          {expired && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/5 text-accent text-xs font-semibold tracking-wider uppercase">
              <Star className="w-3.5 h-3.5 fill-accent" />
              Oferta de lanzamiento · 93% OFF
            </div>
          )}

          <h1 className="font-serif sm:text-5xl lg:text-6xl leading-[1.25] font-medium max-w-4xl mx-auto pb-1 text-2xl">
            La habilidad <span className="text-gradient-crimson">#1</span> que separa el <span className="italic text-gradient-crimson">éxito</span> del <span className="italic text-gradient-crimson">estancamiento</span>.
            <span className="block sm:text-2xl lg:text-3xl mt-3 font-normal text-primary-foreground leading-[1.35] pb-1 text-base font-sans">
              No es tu IQ, es tu <span className="italic text-gradient-crimson">Inteligencia Emocional</span>.<br />
              Descubrí cómo hackear tu mundo interno para cambiar tu realidad externa.
            </span>
          </h1>

          {/* VSL: video de presentación (Vimeo) */}
          <div className="mx-auto w-full max-w-2xl rounded-2xl overflow-hidden border border-border/60 bg-gradient-card shadow-card relative aspect-video">
            <iframe
              ref={iframeRef}
              src="https://player.vimeo.com/video/1189992787?h=72ad410e8b&autoplay=1&muted=1&loop=1&controls=1&playsinline=1"
              title="La calidad de tu vida depende de tus emociones!"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
            {muted && (
              <button
                type="button"
                onClick={handleUnmute}
                aria-label="Activar sonido del video"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background/55 backdrop-blur-[2px] hover:bg-background/45 transition-smooth cursor-pointer group"
              >
                <span className="flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-gold shadow-gold group-hover:scale-110 transition-bounce animate-pulse-glow">
                  <Volume2 className="w-10 h-10 sm:w-12 sm:h-12 text-accent-foreground" aria-hidden="true" />
                </span>
                <span className="text-base sm:text-xl font-bold text-foreground bg-background/80 px-4 py-1.5 rounded-full border border-accent/40">
                  Presioná aquí para escuchar
                </span>
              </button>
            )}
          </div>

          {/* Pain points: lista compacta en mobile, grid en desktop */}
          <div className="md:hidden flex flex-col gap-1.5 max-w-md mx-auto text-left">
            {painPoints.map((p, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 px-3 rounded-lg bg-card/40 backdrop-blur-sm border border-border/40 py-[4px]"
              >
                <img
                  src={p.img}
                  alt={p.alt}
                  width={64}
                  height={64}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding="async"
                  className="w-8 h-8 rounded-md object-cover shrink-0"
                />
                <p className="text-xs text-muted-foreground leading-snug">{p.text}</p>
              </div>
            ))}
          </div>

          <div className="hidden md:grid grid-cols-2 gap-4 max-w-3xl mx-auto">
            {painPoints.map((p, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-xl bg-card/40 backdrop-blur-sm border border-border/40 text-left"
              >
                <img
                  src={p.img}
                  alt={p.alt}
                  width={128}
                  height={128}
                  loading="lazy"
                  decoding="async"
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                />
                <p className="text-sm text-muted-foreground leading-snug">{p.text}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-3 pt-2">
            <Button
              size="lg"
              onClick={() => {
                trackButtonClick({ buttonId: "hero_primary_cta", buttonLabel: "Quiero empezar a cambiar", location: "hero" });
                document.getElementById("precio")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="bg-gradient-gold text-accent-foreground font-semibold text-base h-14 px-8 hover:opacity-95 hover:scale-[1.02] transition-bounce shadow-gold group"
            >
              Quiero empezar a cambiar
              <ArrowRight className="ml-1 group-hover:translate-x-1 transition-smooth" />
            </Button>

            <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap justify-center">
              <div className="flex -space-x-2">
                {avatars.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Estudiante ${i + 1}`}
                    width={32}
                    height={32}
                    loading="lazy"
                    className="w-8 h-8 rounded-full object-cover border-2 border-background"
                  />
                ))}
              </div>
              <span>+111 estudiantes</span>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-accent text-accent" />
                ))}
                <span className="ml-1 text-foreground font-semibold">4.9</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>Acceso de por vida</span>
              <div className="h-3 w-px bg-border" />
              <span>Garantía 15 días</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
