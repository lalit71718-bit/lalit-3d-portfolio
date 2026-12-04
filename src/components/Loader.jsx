import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const STAGES = [
  [0, 'Powering up laboratory'],
  [25, 'Loading geometry'],
  [50, 'Calibrating joints'],
  [75, 'Igniting robotic core'],
  [100, 'System online'],
];

/**
 * Boot sequence. The counter eases toward 90 while real assets (fonts + the 3D
 * chunk) load, and only completes once they have resolved.
 */
export default function Loader({ ready, onDone }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      setProgress((p) => {
        const timeCap = Math.min(100, ((now - start) / 2100) * 100);
        const cap = ready ? timeCap : Math.min(timeCap, 90);
        return Math.max(p, cap);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Background tabs pause rAF; never let the loader trap the visitor.
    const failsafe = setTimeout(() => setProgress(100), 7000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
    };
  }, [ready]);

  useEffect(() => {
    if (progress < 100) return;
    const t = setTimeout(onDone, 380);
    return () => clearTimeout(t);
  }, [progress, onDone]);

  const stage = [...STAGES].reverse().find(([at]) => progress >= at)[1];
  const curtain = { duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.15 };

  return (
    <motion.div className="fixed inset-0 z-[90]" exit={{ opacity: 1, transition: { duration: 1.1 } }} role="status" aria-label="Loading portfolio">
      <motion.div className="absolute inset-x-0 top-0 h-1/2 border-b border-signal/20 bg-paper" exit={{ y: '-101%', transition: curtain }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-paper" exit={{ y: '101%', transition: curtain }} />
      <motion.div className="absolute inset-0 flex flex-col items-center justify-center" exit={{ opacity: 0, scale: 1.15, transition: { duration: 0.35 } }}>
        <svg viewBox="0 0 200 200" className="h-44 w-44" aria-hidden="true">
          <circle cx="100" cy="100" r="92" fill="none" stroke="#cfc5b2" />
          <circle
            cx="100" cy="100" r="92" fill="none" stroke="#cc3f08" strokeWidth="1.5"
            strokeDasharray={578} strokeDashoffset={578 * (1 - progress / 100)}
            transform="rotate(-90 100 100)"
          />
          <g style={{ transformOrigin: '100px 100px', animation: 'spin-slow 6s linear infinite' }}>
            <circle cx="100" cy="100" r="74" fill="none" stroke="#ff5a1f" strokeOpacity="0.7" strokeDasharray="60 22 8 22" />
          </g>
          <g style={{ transformOrigin: '100px 100px', animation: 'spin-slow 3.5s linear infinite reverse' }}>
            <circle cx="100" cy="100" r="56" fill="none" stroke="#6d665a" strokeOpacity="0.6" strokeWidth="5" strokeDasharray="2 9" />
          </g>
          <circle cx="100" cy="100" r={8 + progress / 6} fill="#ff5a1f" opacity={0.15 + progress / 400} />
          <circle cx="100" cy="100" r="7" fill="#16130f" />
        </svg>
        <div className="metal-text mt-8 font-display text-5xl font-light tabular-nums">{String(Math.floor(progress)).padStart(3, '0')}</div>
        <div className="eyebrow mt-4">{stage}</div>
        <div className="mt-10 font-mono text-[0.65rem] tracking-[0.4em] text-muted">LALIT KUMAR SINGH</div>
        <button onClick={onDone} className="absolute bottom-8 font-mono text-[0.65rem] tracking-[0.3em] text-muted uppercase transition hover:text-ink">
          Skip intro
        </button>
      </motion.div>
    </motion.div>
  );
}
