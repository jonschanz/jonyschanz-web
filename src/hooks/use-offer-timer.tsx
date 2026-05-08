import { useEffect, useState } from "react";

const STORAGE_KEY = "offer_timer_end";
const DURATION_MS = 15 * 60 * 1000; // 15 minutos

const getEndTime = () => {
  if (typeof window === "undefined") return Date.now() + DURATION_MS;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      const end = parseInt(stored, 10);
      if (!Number.isNaN(end) && end > Date.now()) return end;
    }
    const end = Date.now() + DURATION_MS;
    window.sessionStorage.setItem(STORAGE_KEY, String(end));
    return end;
  } catch {
    return Date.now() + DURATION_MS;
  }
};

export const useOfferTimer = () => {
  const [remaining, setRemaining] = useState<number>(() => {
    if (typeof window === "undefined") return DURATION_MS;
    return Math.max(0, getEndTime() - Date.now());
  });

  useEffect(() => {
    const end = getEndTime();
    const tick = () => setRemaining(Math.max(0, end - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return { remaining, minutes, seconds, formatted, expired: remaining <= 0 };
};
