import { useEffect } from "react";

/**
 * Observes elements with [data-reveal] and adds `is-visible`
 * when they enter the viewport, triggering a smooth fade-up.
 * Re-scans the DOM when new elements are added (e.g. lazy-loaded sections).
 *
 * Performance: rescans are batched via requestIdleCallback / rAF to avoid
 * forced reflows when many DOM mutations happen in quick succession
 * (lazy-loaded sections, intersection-driven class changes, etc.).
 */
export const useScrollReveal = () => {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Cross-browser idle scheduler with rAF fallback.
    const scheduleIdle = (cb: () => void) => {
      const w = window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof w.requestIdleCallback === "function") {
        w.requestIdleCallback(cb, { timeout: 200 });
      } else {
        requestAnimationFrame(() => requestAnimationFrame(cb));
      }
    };

    if (prefersReduced) {
      let scheduled = false;
      const apply = () => {
        scheduled = false;
        document
          .querySelectorAll<HTMLElement>("[data-reveal]")
          .forEach((el) => el.classList.add("is-visible"));
      };
      const schedule = () => {
        if (scheduled) return;
        scheduled = true;
        scheduleIdle(apply);
      };
      schedule();
      const mo = new MutationObserver(schedule);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -5% 0px" }
    );

    const observed = new WeakSet<Element>();
    let scheduled = false;
    const observeNew = () => {
      scheduled = false;
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };
    const scheduleObserveNew = () => {
      if (scheduled) return;
      scheduled = true;
      scheduleIdle(observeNew);
    };

    scheduleObserveNew();
    const mo = new MutationObserver(scheduleObserveNew);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
    };
  }, []);
};
