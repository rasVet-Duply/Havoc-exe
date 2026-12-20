import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bike, Minus, Plus, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Checkbox } from '@project/components/ui/checkbox';
import { DELIVERY_FEE, placeOrder, setQty, useCart, type CartItem } from '../lib/cart';
import { useTr } from '../lib/tr';
import { useFmt } from '../lib/useFmt';
import { usePrefs } from '../lib/i18n';
import { WelcomeDialog } from '../components/WelcomeDialog';

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: 'Корзина — Havoc' }] }),
  ssr: false,
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const tr = useTr();
  const f = useFmt();
  const groups = Object.values(cart.reduce<Record<string, CartItem[]>>((g, i) => ((g[i.pharmacyId] ??= []).push(i), g), {}));
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (!cart.length) return (
    <div className="container mx-auto max-w-lg px-4 py-20 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-primary/10"><ShoppingBag className="h-9 w-9 text-primary" /></motion.div>
      <h1 className="mt-5 text-2xl font-extrabold">{tr('emptyCart')}</h1>
      <p className="mt-2 text-muted-foreground">{tr('emptyHint')}</p>
      <Button asChild className="mt-6 rounded-xl"><Link to="/search" search={{ q: '' }}>{f.t('toSearch')}</Link></Button>
    </div>
  );
  return (
    <div className="container mx-auto max-w-5xl px-3 py-6 sm:px-4 sm:py-10">
      <h1 className="text-3xl font-extrabold">{tr('cart')}</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {groups.map(items => (
            <section key={items[0].pharmacyId} className="rounded-3xl border bg-card p-4 sm:p-5">
              <Link to="/pharmacies/$id" params={{ id: items[0].pharmacyId }} className="flex items-center gap-2 font-bold hover:text-primary"><Store className="h-4 w-4 text-primary" />{items[0].pharmacyName}</Link>
              <ul className="mt-3 divide-y"><AnimatePresence initial={false}>{items.map(i => <Row key={i.offerId} i={i} />)}</AnimatePresence></ul>
            </section>
          ))}
        </div>
        <Summary subtotal={subtotal} />
      </div>
    </div>
  );
}

function Row({ i }: { i: CartItem }) {
  const f = useFmt();
  const tr = useTr();
  return (
    <motion.li layout exit={{ opacity: 0, x: 40 }} className="flex flex-wrap items-center gap-3 py-3">
      <Link to="/medicines/$id" params={{ id: i.medicineId }} className="min-w-0 flex-1">
        <p className="truncate font-semibold">{i.name} <span className="font-normal text-muted-foreground">{i.strength}</span></p>
        <p className="text-sm text-muted-foreground">{f.price(i.price)}</p>
      </Link>
      <div className="flex items-center gap-1 rounded-full border p-0.5">
        <button className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted" onClick={() => setQty(i.offerId, i.qty - 1)} aria-label="-"><Minus className="h-3.5 w-3.5" /></button>
        <span className="w-6 text-center text-sm font-bold">{i.qty}</span>
        <button className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted" onClick={() => setQty(i.offerId, i.qty + 1)} aria-label="+"><Plus className="h-3.5 w-3.5" /></button>
      </div>
      <p className="w-28 text-right font-bold">{f.price(i.price * i.qty)}</p>
      <button onClick={() => setQty(i.offerId, 0)} aria-label={tr('remove')} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
    </motion.li>
  );
}

function Summary({ subtotal }: { subtotal: number }) {
  const tr = useTr();
  const f = useFmt();
  const { profile } = usePrefs();
  const nav = useNavigate();
  const def = profile ? [profile.city, profile.street, profile.apartment].filter(Boolean).join(', ') : '';
  const [address, setAddress] = useState(def);
  const [agree, setAgree] = useState(false);
  const [login, setLogin] = useState(false);
  const submit = () => {
    if (!profile) return setLogin(true);
    const o = placeOrder(address || def);
    nav({ to: '/orders/$id', params: { id: o.id } });
  };
  return (
    <aside className="h-fit space-y-4 rounded-3xl border bg-card p-5 shadow-sm lg:sticky lg:top-24">
      <div className="flex gap-3 rounded-2xl bg-secondary/60 p-3 text-sm text-secondary-foreground"><Bike className="h-5 w-5 shrink-0" />{tr('oneCourier')}</div>
      <label className="block text-sm font-medium">{tr('address')}
        <Input value={address} onChange={e => setAddress(e.target.value)} className="mt-1.5 rounded-xl" placeholder="Ташкент, ул. …" />
      </label>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">{tr('subtotal')}</dt><dd>{f.price(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">{tr('deliveryFee')}</dt><dd>{f.price(DELIVERY_FEE)}</dd></div>
        <div className="flex justify-between border-t pt-3 text-lg font-extrabold"><dt>{tr('total')}</dt><dd className="text-primary">{f.price(subtotal + DELIVERY_FEE)}</dd></div>
      </dl>
      <label className="flex items-start gap-2 text-xs text-muted-foreground"><Checkbox checked={agree} onCheckedChange={v => setAgree(v === true)} className="mt-0.5" />
        <span>{tr('agree')} (<Link to="/terms" className="underline">1</Link>, <Link to="/privacy" className="underline">2</Link>)</span></label>
      <Button className="h-12 w-full rounded-xl text-base" disabled={!agree || (!!profile && !(address || def).trim())} onClick={submit}>{profile ? tr('checkout') : tr('needLogin')}</Button>
      <p className="text-xs text-muted-foreground">{tr('demoOrder')} {tr('rxNote')}</p>
      <WelcomeDialog open={login} onOpenChange={setLogin} startAt="form" />
    </aside>
  );
}
