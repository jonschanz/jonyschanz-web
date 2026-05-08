import { Link } from "react-router-dom";

const Privacy = () => {
  return (
    <main className="min-h-screen bg-background py-16">
      <article className="container max-w-3xl prose prose-invert">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Volver al inicio</Link>
        <h1 className="font-serif text-4xl mt-6 mb-2">Política de Privacidad</h1>
        <p className="text-sm text-muted-foreground mb-8">Última actualización: {new Date().toLocaleDateString("es-AR")}</p>

        <section className="space-y-6 text-foreground/90 leading-relaxed">
          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">1. Quiénes somos</h2>
            <p>Este sitio es operado por Jony Schanz ("nosotros"), y ofrece el curso de Inteligencia Emocional. Si tenés consultas sobre tus datos podés escribirnos al email indicado en el pie de página.</p>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">2. Qué datos recolectamos</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Datos que nos das:</strong> nombre y email cuando completás el formulario para acceder al curso.</li>
              <li><strong>Datos técnicos automáticos:</strong> dirección IP (para detectar país), tipo de dispositivo, navegador, página de origen (referrer), y eventos de interacción (clicks en botones, activación de audio del video).</li>
              <li><strong>Identificadores publicitarios:</strong> cookies de Meta (Facebook/Instagram) para medir y optimizar nuestras campañas.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">3. Para qué los usamos</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Procesar tu compra y darte acceso al curso a través de Hotmart.</li>
              <li>Enviarte comunicaciones relacionadas con el producto.</li>
              <li>Medir el rendimiento de la página y optimizar nuestras campañas publicitarias en Meta Ads.</li>
              <li>Cumplir obligaciones legales y prevenir fraude.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">4. Cookies y tecnologías similares</h2>
            <p>Usamos cookies propias y de terceros para:</p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li><strong>Esenciales:</strong> mantener tu sesión y el funcionamiento del sitio.</li>
              <li><strong>Analíticas:</strong> entender cómo navegás (tiempo en página, secciones vistas).</li>
              <li><strong>Publicitarias:</strong> Meta Pixel para mostrarte anuncios relevantes y medir conversiones.</li>
            </ul>
            <p className="mt-3">Podés desactivar las cookies desde la configuración de tu navegador. En la Unión Europea / Reino Unido te mostramos un aviso para que aceptes o rechaces las cookies no esenciales antes de cargarlas.</p>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">5. Con quién compartimos tus datos</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Hotmart:</strong> procesamiento de pago y entrega del curso.</li>
              <li><strong>Meta (Facebook/Instagram):</strong> medición y optimización publicitaria mediante Conversions API.</li>
              <li><strong>Proveedores de infraestructura</strong> (hosting y base de datos) para almacenar la información de forma segura.</li>
            </ul>
            <p className="mt-3">No vendemos tus datos personales a terceros.</p>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">6. Tus derechos</h2>
            <p>Podés solicitar en cualquier momento: acceso a tus datos, rectificación, eliminación, oposición al tratamiento o portabilidad. Escribinos y respondemos dentro de los 30 días.</p>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">7. Conservación</h2>
            <p>Conservamos tus datos mientras sean necesarios para las finalidades descritas o por el plazo que exija la ley aplicable.</p>
          </div>

          <div>
            <h2 className="font-serif text-2xl mt-8 mb-3">8. Cambios a esta política</h2>
            <p>Podemos actualizar esta política. La fecha de la última actualización figura al inicio del documento.</p>
          </div>
        </section>
      </article>
    </main>
  );
};

export default Privacy;
