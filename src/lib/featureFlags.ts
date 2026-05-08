// Feature flags centralizados.
// Cambiar acá para encender/apagar funcionalidades sin tocar componentes.

export const FEATURE_FLAGS = {
  // Si es false: los CTAs llevan directo al checkout de Hotmart sin pedir nombre/email.
  // Si es true: muestra el modal de captura de lead antes del checkout.
  // Test A/B: dejarlo en false durante un período y comparar ventas reales en Hotmart.
  LEAD_CAPTURE_MODAL_ENABLED: false,
} as const;

export const HOTMART_CHECKOUT_URL =
  "https://pay.hotmart.com/U101830668C?checkoutMode=2";
