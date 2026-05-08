import { useState } from "react";
import { MessageCircle, Send, User } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

type Comment = {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
};

type Props = {
  postSlug: string;
};

// Comentarios estáticos de ejemplo para cada artículo
const SEED_COMMENTS: Record<string, Comment[]> = {
  "beneficios-de-tener-un-coach": [
    { id: "c1", author_name: "Martina R.", content: "Justo lo que necesitaba leer hoy. Llevo meses pensando en arrancar un proceso y siempre lo postergo. Gracias por ponerlo en palabras tan claras.", created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: "c2", author_name: "Lucas M.", content: "Lo del acompañamiento vs. información me hizo click. Leí mil libros y seguí igual. Creo que ya entendí por qué.", created_at: new Date(Date.now() - 86400000).toISOString() },
  ],
  "el-personaje-que-te-habla-mal-adentro-de-la-cabeza": [
    { id: "c3", author_name: "Valeria S.", content: "El Gustavo jajaja me mató. Pero en serio, nunca había pensado en ponerle nombre. Lo voy a probar esta semana.", created_at: new Date(Date.now() - 3600000 * 5).toISOString() },
  ],
};

export default function Comments({ postSlug }: Props) {
  const seed = SEED_COMMENTS[postSlug] ?? [];
  const [comments, setComments] = useState<Comment[]>(seed);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setLoading(true);

    const newComment: Comment = {
      id: `local-${Date.now()}`,
      author_name: name.trim(),
      content: text.trim(),
      created_at: new Date().toISOString(),
    };

    setComments((prev) => [...prev, newComment]);
    setName("");
    setText("");
    setSent(true);
    setLoading(false);
  };

  return (
    <section className="mt-16 pt-10 border-t border-border/40">
      <h2 className="font-serif text-2xl font-semibold mb-8 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-primary" />
        {comments.length > 0 ? `${comments.length} comentario${comments.length !== 1 ? "s" : ""}` : "Comentarios"}
      </h2>

      {/* Lista de comentarios */}
      {comments.length > 0 && (
        <div className="space-y-6 mb-10">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-4">
              <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground">{c.author_name}</span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(c.created_at), "d MMM, yyyy", { locale: es })}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Formulario */}
      {sent ? (
        <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            ¡Gracias por comentar! Tu mensaje ya aparece arriba.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-card border border-border/50 p-6 space-y-4">
          <p className="text-sm text-muted-foreground">¿Qué te llevás de este artículo?</p>
          <input
            type="text"
            placeholder="Tu nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
            className="w-full bg-background border border-border/60 rounded-xl px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 transition-colors"
          />
          <textarea
            placeholder="Escribí tu comentario..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={1000}
            required
            className="w-full bg-background border border-border/60 rounded-xl px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 transition-colors resize-none"
          />
          <button
            type="submit"
            disabled={loading || !name.trim() || !text.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-smooth shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {loading ? "Enviando..." : "Comentar"}
          </button>
        </form>
      )}
    </section>
  );
}
