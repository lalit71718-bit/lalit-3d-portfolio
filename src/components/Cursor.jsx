import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

export default function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const enabled = fine && !reduced;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.5 });
  const [mode, setMode] = useState({ active: false, label: '' });

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      const control = t?.closest('a,button,input,label');
      const labelled = t?.closest('[data-cursor]');
      // A real control nested inside a labelled area keeps the plain "active" ring.
      const nested = control && labelled && control !== labelled && labelled.contains(control);
      const label = labelled && !nested ? labelled.dataset.cursor : '';
      const active = !!(control || labelled);
      setMode((m) => (m.active === active && m.label === label ? m : { active, label }));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = mode.label ? 76 : mode.active ? 52 : 30;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      <motion.div className="absolute top-0 left-0" style={{ x: rx, y: ry }}>
        <motion.div
          className="flex items-center justify-center rounded-full border border-cyan/60 font-mono text-[0.6rem] tracking-[0.2em] text-ice uppercase"
          animate={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, backgroundColor: mode.label ? 'rgba(59,139,255,0.28)' : 'rgba(59,139,255,0)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          {mode.label}
        </motion.div>
      </motion.div>
      <motion.div className="absolute top-0 left-0" style={{ x, y }}>
        {!mode.label && <div className="-mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-ice" />}
      </motion.div>
    </div>
  );
}
