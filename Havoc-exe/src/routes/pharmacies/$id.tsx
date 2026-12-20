import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ArrowLeft, Clock, MapPin, Navigation, Phone, Search, Store, Truck } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { getPharmacy } from '../../lib/catalog.functions';
import { localize, usePrefs } from '../../lib/i18n';
import { useFmt } from '../../lib/useFmt';
import { AddToCart } from '../../components/AddToCart';

const pharmacyQuery = (id: string) => queryOptions({ queryKey: ['pharmacies', 'detail', id], queryFn: () => getPharmacy({ data: { id } }) });

export const Route = createFileRoute('/pharmacies/$id')({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(pharmacyQuery(params.id));
    if (!data) throw notFound();
    return { title: data.pharmacy.name };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Аптека'} — Havoc` }] }),
  notFoundComponent: () => { const { t } = usePrefs(); return <p className="py-20 text-center text-xl font-bold">{t('pharmNotFound')}</p>; },
  component: PharmacyPage,
});

function PharmacyPage() {
  const { id } = Route.useParams();
  const f = useFmt();
  const { t } = f;
  const { data } = useSuspenseQuery(pharmacyQuery(id));
  const { pharmacy: p, items } = data!;
  const [q, setQ] = useState('');
  const shown = items.map(i => ({ ...i, medicine: localize(i.medicine, f.lang) })).filter(i => `${i.medicine.name} ${i.medicine.activeIngredient} ${i.medicine.translations}`.toLowerCase().includes(q.trim().toLowerCase()));
  const tel = p.phone.replace(/[^\d+]/g, '');
  return (
    <div className="container mx-auto max-w-4xl px-3 py-5 sm:px-4 sm:py-8">
      <Button variant="ghost" size="sm" asChild><Link to="/pharmacies"><ArrowLeft className="h-4 w-4" /> {t('allPharmacies')}</Link></Button>
      <div className="mt-3 overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="relative aspect-[16/7] bg-muted">
          {p.photo ? <img src={p.photo} alt={p.name} className="h-full w-full object-cover" /> : <Store className="absolute inset-0 m-auto h-12 w-12 text-muted-foreground" />}
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-0.5 text-xs font-semibold backdrop-blur">{f.verification(p.verificationStatus)}</span>
        </div>
        <div className="p-5 sm:p-6">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{p.name}</h1>
          <div className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2">
            <p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" /> {p.address}</p>
            <p className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-primary" /> {p.openingHours || t('noHours')}</p>
            <p className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> {p.phone || t('noPhone')}{p.verificationStatus !== 'Verified' && ` ${t('phoneUnverified')}`}</p>
            <p className="flex gap-2"><Truck className="h-4 w-4 shrink-0 text-primary" /> {p.deliveryAvailable ? p.deliveryTerms || t('hasDelivery') : t('noDelivery')}</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:flex">
            {p.phone && <Button className="rounded-xl" asChild><a href={`tel:${tel}`}><Phone className="h-4 w-4" /> {t('call')}</a></Button>}
            {p.latitude != null && <Button variant="outline" className="rounded-xl" asChild><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?route=;${p.latitude},${p.longitude}`}><Navigation className="h-4 w-4" /> {t('route')}</a></Button>}
          </div>
        </div>
      </div>

      <h2 className="mt-8 text-xl font-bold">{t('inPharmacy')}</h2>
      <div className="relative mt-3">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder={t('medSearch')} className="h-10 rounded-xl pl-9" />
      </div>
      <div className="mt-3 space-y-2">
        {shown.length === 0 && <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">{items.length ? t('nothing') : t('noStock')}</p>}
        {shown.map(({ offer, medicine }) => {
          const st = f.status(offer.status, offer.stale);
          return (
            <Link key={offer.id} to="/medicines/$id" params={{ id: medicine.id }} className="flex items-center gap-3 rounded-2xl border bg-card p-3.5 transition hover:border-primary/40">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{medicine.name} <span className="font-normal text-muted-foreground">{medicine.strength}</span></p>
                <p className="text-xs text-muted-foreground">{f.dateTime(offer.stockUpdated)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold">{f.price(offer.price)}</p>
                <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>{st.label}</span>
              </div>
              <AddToCart compact disabled={offer.price == null || offer.status === 'Out of stock'}
                item={{ offerId: offer.id, medicineId: medicine.id, name: medicine.name, strength: medicine.strength, pharmacyId: p.id, pharmacyName: p.name, price: offer.price ?? 0 }} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
