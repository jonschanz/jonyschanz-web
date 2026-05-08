import { useCallback, useEffect, useState, ReactNode, lazy, Suspense } from "react";
import { LeadModalContext } from "@/components/funnel/LeadModalContext";
import { trackAddToCart, trackInitiateCheckout } from "@/lib/metaTracking";
import { trackButtonClick } from "@/lib/buttonTracking";
import { FEATURE_FLAGS, HOTMART_CHECKOUT_URL } from "@/lib/featureFlags";

// Lazy: el modal solo se monta cuando el usuario hace click en un CTA.
// Evita cargar @radix-ui/react-dialog en el bundle inicial.
const importLeadModal = () => import("@/components/funnel/LeadCaptureModal");
const LeadCaptureModal = lazy(importLeadModal);

// Precarga el chunk del modal apenas el navegador esté idle, así cuando
// el usuario hace click el código ya está en cache y abre instantáneo.
let preloaded = false;
const preloadLeadModal = () => {
  if (preloaded) return;
  preloaded = true;
  importLeadModal().catch(() => {
    preloaded = false;
  });
};

// Dispara el popup oficial de Hotmart (widget.min.js + clase hotmart-fb).
const openHotmartDirect = (source: string) => {
  trackInitiateCheckout({ currency: "USD" });
  trackButtonClick({
    buttonId: "direct_to_hotmart",
    buttonLabel: "Abrir popup Hotmart",
    location: source,
  });

  if (typeof document === "undefined") return;

  // El widget de Hotmart intercepta clicks sobre <a class="hotmart-fb hotmart__button-checkout">.
  const a = document.createElement("a");
  a.className = "hotmart-fb hotmart__button-checkout";
  a.href = HOTMART_CHECKOUT_URL;
  a.style.display = "none";
  // Importante: el widget lee el href del anchor; no usamos onclick.
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 200);
};

export const LeadModalProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [source, setSource] = useState<string>("cta");

  const modalEnabled = FEATURE_FLAGS.LEAD_CAPTURE_MODAL_ENABLED;

  useEffect(() => {
    if (!modalEnabled) return;
    if (typeof window === "undefined") return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(preloadLeadModal, { timeout: 2500 });
    } else {
      const t = window.setTimeout(preloadLeadModal, 1500);
      return () => window.clearTimeout(t);
    }
  }, [modalEnabled]);

  const open = useCallback((src?: string) => {
    const finalSource = src ?? "cta";

    // Si el modal está desactivado: ir directo a Hotmart.
    // Excepción: el exit-intent siempre debería seguir mostrando algo,
    // pero como ya es opcional lo enviamos directo también.
    if (!modalEnabled) {
      // Modal desactivado: el click va directo a Hotmart, así que solo
      // disparamos InitiateCheckout (dentro de openHotmartDirect) para evitar
      // duplicar eventos con AddToCart.
      openHotmartDirect(finalSource);
      return;
    }

    if (src) setSource(src);
    if (src !== "exit_intent") {
      trackAddToCart({ currency: "USD", source: src ?? "cta" });
    }
    setHasOpened(true);
    setIsOpen(true);
  }, [modalEnabled]);

  const handleManualDismiss = useCallback(() => {
    if (typeof window === "undefined" || source === "exit_intent") return;
    window.dispatchEvent(
      new CustomEvent("show-exit-intent", {
        detail: { reason: "lead-modal-dismissed", source },
      }),
    );
  }, [source]);

  return (
    <LeadModalContext.Provider value={{ open }}>
      {children}
      {modalEnabled && hasOpened && (
        <Suspense fallback={null}>
          <LeadCaptureModal
            open={isOpen}
            onOpenChange={setIsOpen}
            onManualDismiss={handleManualDismiss}
            source={source}
          />
        </Suspense>
      )}
    </LeadModalContext.Provider>
  );
};
