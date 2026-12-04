import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { links, sections } from '../data/content';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

export default function Nav({ onNavigate }) {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-gradient-to-r from-accent to-signal" style={{ scaleX: progress }} />
      <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
        <nav aria-label="Primary" className="glass mx-auto flex max-w-5xl items-center justify-between rounded-md bg-paper/50! py-2 pr-2 pl-5">
          <a href="#home" onClick={(e) => go(e, 'home')} className="font-display text-sm font-semibold tracking-[0.22em]" aria-label="Back to top">
            LKS<span className="text-accent">.</span>
          </a>
          <ul className="hidden items-center md:flex">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => go(e, s.id)}
                  aria-current={active === s.id ? 'true' : undefined}
                  className={`relative block rounded-md px-3.5 py-2 text-[0.8rem] transition-colors ${active === s.id ? 'text-ink' : 'text-muted hover:text-ink'}`}
                >
                  {active === s.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-md border border-accent/30 bg-accent/10" />}
                  <span className="relative">{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="rounded-md p-2.5 text-muted transition hover:bg-ink/5 hover:text-ink">
              <GitHubIcon className="h-4 w-4" />
            </a>
            <a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="rounded-md p-2.5 text-muted transition hover:bg-ink/5 hover:text-ink">
              <LinkedInIcon className="h-4 w-4" />
            </a>
            <button className="rounded-md p-2.5 md:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Toggle menu">
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.ul
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="glass mx-auto mt-2 max-w-5xl rounded-lg bg-panel/95! p-3 md:hidden"
            >
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} onClick={(e) => go(e, s.id)} className="flex items-center justify-between rounded-lg px-4 py-3.5 font-display text-lg active:bg-ink/5">
                    {s.label}
                    <span className="font-mono text-[0.65rem] text-muted">0{i}</span>
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
