import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Bike, LogOut, Package, Pencil } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { Progress } from '@project/components/ui/progress';
import { REGIONS, usePrefs } from '../lib/i18n';
import { orderProgress, useOrders, type Order } from '../lib/cart';
import { useTr } from '../lib/tr';
import { useFmt } from '../lib/useFmt';

export function ProfileDialog({ open, onOpenChange, onEdit }: { open: boolean; onOpenChange: (o: boolean) => void; onEdit: () => void }) {
  const { profile, setProfile, t, prefs } = usePrefs();
  const tr = useTr();
  if (!profile) return null;
  const region = REGIONS.find(r => r.id === profile.regionId);
  const rows: [string, string][] = [
    [t('phone'), profile.phone], [t('age'), String(profile.age)],
    [t('region'), region?.name[prefs.lang] ?? ''], [t('city'), profile.city], [t('district'), profile.district],
    [t('street'), profile.street], [t('apartment'), profile.apartment || '—'],
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">{profile.firstName[0]}{profile.lastName[0]}</span>
            {profile.firstName} {profile.lastName}
          </DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="orders">
          <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="orders">{tr('myOrders')}</TabsTrigger><TabsTrigger value="info">{t('profile')}</TabsTrigger></TabsList>
          <TabsContent value="orders"><Orders close={() => onOpenChange(false)} /></TabsContent>
          <TabsContent value="info" className="space-y-3">
            <dl className="divide-y rounded-2xl border">
              {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
            </dl>
            <p className="text-xs text-muted-foreground">{t('storedLocally')}</p>
          </TabsContent>
        </Tabs>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onEdit}><Pencil className="h-4 w-4" /> {t('changeData')}</Button>
          <Button variant="destructive" onClick={() => { setProfile(null); onOpenChange(false); }}><LogOut className="h-4 w-4" /> {t('logout')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Orders({ close }: { close: () => void }) {
  const orders = useOrders();
  const tr = useTr();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(i); }, []);
  if (!orders.length) return <p className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground"><Package className="h-6 w-6" />{tr('noOrders')}</p>;
  return <div className="space-y-2">{orders.slice(0, 10).map(o => <OrderCard key={o.id} o={o} now={now} close={close} />)}</div>;
}

function OrderCard({ o, now, close }: { o: Order; now: number; close: () => void }) {
  const tr = useTr();
  const f = useFmt();
  const p = orderProgress(o, now);
  const left = Math.max(0, Math.ceil(o.etaMin * (1 - p)));
  return (
    <div className="rounded-2xl border p-3.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <b>{o.id}</b>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p >= 1 ? 'bg-secondary text-secondary-foreground' : 'bg-primary/10 text-primary'}`}>{p >= 1 ? tr('delivered') : tr('arrivesIn', { m: left })}</span>
      </div>
      <Progress value={p * 100} className="mt-2 h-1.5" />
      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{o.items.map(i => `${i.name} ×${i.qty}`).join(', ')}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-bold">{f.price(o.total)}</span>
        <Button size="sm" variant="outline" className="rounded-full" asChild><Link to="/orders/$id" params={{ id: o.id }} onClick={close}><Bike className="h-4 w-4" /> {tr('track')}</Link></Button>
      </div>
    </div>
  );
}
