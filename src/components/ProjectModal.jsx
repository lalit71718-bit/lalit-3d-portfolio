import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Move3d, X } from 'lucide-react';
import { OrbitControls } from '@react-three/drei';
import SceneCanvas from '../three/SceneCanvas';
import ProjectShot from './ProjectShot';
import ProjectScene from '../three/ProjectScene';
import { lockScroll, unlockScroll } from '../hooks/scroll';
import { useFinePointer } from '../hooks/useMedia';
import { projects } from '../data/content';

export default function ProjectModal({ project, onClose, onSelect }) {
  const panel = useRef(null);
  const fine = useFinePointer();
  const i = projects.findIndex((p) => p.id === project.id);
  const step = (d) => onSelect(projects[(i + d + projects.length) % projects.length]);

  useEffect(() => {
    const previous = document.activeElement;
    const root = document.getElementById('root');
    lockScroll();
    root.inert = true;
    panel.current?.focus();
    return () => {
      unlockScroll();
      root.inert = false;
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key !== 'Tab') return;
    const items = panel.current.querySelectorAll('a[href],button');
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <motion.div
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onKeyDown={onKeyDown}
      data-lenis-prevent
      className="fixed inset-0 z-[60] overflow-y-auto bg-void/97 outline-none backdrop-blur-xl"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ clipPath: 'circle(0% at 50% 50%)' }}
      transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="grid-floor pointer-events-none fixed inset-0" />
      <div className="relative grid min-h-full grid-cols-1 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative h-[46svh] lg:sticky lg:top-0 lg:h-svh">
          <div className="absolute inset-0" style={{ background: `radial-gradient(closest-side, ${project.accent}26, transparent)` }} />
          <SceneCanvas key={project.id} className="absolute inset-0" camera={{ position: [0, 1.3, 8.8], fov: 40 }} label={project.exhibit}>
            <ProjectScene id={project.id} accent={project.accent} active />
            {fine && <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.7} maxPolarAngle={2} />}
          </SceneCanvas>
          <p className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 px-6 text-center font-mono text-[0.62rem] tracking-[0.2em] text-steel uppercase">
            {fine && <Move3d className="h-3.5 w-3.5" />}
            {fine ? 'Drag to orbit · ' : ''}Conceptual 3D exhibit, not product UI
          </p>
        </div>

        <motion.div
          key={project.id}
          className="flex flex-col justify-center px-6 py-14 md:px-12 lg:border-l lg:border-white/5 lg:py-24"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="eyebrow" style={{ color: project.accent }}>Project {project.index} · {project.kind}</div>
          <h3 id="modal-title" className="headline metal-text mt-4 pb-2">{project.name}</h3>
          <p className="mt-6 text-lg leading-relaxed text-ice/85">{project.description}</p>

          <ProjectShot project={project} className="mt-8" />

          <h4 className="eyebrow mt-10 !text-steel">Focus areas</h4>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.focus.map((f) => (
              <li key={f} className="glass rounded-full px-4 py-2 text-sm">{f}</li>
            ))}
          </ul>

          <h4 className="eyebrow mt-10 !text-steel">About this exhibit</h4>
          <p className="mt-3 text-sm leading-relaxed text-steel">{project.exhibit}</p>

          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="group mt-10 flex items-center justify-between gap-4 rounded-2xl border border-white/10 p-5 transition hover:border-white/30"
            style={{ background: `linear-gradient(110deg, ${project.accent}30, transparent 70%)` }}
          >
            <span>
              <span className="block font-display text-xl">{project.linkLabel}</span>
              <span className="mt-1 block font-mono text-xs break-all text-steel">{project.host}</span>
            </span>
            <ArrowUpRight className="h-6 w-6 shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
          </a>

          <div className="mt-8 flex items-center justify-between font-mono text-xs text-steel">
            <button onClick={() => step(-1)} className="flex items-center gap-2 py-2 hover:text-ice"><ArrowLeft className="h-4 w-4" /> Previous</button>
            <span>{project.index} / 0{projects.length}</span>
            <button onClick={() => step(1)} className="flex items-center gap-2 py-2 hover:text-ice">Next <ArrowRight className="h-4 w-4" /></button>
          </div>
        </motion.div>
      </div>
      <button onClick={onClose} aria-label="Close project" className="glass fixed top-4 right-4 z-10 rounded-full p-3 hover:bg-white/10">
        <X className="h-5 w-5" />
      </button>
    </motion.div>,
    document.body,
  );
}
