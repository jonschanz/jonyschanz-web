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
  now() - interval '3 days'
);

-- Agregar cover a primer artículo también
update posts
set cover_url = '/images/coaching-session.png'
where slug = 'beneficios-de-tener-un-coach';
