import { useRef } from 'react';
import { motion, useAnimationControls } from 'framer-motion';

/** Playful age slider: a big bouncy ball carries the number, like in a mobile game. */
export function AgeSlider({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const min = 1, max = 100;
  const pct = ((value - min) / (max - min)) * 100;
  const ball = useAnimationControls();
  const last = useRef(value);
  const set = (v: number) => {
    if (v !== last.current) { ball.start({ scale: [1, 1.18, 0.94, 1], rotate: (v > last.current ? 1 : -1) * 25 * Math.random() }); last.current = v; }
    onChange(v);
  };
  const face = value < 13 ? '🧒' : value < 30 ? '🧑' : value < 60 ? '🧔' : '👴';
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between"><span className="text-sm font-medium">{label}</span>
        <span className="flex items-center gap-1">
          <button type="button" onClick={() => set(Math.max(min, value - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-muted text-xl font-bold">−</button>
          <button type="button" onClick={() => set(Math.min(max, value + 1))} className="grid h-9 w-9 place-items-center rounded-full bg-muted text-xl font-bold">+</button>
        </span>
      </div>
      <div className="relative h-20 select-none px-8 pt-1">
        <div className="absolute inset-x-8 top-10 h-4 -translate-y-1/2 rounded-full bg-muted shadow-inner">
          <div className="h-full rounded-full bg-gradient-to-r from-accent via-primary to-primary transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
        <div className="absolute inset-x-8 top-10" style={{ pointerEvents: 'none' }}>
          <motion.div animate={ball} transition={{ type: 'spring', stiffness: 400, damping: 10 }}
            className="absolute grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-background bg-[radial-gradient(circle_at_30%_30%,hsl(var(--primary)/.6),hsl(var(--primary))_60%)] text-primary-foreground shadow-[0_8px_20px_-4px_hsl(var(--primary)/.6)]"
            style={{ left: `${pct}%` }}>
            <span className="absolute left-3 top-2 h-3 w-5 rotate-[-25deg] rounded-full bg-white/50" />
            <span className="relative text-2xl font-black leading-none">{value}</span>
          </motion.div>
        </div>
        <input type="range" min={min} max={max} value={value} aria-label={label} onChange={e => set(Number(e.target.value))}
          className="absolute inset-x-0 top-2 h-16 w-full cursor-grab opacity-0 active:cursor-grabbing" />
      </div>
      <p className="text-center text-3xl" aria-hidden>{face}</p>
    </div>
  );
}
