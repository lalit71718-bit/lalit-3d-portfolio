/** A real screenshot of a project's public page, framed like a browser window. */
export default function ProjectShot({ project, className = '' }) {
  const { shot } = project;
  if (!shot) return null;
  return (
    <figure className={className}>
      <a href={project.url} target="_blank" rel="noreferrer" className="glass group block overflow-hidden rounded-lg transition-colors hover:border-ink/30">
        <span className="flex items-center gap-1.5 border-b border-ink/10 px-3 py-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full bg-ink/25" />
          ))}
          <span className="ml-2 truncate font-mono text-[0.6rem] text-muted">{project.host}</span>
        </span>
        <img src={shot.src} alt={`Screenshot: ${shot.caption}`} width="1200" height="750" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]" />
      </a>
      <figcaption className="mt-2 font-mono text-[0.62rem] tracking-[0.18em] text-muted uppercase">{shot.caption}</figcaption>
    </figure>
  );
}
