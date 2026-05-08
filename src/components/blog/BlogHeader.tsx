import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import logo from "@/assets/darse-cuenta-logo.webp";

const BlogHeader = () => (
  <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-background/60 border-b border-border/50">
    <div className="container flex items-center justify-between h-16">
      <Link to="/" className="flex items-center gap-3 group min-w-0">
        <img
          src={logo}
          alt="Jony Schanz"
          width={36}
          height={36}
          className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-accent/40 group-hover:ring-accent/70 transition-smooth"
        />
        <div className="flex flex-col min-w-0">
          <span className="font-serif text-sm md:text-base font-semibold tracking-tight leading-tight">
            Jony Schanz
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight hidden md:block">
            Coach · Mentor en Inteligencia Emocional & PNL
          </span>
        </div>
      </Link>

      <nav className="flex items-center gap-2 md:gap-3">
        <Link
          to="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-smooth px-2 py-1"
        >
          Blog
        </Link>
        <Link
          to="/cursos"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth shadow-glow"
        >
          <BookOpen className="w-4 h-4" />
          Cursos
        </Link>
      </nav>
    </div>
  </header>
);

export default BlogHeader;
