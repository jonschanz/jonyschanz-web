import { useQuery } from "@tanstack/react-query";

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_url: string | null;
  tags: string[] | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

const STATIC_POSTS: Post[] = [
  {
    id: "1",
    title: "Por qué tener un coach puede ser la mejor decisión de tu vida",
    slug: "beneficios-de-tener-un-coach",
    excerpt: "Podés leer todos los libros de autoayuda del mundo y aun así seguir dando vueltas en el mismo punto. No es falta de información. El problema es otro.",
    cover_url: "/images/coaching-session.png",
    tags: ["life coaching", "autoconocimiento", "crecimiento personal", "PNL", "mindset"],
    published: true,
    published_at: new Date(Date.now() - 86400000).toISOString(),
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    content: `<p>Cuando empezás a buscar respuestas, nadie te dice lo que realmente pasa. Leés libros, ves videos, seguís cuentas de motivación, y aun así seguís dando vueltas en el mismo punto. Semanas, meses, a veces años.</p>

<p>No es falta de información. El problema es que el conocimiento sin acompañamiento no alcanza. Sin alguien que te ayude a aplicarlo en tu vida, en tu historia, en tus miedos específicos, todo queda en teoría.</p>

<p>Ahí entra un coach.</p>

<h2>¿Qué hace un coach que no hace un libro?</h2>

<p>No te da respuestas. Te hace las preguntas que vos nunca te hiciste.</p>

<p>He visto personas que llegan a una sesión convencidas de que su problema es el trabajo, la pareja, el dinero. Y a los veinte minutos de conversación real aparece algo que venían cargando desde hace quince años y nunca habían nombrado. Eso no pasa solo leyendo.</p>

<p>Cuando trabajás con un coach, empezás a escucharte distinto. Las creencias que traías como "así soy yo" o "esto es lo máximo que puedo lograr" empiezan a aflojarse. No porque el coach sea mágico, sino porque hay alguien del otro lado que te ve, que te escucha de verdad, y que no va a dejarte escapar con tus propias excusas. Y eso, créeme, cuesta más de lo que parece al principio.</p>

<h2>Lo que realmente pasa en el proceso</h2>

<p>La mayoría de las personas no saben bien qué quieren. Saben lo que no quieren, lo que les duele, lo que las cansa. Pero articular una visión propia, con palabras propias, es más difícil de lo que parece.</p>

<p>Un coach te ayuda a despejar ese ruido. A encontrar esa voz interna que, entre tanto quilombo cotidiano, se fue apagando.</p>

<p>También pasa algo con la responsabilidad. Tenés a alguien que cada semana te pregunta: ¿lo hiciste? ¿Avanzaste? No desde un lugar de presión, sino desde algo más parecido a "yo creo en vos más de lo que vos creés en vos mismo ahora mismo." Eso es raro de encontrar.</p>

<p>El trabajo no es solo hablar de sentimientos. Es estrategia. Es PNL. Es neurociencia aplicada para entender cómo funciona tu mente y usarla a tu favor en lugar de pelear contra ella todo el día.</p>

<p>¿Cuántos años llevas pensando en ese cambio que nunca termina de pasar? Conozco personas que viven diez, quince años dando vueltas alrededor de la misma herida. El proceso de coaching te saca de ahí. No de un día para el otro, pero sí de manera real y sostenida.</p>

<p>El beneficio del que menos se habla, y el que más transforma: empezás a entender por qué hacés lo que hacés. Por qué reaccionás como reaccionás. Por qué elegís lo que elegís. Ese autoconocimiento no tiene precio, en serio.</p>

<h2>¿Para quién es esto?</h2>

<p>No hace falta estar en crisis. Muchas de las personas más lúcidas que conozco trabajan con un coach. No porque estén rotas, sino porque entienden que crecer solo tiene un techo.</p>

<p>El coaching es para vos si sentís que algo tiene que cambiar pero no sabés por dónde empezar. Si estás en una transición y necesitás claridad. Si tenés metas pero algo interno siempre te frena. Si querés entender, de verdad, quién sos y para qué estás acá.</p>

<p>Invertir en un coach es invertir en la única persona que va a estar con vos en cada decisión y en cada momento difícil. Si algo de lo que leíste te movió, probablemente ya tenés la respuesta.</p>`,
  },
  {
    id: "4",
    title: "La diferencia entre sentir y reaccionar",
    slug: "la-diferencia-entre-sentir-y-reaccionar",
    excerpt: "Entre lo que te pasa y lo que hacés con eso, hay un espacio. Viktor Frankl lo descubrió en Auschwitz. Vos lo podés entrenar en una discusión de pareja.",
    cover_url: "/images/sentir-y-reaccionar.png",
    tags: ["inteligencia emocional", "emociones", "Viktor Frankl", "Goleman", "autoconocimiento"],
    published: true,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    content: `<p>Viktor Frankl sobrevivió Auschwitz. Perdió a su esposa, a sus padres, a su hermano. Lo perdió todo salvo una cosa: la capacidad de elegir su respuesta ante lo que le pasaba.</p>

<p>De esa experiencia sacó algo que cambió la psicología moderna: entre el estímulo y la respuesta existe un espacio. Y en ese espacio está nuestra libertad.</p>

<p>Leí eso hace años y lo entendí con la cabeza. Después lo empecé a entender con el cuerpo, que es completamente distinto.</p>

<h2>Lo que le pasa al cerebro</h2>

<p>La mayoría vivimos sin ese espacio.</p>

<p>Alguien dice algo y ya estamos respondiendo. Algo sale mal y ya estamos en catástrofe. Alguien nos mira distinto en el trabajo y ya construimos toda una historia: el despido, la humillación, el fracaso, todo en tres segundos antes de que la persona termine la frase.</p>

<p>No es un defecto de carácter. Es biología.</p>

<p>Goleman lo explica en La Inteligencia Emocional: la amígdala procesa las emociones mucho más rápido que la corteza prefrontal, la parte que razona. En milisegundos, el cuerpo ya está en acción. La conciencia llega después, a limpiar el desastre.</p>

<p>Lo llama el "secuestro amigdalar". Antes de que puedas pensar, ya reaccionaste.</p>

<p>¿Lo reconocés? Dijiste algo que no querías decir. Mandaste ese mensaje. Tomaste esa decisión que a las dos horas ya te arrepentiste.</p>

<h2>Sentir no es el problema</h2>

<p>Las emociones aparecen y está bien que aparezcan. El problema no es sentir, es lo que pasa en el segundo después.</p>

<p>Cuando alguien te critica y de inmediato te defendés o atacás, no estás respondiendo a lo que dijo. Estás respondiendo al miedo a no ser suficiente, a algo viejo que esa situación tocó sin que lo vieras venir.</p>

<p>La emoción es real. La interpretación que hacés de ella casi siempre tiene más que ver con tu historia que con lo que está pasando ahora mismo.</p>

<h2>El espacio del que hablaba Frankl</h2>

<p>No es grande. No requiere años de meditación ni retiros en el Himalaya. Es un segundo, a veces menos.</p>

<p>Es el momento en que, antes de seguir el impulso automático, te preguntás: ¿qué está pasando adentro mío ahora?</p>

<p>Cuando trabajo esto en sesión, lo primero que aparece es sorpresa. La mayoría nunca se hicieron esa pregunta. La emoción llegaba y la acción la seguía sin pausa, como dos vagones de tren enganchados.</p>

<p>Ese segundo no es reprimir lo que sentís. Es darle lugar antes de que se convierta en algo que después lamentás.</p>

<p>Hay un primer paso que parece tonto pero funciona: nombrar lo que sentís con precisión. No "estoy mal". ¿Triste? ¿Frustrado? ¿Asustado? ¿Avergonzado? Cuando etiquetás una emoción con precisión, la actividad en la amígdala baja. Neurociencia básica.</p>

<p>Después viene la pregunta de dónde viene realmente. Casi nunca una emoción intensa es solo sobre lo que está pasando ahora. Hay algo debajo que esta situación activó.</p>

<p>Y desde ese lugar podés elegir cómo responder. No desde el impulso del primer segundo.</p>

<h2>Una última cosa sobre Frankl</h2>

<p>Lo que me sigue moviendo de él no es la idea. Es que la vivió en las peores condiciones que puede vivir un ser humano.</p>

<p>Sin comida, sin familia, sin libertad física, encontró algo que nadie le podía quitar: cómo elegía responder a lo que le pasaba.</p>

<p>Si alguien pudo hacer eso en Auschwitz, creo que vos y yo podemos hacerlo en una discusión de pareja o en una reunión que se pone difícil. No digo que sea sencillo. Ese espacio cuesta ganarlo. Pero existe, y eso ya es bastante.</p>`,
  },
  {
    id: "3",
    title: "Lo que Dios, el universo y la ciencia están diciendo sobre lo mismo",
    slug: "dios-universo-y-ciencia-dicen-lo-mismo",
    excerpt: "Durante mucho tiempo estuve parado entre dos mundos que no se llevaban bien. En algún punto me di cuenta de que estaban describiendo lo mismo, con palabras distintas, pero llegando al mismo cuarto.",
    cover_url: "/images/dios-universo-ciencia.png",
    tags: ["espiritualidad", "Hawkins", "consciencia", "amor", "neurociencia", "Dios"],
    published: true,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    content: `<p>Durante mucho tiempo estuve parado entre dos mundos que no se llevaban bien.</p>

<p>Por un lado, la espiritualidad: Dios, el amor incondicional, la consciencia. Por el otro, la psicología y la neurociencia: creencias, cortisol, comportamiento. Me parecía que si tomabas uno en serio, el otro quedaba afuera. Como si fueran incompatibles por definición.</p>

<p>Lo que me sacudió, en algún punto del camino, fue darme cuenta de que estaban describiendo lo mismo. Con palabras distintas, desde puertas distintas, pero llegando al mismo cuarto.</p>

<h2>Hawkins</h2>

<p>David Hawkins fue psiquiatra e investigador. También, con los años, algo parecido a un místico. Pasó décadas estudiando los niveles de consciencia humana y llegó a algo que suena simple pero no lo es: la fuerza debilita, el poder fortalece.</p>

<p>No hablo del poder del ego, el que controla y manipula. Hablo del Poder que viene de estar alineado con algo más grande que uno mismo.</p>

<p>En su escala de consciencia, emociones como el miedo, la culpa y la vergüenza consumen energía. Achican la percepción. Cuando uno se mueve hacia el coraje, la aceptación, el amor, el cuerpo responde distinto. La vida responde distinto.</p>

<p>Lo que encontró, una y otra vez, fue que hay un campo de consciencia que nos contiene a todos. Algo que las tradiciones espirituales llaman Dios, el Tao, la Fuente. No como figura religiosa. Como una realidad que existe y que se puede experimentar, aunque la ciencia todavía no sepa bien cómo nombrarlo.</p>

<h2>Un Curso de Milagros</h2>

<p>Un Curso de Milagros no es un libro de religión, aunque su origen suene extraño: fue dictado, según dice, por la voz de Cristo. Podés leerlo completamente al margen de eso.</p>

<p>Lo que plantea es esto: hay dos estados posibles, amor y miedo, y todo lo demás es una variante de uno de los dos. La ira, la ansiedad, el resentimiento, son formas del miedo. La gratitud, la compasión, la paz, son formas del amor.</p>

<p>Y agrega algo que me tardó en entrar: el miedo es una ilusión. Lo único real es el amor. El mundo que percibimos está moldeado por el estado interno desde el que lo miramos.</p>

<blockquote><p>"Los milagros ocurren naturalmente como expresiones de amor. El verdadero milagro es el amor que los inspira."</p></blockquote>

<p>Cuando leí eso, algo se acomodó. No porque lo entendí con la cabeza. Sino porque empecé a notar que cuando actuaba desde el miedo, todo se complicaba. Cuando actuaba desde algo más parecido al amor, las cosas se abrían. No siempre. Pero con una frecuencia que ya no podía ignorar.</p>

<h2>Lo que dice la neurociencia</h2>

<p>Joe Dispenza lleva años estudiando cómo el pensamiento afecta al cuerpo. Lo que muestra es bastante directo: el cerebro no distingue bien entre lo que imagina con intensidad y lo que vive en la realidad.</p>

<p>Si vivís en miedo crónico, el cuerpo produce cortisol sostenido. El sistema inmune baja. La percepción se estrecha. Ves menos opciones, no porque no existan, sino porque tu estado no te deja verlas.</p>

<p>Cuando pasás a estados de gratitud o asombro, la química cambia. El cerebro genera nuevas conexiones. Hawkins lo llama campos de consciencia. Un Curso de Milagros lo llama el Espíritu Santo. Dispenza lo llama la mente cuántica. No sé si son lo mismo. Pero señalan en la misma dirección, y eso me parece demasiada coincidencia para ignorar.</p>

<h2>¿Y entonces?</h2>

<p>No te cuento esto para que abandones la ciencia ni para que abraces ninguna religión. Te lo cuento porque viví mucho tiempo con la idea de que había que elegir entre la fe y la razón, y en algún punto me di cuenta de que esa división era el problema.</p>

<p>La pregunta que me parece más honesta no es si existe Dios. Es: ¿desde qué estado interno estoy viviendo? ¿Desde el miedo o desde el amor? ¿Desde la fuerza que agota o desde algo que simplemente fluye?</p>

<p>Esa pregunta, para mí, cambió todo.</p>`,
  },
  {
    id: "2",
    title: "El personaje que te habla mal adentro de la cabeza",
    slug: "el-personaje-que-te-habla-mal-adentro-de-la-cabeza",
    excerpt: "En tu cabeza vive alguien que claramente no te quiere bien. Aparece cuando te equivocás, cuando intentás algo nuevo, cuando alguien te mira raro. No descansa. Y lo peor es que habla con tu propia voz.",
    cover_url: "/images/critico-interno.png",
    tags: ["PNL", "crítico interno", "autoconocimiento", "inteligencia emocional", "herramientas prácticas"],
    published: true,
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    content: `<p>En tu cabeza vive alguien que claramente no te quiere bien.</p>

<p>No sé si lo notaste, pero está ahí. Aparece cuando te equivocás ("¿cómo pudiste hacer eso?"), cuando intentás algo nuevo ("seguro que te va a salir mal"), cuando alguien te mira raro en el subte ("obviamente algo hiciste"). No descansa. Y lo peor es que habla con tu propia voz.</p>

<p>En PNL lo llamamos el crítico interno. En psicología le dicen el superego. En espiritualidad, el ego. En la calle, lo llamarían de otra manera. Todos lo tenemos. No sos la excepción. La diferencia entre quienes crecen y quienes se quedan pegados no es que los primeros no tienen esa voz. Es que aprendieron a no obedecerle cada vez que habla.</p>

<h2>¿De dónde salió este tipo?</h2>

<p>Lo construyó el niño o la niña que fuiste, para protegerse.</p>

<p>En algún momento aprendiste que equivocarse traía consecuencias. Que mostrarte podía ser peligroso. Que era más seguro anticipar la crítica de afuera antes de que llegara. Entonces creaste un personaje interno que hace exactamente eso, todo el tiempo, sin que nadie se lo pida.</p>

<p>El problema es que ese guardián nunca creció. Sigue reaccionando como si tuvieras 8 años y tus padres estuvieran a punto de enojarse. Y vos, sin darte cuenta, le seguís creyendo.</p>

<h2>Cómo empezar a relacionarte diferente con él</h2>

<p>Lo primero es dejar de identificarte con esa voz. En lugar de "soy un desastre", empezás a observar: "hay algo adentro mío que dice que soy un desastre". No es lo mismo.</p>

<p>Cuando hacés este ejercicio con atención, te preguntás: ¿cómo suena esa voz? ¿Tiene edad? ¿Se parece a alguien? Muchas personas se dan cuenta de que suena exactamente como alguno de sus padres, o como un maestro, o como alguien que los hacía sentir pequeños de chicos.</p>

<p>Nombrarlo ayuda más de lo que parece. Ponele un nombre ridículo. "Ah, eso es el Gustavo." "Ahí está la Marta de nuevo." El humor crea distancia, y la distancia te saca del piloto automático de creerte todo lo que dice.</p>

<p>Después de nombrarlo, preguntate: ¿qué edad tiene Gustavo cuando aparece? ¿Qué estaba intentando proteger cuando apareció por primera vez?</p>

<p>En sesión, cuando alguien llega a esa pregunta de verdad, generalmente viene alguna emoción. Porque de repente esa voz no es un enemigo, es una parte herida de sí mismo que nunca recibió lo que necesitaba. Y eso cambia completamente cómo te relacionás con ella.</p>

<p>Tratar de silenciarla no funciona. Aplastarte con afirmaciones positivas tampoco. Lo que sí funciona es entender que esa parte de vos tenía una intención cuando apareció, y que hoy, con más recursos, podés decirle: gracias, ya no necesito que me protejas así.</p>

<p>Suena raro escrito. En vivo es otra cosa.</p>

<p>Esa voz no es vos. Y cuanto antes dejes de confundirla con tu verdad, más liviano se empieza a sentir todo.</p>`,
  },
];

export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: async () => STATIC_POSTS,
  });
}

export function usePost(slug: string) {
  return useQuery({
    queryKey: ["post", slug],
    queryFn: async () => {
      const post = STATIC_POSTS.find((p) => p.slug === slug);
      if (!post) throw new Error("Post no encontrado");
      return post;
    },
    enabled: !!slug,
  });
}
