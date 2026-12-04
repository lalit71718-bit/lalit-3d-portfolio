import { useEffect, useState, useSyncExternalStore } from 'react';

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
export const useReducedMotionPref = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** `near`: close enough to mount. `visible`: actually on screen (render loop runs). */
export function useViewport(ref, margin = '300px') {
  const [state, setState] = useState({ near: false, visible: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const make = (key, rootMargin) => {
      const io = new IntersectionObserver(
        ([e]) => setState((s) => (s[key] === e.isIntersecting ? s : { ...s, [key]: e.isIntersecting })),
        { rootMargin },
      );
      io.observe(el);
      return io;
    };
    const a = make('near', margin);
    const b = make('visible', '0px');
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, [ref, margin]);

  return state;
}
