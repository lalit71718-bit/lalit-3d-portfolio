import { AnimatePresence, motion } from 'framer-motion';

/** Shutter transition used when jumping between sections from the navigation. */
export default function Warp({ target, label }) {
  return (
    <AnimatePresence>
      {target && (
        <motion.div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true" exit={{ opacity: 1, transition: { duration: 0.75 } }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-y-0 border-r border-electric/25 bg-graphite"
              style={{ left: `${i * 20}%`, width: '20.2%' }}
              initial={{ scaleY: 0, originY: 0 }}
              animate={{ scaleY: 1, originY: 0 }}
              exit={{ scaleY: 0, originY: 1 }}
              transition={{ duration: 0.38, delay: i * 0.045, ease: [0.76, 0, 0.24, 1] }}
            />
          ))}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, letterSpacing: '0.2em' }}
            animate={{ opacity: 1, letterSpacing: '0.5em', transition: { delay: 0.22, duration: 0.4 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <span className="eyebrow !text-sm !tracking-[inherit]">{label}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
