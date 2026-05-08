import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCachedCountryCode, getCountryCode } from "@/lib/geoLocation";

// Países que requieren consentimiento previo (GDPR/UK/EEA + Suiza).
const CONSENT_REQUIRED = new Set([
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV",
  "LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","GB","IS","LI","NO","CH",
]);

const STORAGE_KEY = "ie_cookie_consent_v1";

const CookieBannerEU = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
    } catch { /* noop */ }

    const evaluate = (code: string | null) => {
      if (code && CONSENT_REQUIRED.has(code)) setShow(true);
    };

    const cached = getCachedCountryCode();
    if (cached) {
      evaluate(cached);
      return;
    }
    void getCountryCode().then(evaluate);
  }, []);

  const persist = (decision: "accepted" | "rejected") => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ decision, ts: Date.now() }));
    } catch { /* noop */ }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-50">
      <div className="bg-card/95 backdrop-blur border border-border rounded-xl shadow-2xl p-5">
        <p className="text-sm text-foreground/90 leading-relaxed">
          Usamos cookies propias y de terceros (Meta Pixel) para medir y mejorar tu experiencia.
          Podés aceptarlas o seguir solo con las esenciales. Más info en nuestra{" "}
          <Link to="/privacidad" className="underline hover:text-primary">Política de Privacidad</Link>.
        </p>
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => persist("rejected")}
            className="flex-1 px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition"
          >
            Solo esenciales
          </button>
          <button
            onClick={() => persist("accepted")}
            className="flex-1 px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition font-medium"
          >
            Aceptar todo
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieBannerEU;
