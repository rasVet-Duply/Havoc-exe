import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { LocateFixed, Phone, Search, Truck } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { toast } from 'sonner';
import { listPharmacies } from '../../lib/catalog.functions';
import { distanceKm } from '../../lib/format';
import { localize, usePrefs } from '../../lib/i18n';
import { useFmt } from '../../lib/useFmt';
import type { MapItem } from '../../components/PharmacyMap';

const PharmacyMap = lazy(() => import('../../components/PharmacyMap'));

export const Route = createFileRoute('/pharmacies/')({
  validateSearch: z.object({ medicineId: z.string().optional(), near: z.boolean().optional() }),
  head: () => ({ meta: [{ title: 'Аптеки на карте — Havoc' }] }),
  component: PharmaciesPage,
});

function PharmaciesPage() {
  const { medicineId, near } = Route.useSearch();
  const navigate = useNavigate({ from: '/pharmacies/' });
  const query = useQuery({ queryKey: ['pharmacies', 'list', medicineId ?? null], queryFn: () => listPharmacies({ data: { medicineId } }), placeholderData: keepPreviousData });
  const { t, region, ready, prefs } = usePrefs();
  const [user, setUser] = useState<[number, number] | null>(null);
  const [focus, setFocus] = useState<[number, number] | null>(null);
  const [text, setText] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const locate = () => {
    if (!navigator.geolocation) return toast.error(t('geoDenied'));
    navigator.geolocation.getCurrentPosition(
      pos => { const c: [number, number] = [pos.coords.latitude, pos.coords.longitude]; setUser(c); setFocus(c); },
      () => toast.error(t('geoDenied')),
    );
  };
  useEffect(() => { if (near) locate(); }, [near]);
  useEffect(() => { if (ready && !near) setFocus(region.center); }, [ready, region.id]);

  const items = useMemo(() => {
    let list: (MapItem & { dist: number | null })[] = (query.data?.pharmacies ?? []).map(i => ({
      ...i, dist: user && i.pharmacy.latitude != null ? distanceKm(user, [i.pharmacy.latitude, i.pharmacy.longitude!]) : null,
    }));
    const t = text.trim().toLowerCase();
    if (t) list = list.filter(i => `${i.pharmacy.name} ${i.pharmacy.address} ${i.pharmacy.district}`.toLowerCase().includes(t));
    if (onlyAvailable && medicineId) list = list.filter(i => i.offer && (i.offer.status === 'In stock' || i.offer.status === 'Low stock'));
    return list.sort((a, b) => (a.dist ?? 0) - (b.dist ?? 0));
  }, [query.data, user, text, onlyAvailable, medicineId]);

  const select = (id: string) => {
    setSelected(id);
    const p = items.find(i => i.pharmacy.id === id)?.pharmacy;
    if (p?.latitude != null) setFocus([p.latitude, p.longitude!]);
    document.getElementById(`ph-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="container mx-auto px-3 py-5 sm:px-4 sm:py-8">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('pharmacies')}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:min-w-[200px] sm:flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={text} onChange={e => setText(e.target.value)} placeholder={t('pharmSearch')} className="h-10 rounded-xl pl-9" />
        </div>
        <Select value={medicineId ?? 'all'} onValueChange={v => navigate({ search: { medicineId: v === 'all' ? undefined : v } })}>
          <SelectTrigger className="w-full sm:w-64"><SelectValue placeholder={t('allNoMed')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allNoMed')}</SelectItem>
            {query.data?.medicines.map(m => { const l = localize(m, prefs.lang); return <SelectItem key={m.id} value={m.id}>{l.name} {l.strength}</SelectItem>; })}
          </SelectContent>
        </Select>
        {medicineId && <Button variant={onlyAvailable ? 'default' : 'outline'} onClick={() => setOnlyAvailable(!onlyAvailable)}>{t('onlyAvailable')}</Button>}
        <Button variant="secondary" onClick={locate}><LocateFixed className="h-4 w-4" /> {t('nearMe')}</Button>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_420px]">
        <div className="h-[300px] overflow-hidden rounded-2xl border sm:h-[420px] lg:h-[640px]">
          <Suspense fallback={<Skeleton className="h-full w-full" />}><PharmacyMap youLabel={t('youAreHere')} items={items} user={user} focus={focus} onSelect={select} /></Suspense>
        </div>
        <div className="space-y-3 lg:h-[640px] lg:overflow-y-auto lg:pr-1">
          {query.isLoading && [0, 1, 2].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          {query.isError && <p className="text-destructive">{t('loadFail')}</p>}
          {query.data && items.length === 0 && <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">{t('noPharmacies')}</p>}
          {items.map(i => <PharmacyRow key={i.pharmacy.id} item={i} active={selected === i.pharmacy.id} onClick={() => select(i.pharmacy.id)} />)}
        </div>
      </div>
    </div>
  );
}

function PharmacyRow({ item, active, onClick }: { item: MapItem & { dist: number | null }; active: boolean; onClick: () => void }) {
  const { pharmacy: p, offer, dist } = item;
  const f = useFmt();
  const st = offer ? f.status(offer.status, offer.stale) : null;
  return (
    <div id={`ph-${p.id}`} onClick={onClick} className={`cursor-pointer overflow-hidden rounded-2xl border bg-card transition ${active ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/40'}`}>
      {p.photo && <img src={p.photo} alt="" className="h-28 w-full object-cover" loading="lazy" />}
      <div className="p-4">
      <div className="flex items-start justify-between gap-2">
        <Link to="/pharmacies/$id" params={{ id: p.id }} className="font-semibold hover:text-primary" onClick={e => e.stopPropagation()}>{p.name}</Link>
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">{f.verification(p.verificationStatus)}</span>
      </div>
      <p className="text-sm text-muted-foreground">{p.address}{dist != null && ` · ${dist.toFixed(1)} ${f.t('km')}`}</p>
      <p className="text-sm text-muted-foreground">{p.openingHours}</p>
      {st && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
          <span className="font-bold">{f.price(offer!.price)}</span>
          <span className="text-xs text-muted-foreground">{f.t('updated')}: {f.dateTime(offer!.stockUpdated)}</span>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {p.phone && <Button size="sm" variant="outline" asChild onClick={e => e.stopPropagation()}><a href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4" /> {p.phone}</a></Button>}
        {p.latitude != null && <Button size="sm" variant="ghost" asChild onClick={e => e.stopPropagation()}><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?route=;${p.latitude},${p.longitude}`}>{f.t('route')}</a></Button>}
        {p.deliveryAvailable && <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary-foreground"><Truck className="h-4 w-4" /> {f.t('delivery')}</span>}
      </div>
      </div>
    </div>
  );
}
