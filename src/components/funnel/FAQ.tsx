import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "¿Cuánto tiempo tengo para completar el curso?",
    a: "Tienes acceso de por vida. Puedes avanzar a tu ritmo y volver a las lecciones cuantas veces necesites.",
  },
  {
    q: "¿Necesito conocimientos previos en PNL o psicología?",
    a: "Para nada. El curso está diseñado para personas sin ninguna formación previa. Empezamos desde lo más básico y avanzamos con claridad.",
  },
  {
    q: "¿Realmente es solo $24? ¿Cuál es la trampa?",
    a: "No hay trampa. Es una oferta de lanzamiento limitada. Nuestra misión es democratizar el acceso a estas herramientas. El precio regular es $454.",
  },
  {
    q: "¿Cómo funciona la garantía de 15 días?",
    a: "Si en 15 días no estás 100% satisfecho, te devolvemos tu dinero sin preguntas. Solo escríbenos y procesamos el reembolso.",
  },
  {
    q: "¿En qué formato está el contenido?",
    a: "Videos HD organizados en 19 módulos, cuaderno de ejercicios PDF descargable, audios de meditación y acceso a la comunidad privada.",
  },
  {
    q: "¿Cómo y dónde se realiza la compra?",
    a: "La compra se realiza a través de Hotmart, la plataforma de cursos online más grande del mundo. Es 100% privada y segura: tus datos están protegidos y el acceso al curso es inmediato tras el pago.",
  },
];

const FAQ = () => {
  return (
    <section className="py-14 md:py-20 pt-[25px] pb-[25px]">
      <div className="container max-w-3xl">
        <div className="text-center mb-16 space-y-4">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">Dudas frecuentes</div>
          <h2 className="font-serif text-3xl md:text-5xl leading-tight">
            Resolvemos tus <span className="italic text-gradient-crimson pb-[5px]">preguntas</span>
          </h2>
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border border-border/50 rounded-2xl px-6 bg-gradient-card data-[state=open]:border-primary/40 transition-smooth"
            >
              <AccordionTrigger className="text-left font-serif text-lg hover:no-underline py-5">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQ;
