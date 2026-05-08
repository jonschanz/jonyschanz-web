-- ============================================================
-- PASO 1: Crear tabla posts
-- ============================================================
create table if not exists public.posts (
  id           uuid        primary key default gen_random_uuid(),
  title        text        not null,
  slug         text        not null unique,
  excerpt      text,
  content      text        not null default '',
  cover_url    text,
  tags         text[]      default '{}',
  published    boolean     not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy if not exists "Public can read published posts"
  on public.posts for select
  using (published = true);

create policy if not exists "Authenticated users can manage posts"
  on public.posts for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- PASO 2: Artículo 1 — Por qué tener un coach
-- ============================================================
insert into posts (title, slug, excerpt, content, cover_url, tags, published, published_at)
values (
  'Por qué tener un coach puede ser la mejor decisión de tu vida',
  'beneficios-de-tener-un-coach',
  'Podés leer todos los libros de autoayuda del mundo y aun así seguir dando vueltas en el mismo punto. No es falta de información. El problema es otro.',
  '<p>Cuando empezás a buscar respuestas, nadie te dice lo que realmente pasa. Leés libros, ves videos, seguís cuentas de motivación, y aun así seguís dando vueltas en el mismo punto. Semanas, meses, a veces años.</p>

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

<p>Invertir en un coach es invertir en la única persona que va a estar con vos en cada decisión y en cada momento difícil. Si algo de lo que leíste te movió, probablemente ya tenés la respuesta.</p>',
  '/images/coaching-session.png',
  array['life coaching', 'autoconocimiento', 'crecimiento personal', 'PNL', 'mindset'],
  true,
  now() - interval '1 day'
)
on conflict (slug) do nothing;

-- ============================================================
-- PASO 3: Artículo 2 — El crítico interno
-- ============================================================
insert into posts (title, slug, excerpt, content, cover_url, tags, published, published_at)
values (
  'El personaje que te habla mal adentro de la cabeza',
  'el-personaje-que-te-habla-mal-adentro-de-la-cabeza',
  'En tu cabeza vive alguien que claramente no te quiere bien. Aparece cuando te equivocás, cuando intentás algo nuevo, cuando alguien te mira raro. No descansa. Y lo peor es que habla con tu propia voz.',
  '<p>En tu cabeza vive alguien que claramente no te quiere bien.</p>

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

<p>Esa voz no es vos. Y cuanto antes dejes de confundirla con tu verdad, más liviano se empieza a sentir todo.</p>',
  '/images/critico-interno.png',
  array['PNL', 'crítico interno', 'autoconocimiento', 'inteligencia emocional', 'herramientas prácticas'],
  true,
  now()
)
on conflict (slug) do nothing;
