import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { links, profile } from '../data/content';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { loadHeroScene } from '../three/loaders';

const HeroScene = lazy(loadHeroScene);
const ease = [0.16, 1, 0.3, 1];

export default function Hero({ started, onNavigate }) {
  const enter = (delay) => ({
    initial: { opacity: 0, y: 30, filter: 'blur(10px)' },
    animate: started ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {},
    transition: { duration: 1.1, delay, ease },
  });

  return (
    <section id="home" tabIndex={-1} className="relative flex min-h-svh flex-col overflow-hidden bg-[radial-gradient(58%_62%_at_73%_45%,#fffbf3,transparent_100%)]" aria-labelledby="hero-title">
      <div className="grid-floor pointer-events-none absolute inset-0" />

      <motion.div
        className="absolute inset-x-0 top-14 h-[44svh] md:inset-y-0 md:left-[48%] md:h-auto"
        initial={{ opacity: 0, scale: 0.72 }}
        animate={started ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 2, ease }}
      >
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper via-transparent to-transparent md:bg-gradient-to-r md:from-paper md:via-paper/30 md:to-transparent" />

      <div className="shell pointer-events-none relative flex flex-1 flex-col justify-end pt-[46svh] pb-24 md:justify-center md:pt-28 md:pb-28">
        <motion.div {...enter(0.1)} className="eyebrow flex items-center gap-3">
          <span className="h-px w-10 bg-signal" /> Interactive engineering lab
        </motion.div>

        <h1 id="hero-title" className="mt-5 font-display text-[clamp(2.6rem,min(8vw,13svh),7.2rem)] leading-[0.9] font-semibold tracking-[-0.045em]">
          <motion.span {...enter(0.2)} className="metal-text block pb-1">{profile.firstLine} </motion.span>
          <motion.span {...enter(0.32)} className="metal-text block pb-2">{profile.lastLine}</motion.span>
        </h1>

        <motion.ul {...enter(0.46)} className="mt-4 flex flex-col gap-1.5 font-mono text-[0.7rem] tracking-[0.2em] text-ink">
          {profile.roles.map((r) => (
            <li key={r} className="flex items-center gap-2.5">
              <span className="h-1 w-1 rotate-45 bg-accent" />
              {r}
            </li>
          ))}
        </motion.ul>

        <motion.p {...enter(0.6)} className="mt-5 max-w-md font-display text-xl leading-snug font-light text-ink md:text-2xl">
          {profile.tagline}
        </motion.p>

        <motion.div {...enter(0.74)} className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('projects')}
            className="group pointer-events-auto flex items-center gap-3 rounded-md bg-[#ff5a1f] py-3.5 pr-5 pl-6 text-sm font-semibold text-ink transition hover:bg-[#ffb000]"
          >
            Explore My Projects
            <ArrowDownRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </button>
          {[
            ['GitHub', links.github, GitHubIcon],
            ['LinkedIn', links.linkedin, LinkedInIcon],
          ].map(([label, href, Icon]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" className="glass group pointer-events-auto flex items-center gap-2.5 rounded-md px-5 py-3.5 text-sm transition hover:border-signal/50">
              <Icon className="h-4 w-4" />
              {label}
              <ArrowUpRight className="h-3.5 w-3.5 text-muted transition group-hover:text-signal" />
            </a>
          ))}
        </motion.div>
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={started ? { opacity: 1 } : {}}
        transition={{ delay: 1.4, duration: 1 }}
        onClick={() => onNavigate('projects')}
        className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[0.58rem] tracking-[0.4em] text-muted uppercase hover:text-ink"
        aria-label="Scroll to projects"
      >
        Scroll
        <span className="relative block h-9 w-px overflow-hidden bg-ink/10">
          <span className="absolute top-0 left-0 h-1/3 w-px bg-signal" style={{ animation: 'scroll-dot 1.8s cubic-bezier(.6,0,.4,1) infinite' }} />
        </span>
      </motion.button>
    </section>
  );
}
