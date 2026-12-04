// Tiny shared handle on the smooth-scroll instance so any component can drive it.
export const scroller = { lenis: null };

export function jumpTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (scroller.lenis) scroller.lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView();
  el.focus({ preventScroll: true });
}

export const lockScroll = () => {
  scroller.lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
};

export const unlockScroll = () => {
  document.documentElement.style.overflow = '';
  scroller.lenis?.start();
};
