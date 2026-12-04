export default function Fallback() {
  return (
    <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-2/3 max-h-72 w-2/3 opacity-70">
        <circle cx="100" cy="100" r="22" fill="#ff5a1f" opacity="0.8" />
        {[0, 60, 120].map((r) => (
          <ellipse key={r} cx="100" cy="100" rx="84" ry="30" fill="none" stroke="#ffb000" strokeOpacity="0.45" transform={`rotate(${r} 100 100)`} />
        ))}
        <circle cx="100" cy="100" r="92" fill="none" stroke="#777168" strokeOpacity="0.35" strokeDasharray="2 8" />
      </svg>
    </div>
  );
}
