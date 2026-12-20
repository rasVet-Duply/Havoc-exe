import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bike, Check, Home, Phone, Store } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { orderProgress, stageOf, STAGES, useOrders, type Order } from '../../lib/cart';
import { useTr } from '../../lib/tr';
import { useFmt } from '../../lib/useFmt';

export const Route = createFileRoute('/orders/$id')({
  head: () => ({ meta: [{ title: 'Доставка — Havoc' }] }),
  ssr: false,
  component: OrderPage,
});

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

function OrderPage() {
  const { id } = Route.useParams();
  const order = useOrders().find(o => o.id === id);
  const tr = useTr();
  const f = useFmt();
  const now = useNow();
  if (!order) return <p className="py-20 text-center text-xl font-bold">{tr('noOrders')}</p>;
  const p = orderProgress(order, now);
  const stage = stageOf(p);
  const left = Math.max(0, Math.ceil(order.etaMin * (1 - p)));
  return (
    <div className="container mx-auto max-w-4xl px-3 py-6 sm:px-4 sm:py-10">
      <Button variant="ghost" size="sm" asChild><Link to="/cart"><ArrowLeft className="h-4 w-4" /> {tr('cart')}</Link></Button>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm text-muted-foreground">{tr('order')} {order.id}</p>
          <h1 className="text-3xl font-extrabold">{stage === 3 ? tr('delivered') : tr('arrivesIn', { m: left })}</h1></div>
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">DEMO</span>
      </div>
      <RouteViz order={order} p={p} />
      <ol className="mt-6 grid gap-2 sm:grid-cols-4">
        {STAGES.map((s, i) => (
          <li key={s} className={`flex items-center gap-2 rounded-2xl border p-3 text-sm transition ${i <= stage ? 'border-primary/40 bg-primary/5 font-semibold' : 'text-muted-foreground'}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs ${i <= stage ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{i < stage ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>{tr(s)}
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border bg-card p-5">
          <h2 className="font-bold">{tr('courier')}</h2>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground"><Bike className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold">{order.courier.name}</p><p className="text-xs text-muted-foreground">{order.courier.vehicle}</p></div>
            <Button size="icon" variant="outline" className="rounded-full" asChild><a href={`tel:${order.courier.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4" /></a></Button>
          </div>
          <p className="mt-4 flex gap-2 text-sm"><Home className="h-4 w-4 shrink-0 text-primary" />{order.address}</p>
        </section>
        <OrderItems order={order} f={f} />
      </div>
    </div>
  );
}

export function OrderItems({ order, f }: { order: Order; f: ReturnType<typeof useFmt> }) {
  const tr = useTr();
  return (
    <section className="rounded-3xl border bg-card p-5">
      <h2 className="font-bold">{tr('items')}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {order.items.map(i => (
          <li key={i.offerId} className="flex justify-between gap-3"><span className="min-w-0"><b>{i.name}</b> {i.strength} × {i.qty}<span className="block text-xs text-muted-foreground">{i.pharmacyName}</span></span><span className="shrink-0">{f.price(i.price * i.qty)}</span></li>
        ))}
      </ul>
      <div className="mt-3 flex justify-between border-t pt-3 text-sm text-muted-foreground"><span>{tr('deliveryFee')}</span><span>{f.price(order.deliveryFee)}</span></div>
      <div className="mt-1 flex justify-between text-lg font-extrabold"><span>{tr('total')}</span><span className="text-primary">{f.price(order.total)}</span></div>
    </section>
  );
}

/** Stylised route: pharmacies → courier → customer. */
function RouteViz({ order, p }: { order: Order; p: number }) {
  const tr = useTr();
  const shops = [...new Map(order.items.map(i => [i.pharmacyId, i.pharmacyName])).values()];
  const pts = shops.map((_, i) => ({ x: 60 + i * (180 / Math.max(1, shops.length)), y: i % 2 ? 150 : 70 }));
  const all = [...pts, { x: 540, y: 110 }];
  const d = all.map((pt, i) => `${i ? 'L' : 'M'}${pt.x},${pt.y}`).join(' ');
  const segs = all.slice(1).map((pt, i) => Math.hypot(pt.x - all[i].x, pt.y - all[i].y));
  const total = segs.reduce((a, b) => a + b, 0);
  let dist = p * total, k = 0;
  while (k < segs.length - 1 && dist > segs[k]) { dist -= segs[k]; k++; }
  const a = all[k], b = all[k + 1] ?? a, r = segs[k] ? dist / segs[k] : 1;
  const cx = a.x + (b.x - a.x) * r, cy = a.y + (b.y - a.y) * r;
  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/5 via-card to-accent/10">
      <svg viewBox="0 0 600 220" className="h-auto w-full">
        <defs><pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="hsl(var(--border))" strokeWidth="1" /></pattern></defs>
        <rect width="600" height="220" fill="url(#grid)" />
        <path d={d} fill="none" stroke="hsl(var(--muted-foreground) / .35)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="hsl(var(--primary))" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{ transition: 'stroke-dashoffset 1s linear' }} />
        <path d={d} fill="none" stroke="hsl(var(--primary-foreground))" strokeWidth="1.5" strokeDasharray="4 8" style={{ animation: 'hv-dash 1s linear infinite' }} opacity=".6" />
        {pts.map((pt, i) => (
          <g key={i}><circle cx={pt.x} cy={pt.y} r="16" fill="hsl(var(--card))" stroke="hsl(var(--accent))" strokeWidth="3" />
            <foreignObject x={pt.x - 8} y={pt.y - 8} width="16" height="16"><Store className="h-4 w-4 text-accent" /></foreignObject>
            <text x={pt.x} y={pt.y + 32} textAnchor="middle" className="fill-foreground text-[11px] font-semibold">{shops[i].slice(0, 18)}</text></g>
        ))}
        <g><circle cx="540" cy="110" r="20" fill="hsl(var(--primary))" /><foreignObject x="530" y="100" width="20" height="20"><Home className="h-5 w-5 text-primary-foreground" /></foreignObject>
          <text x="540" y="148" textAnchor="middle" className="fill-foreground text-[12px] font-bold">{tr('you')}</text></g>
      </svg>
      <motion.div className="absolute grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-foreground text-background shadow-xl ring-4 ring-primary/30"
        animate={{ left: `${(cx / 600) * 100}%`, top: `${(cy / 220) * 100}%` }} transition={{ duration: 1, ease: 'linear' }}>
        <Bike className="h-5 w-5" />
      </motion.div>
    </div>
  );
}
