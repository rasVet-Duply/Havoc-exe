export function Logo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-label="Havoc">
      <defs>
        <linearGradient id="hv-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="hsl(var(--primary) / .75)" />
        </linearGradient>
      </defs>
      <path d="M20 2 36 11v18L20 38 4 29V11Z" fill="url(#hv-g)" />
      <path d="M13 12v16M27 12v16M13 20h14" stroke="white" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="30.5" cy="9.5" r="5" fill="white" />
      <path d="M30.5 7v5M28 9.5h5" stroke="hsl(var(--primary))" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
