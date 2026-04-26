import { useRef, useCallback } from "react";

/**
 * Staggered entrance animation for dashboard cards.
 * Returns { setRef, trigger }.
 * - setRef(n) is a ref callback — assign to each card's ref prop.
 * - trigger() animates all registered elements with a 100ms stagger.
 */
export function useStaggeredReveal() {
  const refsMap = useRef<Map<number, HTMLDivElement>>(new Map());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const trigger = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];

    const entries = Array.from(refsMap.current.entries()).sort(
      ([a], [b]) => a - b
    );

    entries.forEach(([i, el]) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(30px)";
      const t = setTimeout(() => {
        el.style.transition = "opacity 0.45s ease, transform 0.45s ease";
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      }, 80 + i * 100);
      timers.current.push(t);
    });
  }, []);

  const setRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      if (el) refsMap.current.set(index, el);
      else refsMap.current.delete(index);
    },
    []
  );

  return { setRef, trigger };
}
