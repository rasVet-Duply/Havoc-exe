import { useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { addToCart, type CartItem } from '../lib/cart';
import { useTr } from '../lib/tr';

export function AddToCart({ item, disabled, compact }: { item: Omit<CartItem, 'qty'>; disabled?: boolean; compact?: boolean }) {
  const tr = useTr();
  const [done, setDone] = useState(false);
  const click = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    addToCart(item);
    setDone(true); setTimeout(() => setDone(false), 1200);
    toast.success(tr('added'), { description: `${item.name} · ${item.pharmacyName}` });
  };
  return (
    <motion.button whileTap={{ scale: 0.92 }} onClick={click} disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-primary font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 disabled:opacity-40 ${compact ? 'h-8 w-8' : 'h-9 px-3.5 text-sm'}`}
      aria-label={tr('addToCart')}>
      {done ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
      {!compact && tr('addToCart')}
    </motion.button>
  );
}
