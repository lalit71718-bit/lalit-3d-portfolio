import { useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from '../components/BrandIcons';
import { links } from '../data/content';
import { useFinePointer } from '../hooks/useMedia';

const channels = [
  { name: 'LinkedIn', handle: 'in/lalit-kumar-singh-aiml', href: links.linkedin, Icon: LinkedInIcon, color: '#4d8dff' },
  { name: 'GitHub', handle: 'lalit71718-bit', href: links.github, Icon: GitHubIcon, color: '#c9d6ea' },
  { name: 'WhatsApp', handle: links.phoneDisplay, href: links.whatsapp, Icon: WhatsAppIcon, color: '#5ff0e0' },
  { name: 'Email', handle: links.email, href: `mailto:${links.email}`, Icon: Mail, color: '#7de7ff' },
];

function SocialButton({ name, handle, href, Icon, color }) {
  const fine = useFinePointer();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 200, damping: 18 });
  const y = useSpring(my, { stiffness: 200, damping: 18 });
  const external = href.startsWith('http');

  return (
    <motion.a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      style={{ x, y, '--c': color }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--px', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--py', `${e.clientY - r.top}px`);
        if (!fine) return;
        mx.set((e.clientX - r.left - r.width / 2) * 0.03);
        my.set((e.clientY - r.top - r.height / 2) * 0.1);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      className="glass group relative flex h-full items-center gap-4 overflow-hidden rounded-3xl p-5 transition-colors hover:border-(--c)/60 md:gap-5 md:p-8"
    >
      <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(240px circle at var(--px) var(--py), color-mix(in srgb, var(--c) 22%, transparent), transparent 70%)' }} />
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-void/60 transition group-hover:scale-105" style={{ color }}>
        <Icon className="h-6 w-6" />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-display text-2xl">{name}</span>
        <span className="mt-1 block font-mono text-xs break-words text-steel">{handle}</span>
      </span>
      <ArrowUpRight className="relative h-5 w-5 shrink-0 text-steel transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ice" />
    </motion.a>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  return (
    <section id="contact" tabIndex={-1} className="relative py-12 pb-24" aria-labelledby="contact-title">
      <div className="shell">
        <SectionHeader code="05 / Open channel" title="Let's build something that moves." id="contact-title">
          I would love to talk about software, AI, and getting into robotics. Pick a channel.
        </SectionHeader>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {channels.map((c, i) => (
            <Reveal key={c.name} delay={(i % 2) * 0.08}>
              <SocialButton {...c} />
            </Reveal>
          ))}
        </div>
        <button onClick={copy} className="mt-6 flex items-center gap-2.5 font-mono text-xs text-steel transition hover:text-ice">
          {copied ? <Check className="h-4 w-4 text-cyan" /> : <Copy className="h-4 w-4" />}
          <span aria-live="polite">{copied ? 'Email copied' : 'Copy email address'}</span>
        </button>
      </div>
    </section>
  );
}
