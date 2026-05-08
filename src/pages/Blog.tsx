import { Link } from "react-router-dom";
import { Calendar, Tag } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import BlogHeader from "@/components/blog/BlogHeader";
import { usePosts } from "@/hooks/use-posts";
import SEO from "@/components/SEO";

const Blog = () => {
  const { data: posts, isLoading, isError } = usePosts();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Crecer desde adentro"
        description="Life coaching, PNL, espiritualidad e inteligencia emocional. Historias reales y herramientas prácticas para vivir con más conciencia, propósito y autenticidad."
        url="/"
      />
      <BlogHeader />

      <main className="container pt-28 pb-20">
        {/* Encabezado */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="text-xs font-sans uppercase tracking-widest text-accent mb-4 block">
            Jony Schanz · Blog
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Crecer desde{" "}
            <span className="text-gradient-primary">adentro</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Life coaching, PNL, espiritualidad y emociones. Historias reales y herramientas prácticas para vivir con más conciencia, propósito y autenticidad.
          </p>

          {/* Tags temáticos */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {["Inteligencia emocional", "PNL", "Life coaching", "Espiritualidad", "Experiencias", "Mindset"].map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Skeleton loader */}
        {isLoading && (
          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-card rounded-2xl h-72 animate-pulse border border-border/30"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <p className="text-center text-muted-foreground">
            No se pudieron cargar los artículos. Intentá de nuevo más tarde.
          </p>
        )}

        {/* Sin posts */}
        {!isLoading && !isError && posts?.length === 0 && (
          <p className="text-center text-muted-foreground py-20">
            Próximamente los primeros artículos.
          </p>
        )}

        {/* Grilla de posts */}
        {posts && posts.length > 0 && (
          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
            {posts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group flex flex-col bg-gradient-card border border-border/50 rounded-2xl overflow-hidden shadow-card hover:shadow-glow transition-smooth hover:-translate-y-1"
              >
                {post.cover_url && (
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={post.cover_url}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
                    />
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1 gap-3">
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20"
                        >
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <h2 className="font-serif text-xl font-semibold group-hover:text-primary transition-smooth leading-snug">
                    {post.title}
                  </h2>

                  {post.excerpt && (
                    <p className="text-muted-foreground text-sm flex-1 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto pt-2 border-t border-border/30">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(
                      new Date(post.published_at ?? post.created_at),
                      "d 'de' MMMM, yyyy",
                      { locale: es }
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Blog;
