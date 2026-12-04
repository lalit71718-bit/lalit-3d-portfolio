import Reveal from './Reveal';

export default function SectionHeader({ code, title, children, id }) {
  return (
    <header className="max-w-3xl">
      <Reveal className="eyebrow">{code}</Reveal>
      <Reveal delay={0.08}>
        <h2 id={id} className="headline metal-text mt-5 pb-1">{title}</h2>
      </Reveal>
      {children && (
        <Reveal delay={0.16} className="mt-6 max-w-2xl text-base leading-relaxed text-steel md:text-lg">
          {children}
        </Reveal>
      )}
    </header>
  );
}
