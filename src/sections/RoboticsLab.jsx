import { lazy, Suspense, useRef, useState } from 'react';
import { Crosshair, Grip, Hand, RefreshCw } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { roboticsInterests, roboticsIntro } from '../data/content';
import { HOME_POSE, JOINTS, clampJoint } from '../data/robot';
import { useFinePointer } from '../hooks/useMedia';

const LabScene = lazy(() => import('../three/LabScene'));

const MODES = [
  { id: 'track', label: 'Follow pointer', Icon: Crosshair },
  { id: 'auto', label: 'Auto sweep', Icon: RefreshCw },
  { id: 'manual', label: 'Manual joints', Icon: Hand },
];

export default function RoboticsLab() {
  const fine = useFinePointer();
  const [mode, setMode] = useState('track');
  const [grip, setGrip] = useState(false);
  const [manual, setManual] = useState(HOME_POSE);
  const readouts = useRef({});
  const sliders = useRef({});
  const pose = useRef({ ...HOME_POSE });

  /** Entering manual mode starts from wherever the arm currently is. */
  const snapshot = () => Object.fromEntries(JOINTS.map((j) => [j.key, Math.round(clampJoint(j.key, pose.current[j.key]))]));

  const selectMode = (id) => {
    if (id === 'manual' && mode !== 'manual') setManual(snapshot());
    setMode(id);
  };

  const drive = (key, value) => {
    const from = mode === 'manual' ? manual : snapshot();
    setManual({ ...from, [key]: value });
    setMode('manual');
  };

  return (
    <section id="robotics" tabIndex={-1} className="relative py-12" aria-labelledby="robotics-title">
      <div className="shell">
        <SectionHeader code="04 / Robotics lab" title="Beyond Software. Into Robotics." id="robotics-title">
          {roboticsIntro}
        </SectionHeader>
      </div>

      <div className="shell mt-12">
        <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-gradient-to-b from-[#0a0f18] to-[#030406]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
            <div className="flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.2em] text-steel uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />
              Browser simulation · inverse kinematics
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Robot arm controls">
              {MODES.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => selectMode(id)} aria-pressed={mode === id}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs transition ${mode === id ? 'border-cyan/60 bg-cyan/10 text-ice' : 'border-white/10 text-steel hover:text-ice'}`}>
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
              <button onClick={() => setGrip((g) => !g)} aria-pressed={grip}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs transition ${grip ? 'border-electric bg-electric/20 text-ice' : 'border-white/10 text-steel hover:text-ice'}`}>
                <Grip className="h-3.5 w-3.5" /> {grip ? 'Release' : 'Grip'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="relative min-w-0 overflow-hidden h-[62svh] min-h-96 lg:h-[76svh]" onClick={() => setGrip((g) => !g)} data-cursor={grip ? 'Release' : 'Grip'}>
              <Suspense fallback={null}>
                <LabScene mode={mode} grip={grip} manual={manual} pose={pose} readouts={readouts} sliders={sliders} />
              </Suspense>
              <p className="pointer-events-none absolute bottom-4 left-5 max-w-[85%] font-mono text-[0.62rem] tracking-[0.18em] text-steel uppercase">
                {mode === 'track' && (fine ? 'Move your cursor to guide the arm · click to grip' : 'Drag sideways to guide the arm · tap to grip')}
                {mode === 'auto' && 'Running an idle inspection sweep'}
                {mode === 'manual' && 'Drive each joint with the sliders'}
              </p>
            </div>

            <aside className="border-t border-white/8 p-5 lg:border-t-0 lg:border-l" aria-label="Joint angles">
              <h3 className="eyebrow !text-steel">Joint angles</h3>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {JOINTS.map((j) => (
                  <li key={j.key}>
                    <label htmlFor={`joint-${j.key}`} className="flex justify-between font-mono text-xs">
                      <span className="text-steel">{j.label}</span>
                      <span ref={(el) => { readouts.current[j.key] = el; }} className="text-cyan tabular-nums">{HOME_POSE[j.key]}°</span>
                    </label>
                    {/* Uncontrolled: the 3D loop writes live values straight to the DOM. */}
                    <input
                      id={`joint-${j.key}`}
                      ref={(el) => { sliders.current[j.key] = el; }}
                      type="range" min={j.min} max={j.max}
                      defaultValue={HOME_POSE[j.key]}
                      onChange={(e) => drive(j.key, Number(e.target.value))}
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-white/8 pt-4 text-xs leading-relaxed text-steel">
                A software model built with Three.js to explore joint motion. It is a learning visualisation, not a hardware robot.
              </p>
            </aside>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-end justify-between gap-3">
          <Reveal><h3 className="font-display text-2xl md:text-3xl">What I am learning toward</h3></Reveal>
          <span className="eyebrow">Exploration interests</span>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/8 bg-white/8 lg:grid-cols-5">
          {roboticsInterests.map((r, i) => (
            <li key={r.name} className="group relative bg-void p-4 transition-colors hover:bg-[#0b121d] md:p-5">
              <Reveal delay={(i % 5) * 0.06} y={14}>
                <span className="block font-mono text-[0.6rem] text-steel">R-{String(i + 1).padStart(2, '0')}</span>
                <span className="mt-6 block font-display text-base leading-tight md:text-lg">{r.name}</span>
                <span className="mt-1.5 block text-xs text-steel">{r.note}</span>
              </Reveal>
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-cyan transition-transform duration-500 group-hover:scale-x-100" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
