import { lazy, Suspense, useState } from 'react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { exploringGroup, skillGroups } from '../data/content';
import { useFinePointer } from '../hooks/useMedia';

const SkillsUniverse = lazy(() => import('../three/SkillsUniverse'));
const all = [...skillGroups, exploringGroup];

export default function Skills() {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const fine = useFinePointer();
  const focus = hovered ?? selected;

  return (
    <section id="skills" tabIndex={-1} className="relative py-12" aria-labelledby="skills-title">
      <div className="shell">
        <SectionHeader code="03 / Capability map" title="The skills universe." id="skills-title">
          Solid nodes are technologies I have worked with. Wireframe nodes are technologies I want to explore.
        </SectionHeader>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter skill categories">
          {[{ id: null, label: 'Everything', color: '#16130f' }, ...all].map((g) => (
            <button
              key={g.label}
              onClick={() => setSelected(g.id)}
              onPointerEnter={() => fine && g.id && setHovered(g.id)}
              onPointerLeave={() => setHovered(null)}
              aria-pressed={selected === g.id}
              className={`flex items-center gap-2 rounded-md border px-4 py-2 text-xs transition ${selected === g.id ? 'border-accent bg-accent/15 text-ink' : 'border-ink/10 text-muted hover:text-ink'} ${g.id === 'exploring' ? 'border-dashed' : ''}`}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: g.color }} />
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-2 h-[62svh] min-h-96 md:h-[88svh]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,#fffbf3,transparent)]" />
        <Suspense fallback={null}>
          <SkillsUniverse focus={focus} />
        </Suspense>
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-6 font-mono text-[0.62rem] tracking-[0.2em] text-muted uppercase">
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-accent" /> Worked with</span>
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-dashed border-explore" /> Want to explore</span>
        </div>
      </div>

      <div className="shell mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g, i) => (
          <Reveal key={g.id} delay={(i % 3) * 0.08} className={`border-t py-6 transition-colors duration-500 ${focus === g.id ? 'border-accent' : 'border-ink/10'}`}>
            <h3 className="flex items-center justify-between gap-3 font-display text-lg">
              {g.label}
              <span className="font-mono text-[0.6rem] tracking-[0.2em] whitespace-nowrap text-muted uppercase">Worked with</span>
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s} className="glass rounded-lg px-3 py-1.5 text-sm">{s}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
      <div className="shell mt-6">
        <Reveal className={`rounded-lg border border-dashed p-6 transition-colors md:p-8 ${focus === 'exploring' ? 'border-explore' : 'border-explore/30'}`}>
          <h3 className="flex flex-wrap items-center justify-between gap-2 font-display text-lg">
            {exploringGroup.label}
            <span className="font-mono text-[0.6rem] tracking-[0.2em] text-explore uppercase">Learning interests, not yet claimed skills</span>
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {exploringGroup.items.map((s) => (
              <li key={s} className="rounded-lg border border-dashed border-explore/35 px-3 py-1.5 text-sm text-explore">{s}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
