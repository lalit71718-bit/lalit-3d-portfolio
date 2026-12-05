import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Warp from './components/Warp';
import Footer from './components/Footer';
import SectionTransition from './components/SectionTransition';
import Hero from './sections/Hero';
import Projects from './sections/Projects';
import About from './sections/About';
import Skills from './sections/Skills';
import RoboticsLab from './sections/RoboticsLab';
import Contact from './sections/Contact';
import { loadHeroScene } from './three/loaders';
import { sections } from './data/content';
import { jumpTo, lockScroll, scroller, unlockScroll } from './hooks/scroll';
import { useReducedMotionPref } from './hooks/useMedia';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [warp, setWarp] = useState(null);
  const reduced = useReducedMotionPref();
  const timers = useRef([]);

  useEffect(() => {
    Promise.allSettled([document.fonts.ready, loadHeroScene()]).then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1 });
    scroller.lenis = lenis;
    if (document.documentElement.style.overflow === 'hidden') lenis.stop();
    return () => {
      lenis.destroy();
      scroller.lenis = null;
    };
  }, [reduced]);

  useEffect(() => {
    if (!loading) return;
    lockScroll();
    return unlockScroll;
  }, [loading]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const navigate = useCallback(
    (id) => {
      if (reduced) return jumpTo(id);
      timers.current.forEach(clearTimeout);
      setWarp(id);
      timers.current = [setTimeout(() => jumpTo(id), 520), setTimeout(() => setWarp(null), 720)];
    },
    [reduced],
  );

  const done = useCallback(() => setLoading(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#projects" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[110] focus:rounded-lg focus:border focus:border-ink focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">
        Skip to projects
      </a>
      <AnimatePresence>{loading && <Loader key="loader" ready={ready} onDone={done} />}</AnimatePresence>
      <Cursor />
      <Nav onNavigate={navigate} />
      <Warp target={warp} label={sections.find((s) => s.id === warp)?.label} />
      <main inert={loading}>
        <Hero started={!loading} onNavigate={navigate} />
        <SectionTransition code="SEC 01" label="Project gallery" />
        <Projects />
        <SectionTransition code="SEC 02" label="Identity" />
        <About />
        <SectionTransition code="SEC 03" label="Capability map" />
        <Skills />
        <SectionTransition code="SEC 04" label="Robotics lab" />
        <RoboticsLab />
        <SectionTransition code="SEC 05" label="Open channel" />
        <Contact />
      </main>
      <Footer onNavigate={navigate} />
    </MotionConfig>
  );
}
