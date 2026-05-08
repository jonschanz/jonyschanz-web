import { Clock } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/darse-cuenta-logo.webp";
import { useStickyCta } from "@/components/funnel/StickyCtaContext";
import { useMidnightTimer } from "@/hooks/use-midnight-timer";

const Navbar = () => {
  const { stickyVisible } = useStickyCta();
  const { formatted, remaining } = useMidnightTimer();
  const expired = remaining <= 0;

  // En mobile: si el sticky CTA está visible y el timer no expiró, mostramos urgencia.
  const showUrgency = stickyVisible && !expired;

  return (
    <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border/50">
      <div className="container flex items-center justify-between h-16 gap-3">
        <a href="#top" className="flex items-center gap-2 group min-w-0 flex-1">
          <img
            src={logo}
            alt="Jony Schanz"
            width={32}
            height={32}
            className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-accent/40"
          />

          {/* Nombre: visible siempre en desktop, y en mobile cuando NO hay urgencia */}
          <div className={`flex flex-col min-w-0 ${showUrgency ? "hidden md:flex" : "flex"}`}>
            <span className="font-serif text-sm md:text-base font-semibold tracking-tight leading-tight">
              Jony Schanz
            </span>
            <span className="text-[10px] text-muted-foreground leading-tight hidden md:block">
              Coach · Mentor en Inteligencia Emocional & PNL
            </span>
          </div>

          {/* Urgencia: solo mobile, cuando sticky visible. Siempre montado para evitar errores de removeChild. */}
          <div
            className={`md:hidden items-center gap-2 min-w-0 ${
              showUrgency ? "flex" : "hidden"
            }`}
          >
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-accent/10 border border-accent/30 shrink-0">
              <Clock className="w-3.5 h-3.5 text-accent" />
              <span className="font-mono text-sm font-bold text-accent tabular-nums">
                {formatted}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground leading-tight truncate">
              Después vuelve a <span className="line-through">$258</span>
            </span>
          </div>
        </a>

        {/* Blog button: visible en mobile siempre */}
        <Link
          to="/"
          className="md:hidden shrink-0 px-3 py-1.5 rounded-lg border border-border/60 hover:border-primary/50 hover:text-foreground transition-smooth text-xs font-medium text-muted-foreground"
        >
          ← Blog
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#curso" className="hover:text-foreground transition-smooth">El Curso</a>
          <a href="#modulos" className="hover:text-foreground transition-smooth">Módulos</a>
          <a href="#instructor" className="hover:text-foreground transition-smooth">Instructor</a>
          <a href="#bonus" className="hover:text-foreground transition-smooth">Bonus</a>
          <a href="#testimonios" className="hover:text-foreground transition-smooth">Testimonios</a>
          <Link
            to="/"
            className="px-3 py-1.5 rounded-lg border border-border/60 hover:border-primary/50 hover:text-foreground transition-smooth text-xs font-medium"
          >
            ← Blog
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
