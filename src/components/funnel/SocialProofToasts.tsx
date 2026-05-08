import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flame, Users, X } from "lucide-react";

// Nombres reales/creíbles de Latinoamérica para los mensajes de prueba social.
const NAMES = [
  "María", "Sofía", "Camila", "Valentina", "Lucía", "Martina", "Florencia",
  "Agustina", "Julieta", "Carolina", "Daniela", "Paula", "Andrea", "Romina",
  "Belén", "Antonella", "Mariana", "Gabriela", "Natalia", "Victoria",
  "Renata", "Micaela", "Rocío", "Ximena", "Tatiana", "Brenda", "Noelia",
];

const COUNTRIES = [
  "Argentina", "México", "Colombia", "Chile", "Perú", "Uruguay",
  "España", "Ecuador", "Costa Rica", "Paraguay", "Venezuela", "Bolivia",
];

const TIME_AGO = ["hace 2 min", "hace 5 min", "hace 7 min", "hace 12 min", "hace 18 min", "hace 23 min"];

type Msg = {
  id: number;
  icon: "check" | "flame" | "users";
  title: string;
  description: string;
};

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

let idCounter = 0;
const buildMessage = (): Msg => {
  const name = pick(NAMES);
  const country = pick(COUNTRIES);
  const time = pick(TIME_AGO);

  const variants: Omit<Msg, "id">[] = [
    {
      icon: "check",
      title: `${name} de ${country} reservó su sesión 1 a 1`,
      description: `${time} · solo quedan pocos lugares`,
    },
    {
      icon: "flame",
      title: `${name} acaba de unirse al curso`,
      description: `${time} · desde ${country}`,
    },
    {
      icon: "users",
      title: `Quedan pocos lugares con sesión 1 a 1 de regalo`,
      description: `Más de 30 personas viendo esta página ahora`,
    },
    {
      icon: "check",
      title: `${name} aprovechó la oferta de $24`,
      description: `${time} · ${country}`,
    },
    {
      icon: "flame",
      title: `${name} desbloqueó su acceso de por vida`,
      description: `${time} · desde ${country}`,
    },
  ];

  return { id: ++idCounter, ...pick(variants) };
};

const ICONS = {
  check: CheckCircle2,
  flame: Flame,
  users: Users,
};

const SocialProofToasts = () => {
  const [current, setCurrent] = useState<Msg | null>(null);
  const [visible, setVisible] = useState(false);
  const dismissedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let showTimer: number | undefined;
    let hideTimer: number | undefined;

    const showNext = () => {
      if (dismissedRef.current) return;
      setCurrent(buildMessage());
      setVisible(true);
      // Mantener visible 5s, luego ocultar.
      hideTimer = window.setTimeout(() => {
        setVisible(false);
        // Programar la siguiente entre 12s y 22s después.
        const next = 12000 + Math.random() * 10000;
        showTimer = window.setTimeout(showNext, next);
      }, 5000);
    };

    // Primer mensaje a los ~6s de que carga la página.
    showTimer = window.setTimeout(showNext, 6000);

    return () => {
      if (showTimer) window.clearTimeout(showTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  const handleDismiss = () => {
    dismissedRef.current = true;
    setVisible(false);
  };

  if (!current) return null;

  const Icon = ICONS[current.icon];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed z-40 left-3 sm:left-5 bottom-20 sm:bottom-5 max-w-[calc(100vw-1.5rem)] sm:max-w-sm transition-all duration-500 ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <div className="flex items-start gap-3 p-3 pr-8 rounded-xl border-2 border-accent/40 bg-popover shadow-2xl ring-1 ring-accent/20 relative">
        <span className="flex items-center justify-center w-9 h-9 rounded-full bg-accent/15 text-accent shrink-0">
          <Icon className="w-4.5 h-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground leading-snug">{current.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{current.description}</p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Cerrar notificación"
          className="absolute top-1.5 right-1.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-smooth"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default SocialProofToasts;
