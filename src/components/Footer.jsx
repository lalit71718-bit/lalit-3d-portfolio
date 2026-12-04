import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { links, profile, sections } from '../data/content';

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' })} IST</span>;
}

export default function Footer({ onNavigate }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], ['60%', '0%']);

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-white/8 bg-gradient-to-b from-graphite to-void">
      <div className="grid-floor pointer-events-none absolute inset-0" />
      <div className="shell relative pt-16">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="eyebrow">{profile.name}</div>
            <p className="mt-4 max-w-xs font-display text-xl font-light">{profile.tagline}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-y-2.5 self-start text-sm text-steel">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); onNavigate(s.id); }} className="hover:text-ice">{s.label}</a>
            ))}
          </nav>
          <div className="flex flex-col items-start gap-2.5 text-sm text-steel md:items-end">
            <a href={links.github} target="_blank" rel="noreferrer" className="hover:text-ice">GitHub ↗</a>
            <a href={links.linkedin} target="_blank" rel="noreferrer" className="hover:text-ice">LinkedIn ↗</a>
            <a href={links.whatsapp} target="_blank" rel="noreferrer" className="hover:text-ice">WhatsApp ↗</a>
            <a href={`mailto:${links.email}`} className="hover:text-ice">{links.email}</a>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 py-5 font-mono text-[0.65rem] tracking-[0.18em] text-steel uppercase">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>React · Three.js · R3F</span>
          <Clock />
          <button onClick={() => onNavigate('home')} className="glass flex items-center gap-2 rounded-full px-4 py-2 uppercase hover:text-ice">
            Back to core <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="overflow-hidden" aria-hidden="true">
        <motion.div style={{ y }} className="text-center font-display text-[16.5vw] leading-[0.82] font-bold tracking-[-0.05em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_#7de7ff33]">
          LALIT SINGH
        </motion.div>
      </div>
    </footer>
  );
}
