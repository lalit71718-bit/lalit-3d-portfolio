import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Reveal from '../components/Reveal';
import { about, profile } from '../data/content';

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

function ScrollWords({ text, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
        ))}
      </span>
    </p>
  );
}

const tracks = [
  { state: 'Experience', title: 'Software & AI/ML', items: ['Software development', 'Artificial intelligence', 'Machine learning', 'Practical applications'] },
  { state: 'Expanding into', title: 'Robotics & machines', items: ['Robotics', 'Computer vision', 'Embedded systems', 'Autonomous technologies'] },
];

export default function About() {
  return (
    <section id="about" tabIndex={-1} className="relative py-12" aria-labelledby="about-title">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Reveal className="eyebrow">02 / Identity</Reveal>
            <Reveal delay={0.1}>
              <h2 id="about-title" className="mt-5 font-display text-3xl leading-tight font-semibold tracking-tight">
                {profile.name}
              </h2>
            </Reveal>
            <Reveal delay={0.2} className="mt-6 border-l border-electric/50 pl-4 text-sm leading-relaxed text-steel">
              AI &amp; ML student.<br />Software builder.<br />Robotics learner by curiosity.
            </Reveal>
          </div>

          <div className="lg:col-span-9">
            <ScrollWords text={about.lead} className="font-display text-[clamp(1.9rem,4.4vw,3.9rem)] leading-[1.12] font-medium tracking-[-0.025em]" />
            <div className="mt-12 grid gap-8 text-base leading-relaxed text-steel md:grid-cols-2 md:text-lg">
              {about.body.map((t, i) => (
                <Reveal key={i} delay={i * 0.1} as="p">{t}</Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-4 md:grid-cols-2">
          {tracks.map((t, i) => {
            const future = i === 1;
            return (
              <Reveal key={t.title} delay={i * 0.12} className={`rounded-3xl p-7 md:p-9 ${future ? 'border border-dashed border-cyan/30' : 'glass'}`}>
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rotate-45 ${future ? 'border border-cyan' : 'bg-electric'}`} />
                  <span className="eyebrow">{t.state}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl md:text-3xl">{t.title}</h3>
                <ul className="mt-6">
                  {t.items.map((it, n) => (
                    <li key={it} className="flex justify-between border-t border-white/8 py-3 text-sm">
                      {it}
                      <span className="font-mono text-xs text-steel">{future ? '→' : '●'} 0{n + 1}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
