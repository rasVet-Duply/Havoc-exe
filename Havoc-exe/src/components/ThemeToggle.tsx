import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTr } from '../lib/tr';

export const THEME_SCRIPT = `try{if(localStorage.getItem('havoc:theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export function ThemeToggle() {
  const tr = useTr();
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')); }, []);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = !dark;
    const apply = () => {
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('havoc:theme', next ? 'dark' : 'light');
      setDark(next);
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const { clientX: x, clientY: y } = e;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  };

  return (
    <button onClick={toggle} aria-label={dark ? tr('light') : tr('dark')} title={dark ? tr('light') : tr('dark')}
      className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border bg-card transition hover:border-primary/50 hover:shadow-md">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? 'm' : 's'} initial={{ y: 18, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }} transition={{ duration: 0.3 }}>
          {dark ? <Moon className="h-[18px] w-[18px] text-primary" /> : <Sun className="h-[18px] w-[18px] text-amber-500" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
