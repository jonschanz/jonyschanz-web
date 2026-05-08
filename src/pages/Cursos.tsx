import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Brain } from "lucide-react";
import BlogHeader from "@/components/blog/BlogHeader";
import brainGlow from "@/assets/brain-glow-480.webp";
import heroEmotions from "@/assets/hero-emotions-700.webp";
import SEO from "@/components/SEO";

const courses = [
  {
    slug: "inteligencia-emocional",
    href: "/cursos/inteligencia-emocional",
    external: false,
    icon: Brain,
    badge: "Más popular",
    title: "Inteligencia Emocional y MindShift",
    description:
      "Transformá tu relación con tus emociones. Aprendé a reconocer patrones, disolver bloqueos y tomar decisiones desde un estado de mayor claridad y presencia.",
    cover: heroEmotions,
    tags: ["Emociones", "Mindset", "PNL"],
    cta: "Ver curso",
  },
  {
    slug: "metodo-despertar",
    href: "/metodo-despertar.html",
    external: true,
    icon: Sparkles,
    badge: "Nuevo",
    title: "Método Despertar",
    description:
      "Un camino profundo de autoconocimiento y transformación personal. Descubrí quién sos más allá de tus creencias limitantes y comenzá a vivir desde tu esencia.",
    cover: brainGlow,
    tags: ["Autoconocimiento", "Coach", "PNL"],
    cta: "Ver curso",
  },
];

const Cursos = () => (
  <div className="min-h-screen bg-background">
    <SEO
      title="Cursos de Transformación Personal"
      description="Programas de life coaching, inteligencia emocional y PNL diseñados para que puedas conocerte más profundo y vivir con mayor plenitud."
      url="/cursos"
    />
    <BlogHeader />

    <main className="container pt-28 pb-20">
      {/* Encabezado */}
      <div className="max-w-2xl mx-auto text-center mb-16">
        <span className="text-xs font-sans uppercase tracking-widest text-accent mb-4 block">
          Formación
        </span>
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
          Cursos de{" "}
          <span className="text-gradient-primary">Transformación Personal</span>
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Programas diseñados para que puedas conocerte más profundo y vivir con mayor plenitud.
        </p>
      </div>

      {/* Grilla de cursos */}
      <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
        {courses.map((course) => {
          const Icon = course.icon;
          const inner = (
            <div className="group flex flex-col bg-gradient-card border border-border/50 rounded-2xl overflow-hidden shadow-card hover:shadow-glow transition-smooth hover:-translate-y-1 h-full">
              {/* Imagen de portada */}
              <div className="aspect-video overflow-hidden relative">
                <img
                  src={course.cover}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
                />
                <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full bg-accent text-accent-foreground">
                  {course.badge}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-1 gap-3">
                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Título */}
                <h2 className="font-serif text-xl font-semibold group-hover:text-primary transition-smooth leading-snug flex items-start gap-2">
                  <Icon className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
                  {course.title}
                </h2>

                {/* Descripción */}
                <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                  {course.description}
                </p>

                {/* CTA */}
                <div className="pt-2 mt-auto">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:gap-2.5 transition-smooth">
                    {course.cta}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          );

          return course.external ? (
            <a
              key={course.slug}
              href={course.href}
              className="flex flex-col"
            >
              {inner}
            </a>
          ) : (
            <Link key={course.slug} to={course.href} className="flex flex-col">
              {inner}
            </Link>
          );
        })}
      </div>

      {/* Llamado al blog */}
      <div className="mt-20 text-center">
        <p className="text-muted-foreground text-sm mb-4">
          ¿Querés explorar antes de decidir?
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium"
        >
          Leé los artículos del blog
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </main>
  </div>
);

export default Cursos;
