import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border/50 py-12">
      <div className="container flex flex-col gap-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-serif font-semibold">Jony Schanz · Coach & Master PNL</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link to="/privacidad" className="hover:text-foreground transition">Política de Privacidad</Link>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground/80 text-center md:text-left max-w-3xl">
          Usamos cookies propias y de terceros (incluido Meta Pixel) para mejorar tu experiencia y medir el rendimiento de nuestras campañas. Al continuar navegando aceptás su uso. Más información en nuestra{" "}
          <Link to="/privacidad" className="underline hover:text-foreground">Política de Privacidad</Link>.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
