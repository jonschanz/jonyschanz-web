import { useParams, Link } from "react-router-dom";
import { Calendar, Tag, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import BlogHeader from "@/components/blog/BlogHeader";
import Comments from "@/components/blog/Comments";
import { usePost } from "@/hooks/use-posts";
import SEO from "@/components/SEO";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, isError } = usePost(slug ?? "");

  return (
    <div className="min-h-screen bg-background">
      {post && (
        <SEO
          title={post.title}
          description={post.excerpt ?? undefined}
          image={post.cover_url ?? undefined}
          url={`/blog/${post.slug}`}
          type="article"
          publishedAt={post.published_at ?? post.created_at}
          tags={post.tags ?? undefined}
        />
      )}
      <BlogHeader />

      <main className="container pt-28 pb-20">
        {/* Skeleton */}
        {isLoading && (
          <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
            <div className="h-8 bg-card rounded-lg w-1/3" />
            <div className="h-12 bg-card rounded-lg w-full" />
            <div className="h-5 bg-card rounded-lg w-1/4" />
            <div className="aspect-video bg-card rounded-2xl" />
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-4 bg-card rounded w-full" />
              ))}
            </div>
          </div>
        )}

        {/* Error / no encontrado */}
        {isError && (
          <div className="max-w-2xl mx-auto text-center py-20 space-y-4">
            <p className="text-muted-foreground text-lg">Artículo no encontrado.</p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al blog
            </Link>
          </div>
        )}

        {/* Contenido */}
        {post && (
          <article className="max-w-2xl mx-auto">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth mb-8"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al blog
            </Link>

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag) => (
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

            <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight mb-4">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                {post.excerpt}
              </p>
            )}

            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-10 pb-6 border-b border-border/40">
              <Calendar className="w-3.5 h-3.5" />
              {format(
                new Date(post.published_at ?? post.created_at),
                "d 'de' MMMM, yyyy",
                { locale: es }
              )}
            </div>

            {post.cover_url && (
              <div className="aspect-video rounded-2xl overflow-hidden mb-10 shadow-elegant">
                <img
                  src={post.cover_url}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div
              className="prose prose-invert prose-indigo max-w-none
                prose-headings:font-serif prose-headings:tracking-tight
                prose-h2:text-2xl prose-h3:text-xl
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground
                prose-code:text-accent prose-code:bg-surface prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded
                prose-pre:bg-surface prose-pre:border prose-pre:border-border/50
                prose-img:rounded-xl prose-img:shadow-card
                prose-strong:text-foreground
                prose-li:text-muted-foreground prose-p:text-muted-foreground
                prose-p:leading-relaxed"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            <Comments postSlug={post.slug} />

            <div className="mt-10 pt-8 border-t border-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-smooth"
              >
                <ArrowLeft className="w-4 h-4" /> Todos los artículos
              </Link>
              <Link
                to="/cursos"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth shadow-glow"
              >
                Ver los cursos
              </Link>
            </div>
          </article>
        )}
      </main>
    </div>
  );
};

export default BlogPost;
