import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/** Scroll-driven "aperture" between sections: the rail opens while a scan head crosses. */
export default function SectionTransition({ code, label }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0.05, 0.5], [0, 1]);
  const head = useTransform(scrollYProgress, [0.1, 0.9], ['0%', '100%']);
  const drift = useTransform(scrollYProgress, [0, 1], [30, -30]);
  const opacity = useTransform(scrollYProgress, [0.1, 0.35, 0.65, 0.9], [0, 1, 1, 0]);

  return (
    <div ref={ref} className="relative flex h-40 items-center overflow-hidden md:h-56" aria-hidden="true">
      <div className="shell">
        <div className="relative">
          <motion.div className="h-px origin-center bg-gradient-to-r from-transparent via-electric/70 to-transparent" style={{ scaleX: scale }} />
          <motion.div className="absolute -top-8 h-16 w-px bg-gradient-to-b from-transparent via-cyan to-transparent" style={{ left: head, opacity }} />
        </div>
        <motion.div className="mt-4 flex justify-between px-8 font-mono text-[0.62rem] tracking-[0.35em] text-steel uppercase" style={{ x: drift, opacity }}>
          <span>{code}</span>
          <span>{label}</span>
        </motion.div>
        <div className="mt-3 flex justify-center gap-1">
          {Array.from({ length: 24 }, (_, i) => (
            <motion.span key={i} className="h-2 w-px bg-steel/40" style={{ scaleY: scale }} />
          ))}
        </div>
      </div>
    </div>
  );
}
