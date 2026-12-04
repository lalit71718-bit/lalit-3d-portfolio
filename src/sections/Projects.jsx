import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import ProjectShot from '../components/ProjectShot';
import { projects } from '../data/content';
import { useFinePointer } from '../hooks/useMedia';

const ProjectStage = lazy(() => import('../three/ProjectStage'));
const ProjectModal = lazy(() => import('../components/ProjectModal'));

const CORNERS = ['top-0 left-0 border-t border-l', 'top-0 right-0 border-t border-r', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r'];

function Exhibit({ project, flip, paused, onOpen }) {
  const [hover, setHover] = useState(false);
  const fine = useFinePointer();
  const on = hover || !fine;

  return (
    <article
      id={`project-${project.id}`}
      className="relative grid grid-cols-1 items-center gap-2 py-12 lg:min-h-[88svh] lg:grid-cols-12 lg:gap-8"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHover(false)}
      aria-labelledby={`${project.id}-title`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 font-display text-[clamp(8rem,24vw,22rem)] leading-none font-bold text-transparent transition-all duration-700 ${flip ? 'left-0' : 'right-0'}`}
        style={{ WebkitTextStroke: `1px ${hover ? project.accent + '55' : '#8b98ac1c'}` }}
      >
        {project.index}
      </div>

      {/* 3D stage: frameless, lit by the project's own accent */}
      <div className={`relative h-[50svh] min-h-80 lg:col-span-7 lg:h-[74svh] ${flip ? 'lg:order-2' : ''}`}>
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{ background: `radial-gradient(closest-side, ${project.accent}2e, transparent)`, opacity: hover ? 1 : 0.45 }}
        />
        <button
          type="button"
          onClick={() => onOpen(project)}
          data-cursor="View"
          aria-label={`Open ${project.name} presentation`}
          className="absolute inset-0 block w-full"
        >
          {!paused && (
            <Suspense fallback={null}>
              <ProjectStage project={project} active={hover} />
            </Suspense>
          )}
        </button>
        {CORNERS.map((c) => (
          <span
            key={c}
            aria-hidden="true"
            className={`pointer-events-none absolute h-6 w-6 transition-all duration-500 ${c} ${hover ? 'm-0 opacity-100' : 'm-5 opacity-40'}`}
            style={{ borderColor: project.accent }}
          />
        ))}
      </div>

      <Reveal className={`relative lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
        <div className="eyebrow flex items-center gap-3" style={{ color: project.accent }}>
          <span>{project.index}</span>
          <span className="h-px transition-all duration-500" style={{ width: hover ? 56 : 24, background: project.accent }} />
          <span>{project.kind}</span>
        </div>
        <h3 id={`${project.id}-title`} className="mt-4 font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-none font-semibold tracking-[-0.035em]">
          {project.name}
        </h3>

        <motion.p className="mt-5 max-w-lg leading-relaxed text-steel" initial={false} animate={{ color: on ? '#c3cfe0' : '#8b98ac' }}>
          {project.description}
        </motion.p>

        <ul className="mt-5 flex min-h-9 flex-wrap gap-2">
          {project.focus.map((f, i) => (
            <motion.li
              key={f}
              className="glass rounded-full px-3 py-1.5 text-xs"
              initial={false}
              animate={{ opacity: on ? 1 : 0, y: on ? 0 : 10 }}
              transition={{ delay: on ? i * 0.06 : 0 }}
            >
              {f}
            </motion.li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-full border px-6 py-3.5 text-sm font-semibold transition-all duration-500"
            style={{
              borderColor: project.accent,
              background: on ? project.accent : 'transparent',
              color: on ? '#05070a' : '#e9eff8',
              boxShadow: hover ? `0 0 40px -8px ${project.accent}` : 'none',
            }}
          >
            {project.linkLabel}
            <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button onClick={() => onOpen(project)} className="glass flex items-center gap-2.5 rounded-full px-5 py-3.5 text-sm hover:border-white/30">
            <Maximize2 className="h-3.5 w-3.5" /> Details
          </button>
        </div>

        <ProjectShot project={project} className="mt-8 max-w-sm" />
      </Reveal>
    </article>
  );
}

export default function Projects() {
  const [selected, setSelected] = useState(null);

  return (
    <section id="projects" tabIndex={-1} className="relative" aria-labelledby="projects-title">
      <div className="shell pt-12">
        <SectionHeader code="01 / Engineering work" title="The project gallery." id="projects-title">
          Four builds, four exhibits. Hover to wake each one up, open it for the full presentation, or go straight to the project.
        </SectionHeader>

        <nav aria-label="Projects" className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 md:grid-cols-4">
          {projects.map((p) => (
            <button key={p.id} onClick={() => setSelected(p)} className="group bg-graphite px-5 py-4 text-left transition hover:bg-[#111826]">
              <span className="font-mono text-[0.65rem]" style={{ color: p.accent }}>{p.index}</span>
              <span className="mt-1 flex items-center justify-between font-display text-base">
                {p.name}
                <Maximize2 className="h-3.5 w-3.5 text-steel opacity-0 transition group-hover:opacity-100" />
              </span>
            </button>
          ))}
        </nav>

        <div className="divide-y divide-white/5">
          {projects.map((p, i) => (
            <Exhibit key={p.id} project={p} flip={i % 2 === 1} paused={!!selected} onOpen={setSelected} />
          ))}
        </div>
      </div>

      <Suspense fallback={null}>
        <AnimatePresence>
          {selected && <ProjectModal key="modal" project={selected} onSelect={setSelected} onClose={() => setSelected(null)} />}
        </AnimatePresence>
      </Suspense>
    </section>
  );
}
