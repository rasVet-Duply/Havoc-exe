import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Map, Phone, Pill, Truck } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Badge } from '@project/components/ui/badge';
import { MedicalDisclaimer } from '../../components/Layout';
import { MedicineCard } from '../../components/MedicineCard';
import { AddToCart } from '../../components/AddToCart';
import { getMedicine } from '../../lib/catalog.functions';
import { pushRecent } from '../../lib/format';
import { localize, usePrefs } from '../../lib/i18n';
import { useFmt } from '../../lib/useFmt';

const medicineQuery = (id: string) => queryOptions({ queryKey: ['medicines', 'detail', id], queryFn: () => getMedicine({ data: { id } }) });

export const Route = createFileRoute('/medicines/$id')({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(medicineQuery(params.id));
    if (!data) throw notFound();
    return { title: data.medicine.name };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Havoc'} — Havoc` }] }),
  notFoundComponent: NotFound,
  component: MedicinePage,
});

function NotFound() {
  const { t } = usePrefs();
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-xl font-bold">{t('medNotFound')}</p>
      <Button asChild className="mt-4"><Link to="/search" search={{ q: '' }}>{t('toSearch')}</Link></Button>
    </div>
  );
}

function MedicinePage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(medicineQuery(id));
  const f = useFmt();
  const { t } = f;
  const raw = data!.medicine;
  const m = localize(raw, f.lang);
  useEffect(() => { pushRecent({ id: raw.id, name: raw.name, strength: raw.strength }); }, [raw.id]);
  const facts: [string, string][] = [[t('activeIngredient'), m.activeIngredient], [t('dosageForm'), m.dosageForm], [t('strength'), m.strength], [t('manufacturer'), m.manufacturer || t('notSpecified')], [t('dispensing'), f.rx(raw.prescription) || '—']];
  return (
    <div className="container mx-auto max-w-5xl px-3 py-5 sm:px-4 sm:py-8">
      <Button variant="ghost" size="sm" onClick={() => history.back()}><ArrowLeft className="h-4 w-4" /> {t('back')}</Button>
      <div className="mt-3 flex flex-col gap-5 rounded-3xl border bg-card p-4 sm:flex-row sm:p-6 md:p-8">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15 sm:w-56">
          {m.photo ? <img src={m.photo} alt={m.name} className="h-full w-full object-cover" /> : <Pill className="absolute inset-0 m-auto h-12 w-12 text-primary" />}
          {m.photo && <span className="absolute bottom-2 left-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-medium">{t('illustration')}</span>}
        </div>
        <div className="min-w-0 flex-1">
          {m.category && <Badge variant="secondary">{m.category}</Badge>}
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl md:text-4xl">{m.name} <span className="font-semibold text-muted-foreground">{m.strength}</span></h1>
          <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {facts.map(([k, v]) => (<div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>))}
          </dl>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <SourceNote source={m.sourceName} url={m.instructionUrl} updated={m.infoUpdated} />
          <Section title={t('secDescription')} text={m.description} />
          <Section title={t('secHow')} text={m.howItWorks} highlight />
          <Section title={t('secUsage')} text={m.usage} />
          <Section title={t('secContra')} text={m.contraindications} />
          <Section title={t('secSide')} text={m.sideEffects} />
          <Section title={t('secStorage')} text={m.storage} />
          {data!.analogs.length > 0 && (
            <section className="rounded-2xl border p-4 sm:p-5">
              <h2 className="text-lg font-bold">{t('analogs')}</h2>
              <p className="mt-1 text-sm text-amber-800">{t('analogsWarn')}</p>
              <div className="mt-3 space-y-2">{data!.analogs.map(a => <MedicineCard key={a.id} m={a} />)}</div>
            </section>
          )}
          <MedicalDisclaimer />
        </div>
        <Availability medicine={m} items={data!.availability} />
      </div>
    </div>
  );
}

function SourceNote({ source, url, updated }: { source: string; url: string; updated: string }) {
  const f = useFmt();
  if (!source) return <p className="rounded-xl bg-muted p-4 text-sm">{f.t('noVerified')}</p>;
  return (
    <div className="rounded-xl bg-muted/70 p-4 text-sm">
      <b>{f.t('source')}:</b> {source}. <b>{f.t('updatedOn')}:</b> {f.date(updated)}.
      {url && <a href={url} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-1 font-medium text-primary">{f.t('officialLeaflet')} <ExternalLink className="h-3 w-3" /></a>}
    </div>
  );
}

function Section({ title, text, highlight }: { title: string; text: string; highlight?: boolean }) {
  const { t } = usePrefs();
  return (
    <section className={`rounded-2xl border p-4 sm:p-5 ${highlight ? 'border-accent/40 bg-secondary/50' : 'bg-card'}`}>
      <h2 className="text-base font-bold sm:text-lg">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90 sm:text-base">{text || t('noSection')}</p>
    </section>
  );
}

type AvItem = NonNullable<Awaited<ReturnType<typeof getMedicine>>>['availability'][number];

function Availability({ medicine, items }: { medicine: { id: string; name: string; strength: string }; items: AvItem[] }) {
  const medicineId = medicine.id;
  const f = useFmt();
  const { t } = f;
  const [sort, setSort] = useState<'price' | 'fresh'>('price');
  const sorted = useMemo(() => [...items].sort((a, b) => sort === 'price'
    ? (a.offer.price ?? 1e12) - (b.offer.price ?? 1e12)
    : new Date(b.offer.stockUpdated ?? 0).getTime() - new Date(a.offer.stockUpdated ?? 0).getTime()), [items, sort]);
  return (
    <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{t('whereToBuy')}</h2>
        <Button size="sm" variant="outline" asChild><Link to="/pharmacies" search={{ medicineId }}><Map className="h-4 w-4" /> {t('onMap')}</Link></Button>
      </div>
      <div className="flex gap-1 text-sm">
        {(['price', 'fresh'] as const).map(s => (
          <button key={s} onClick={() => setSort(s)} className={`rounded-full px-3 py-1 ${sort === s ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>{s === 'price' ? t('cheaper') : t('fresher')}</button>
        ))}
      </div>
      {sorted.length === 0 && <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">{t('noOffers')}</p>}
      {sorted.map(({ offer, pharmacy }) => {
        const st = f.status(offer.status, offer.stale);
        return (
          <div key={offer.id} className="rounded-2xl border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <Link to="/pharmacies/$id" params={{ id: pharmacy.id }} className="font-semibold hover:text-primary">{pharmacy.name}</Link>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
            </div>
            <p className="text-sm text-muted-foreground">{pharmacy.address}</p>
            <p className="mt-2 text-lg font-bold">{f.price(offer.price)}</p>
            <p className="text-xs text-muted-foreground">{t('updated')}: {f.dateTime(offer.stockUpdated)}</p>
            {offer.stale && <p className="mt-1 text-xs text-orange-800">{t('staleWarn')}</p>}
            <div className="mt-3 flex items-center gap-2">
              {pharmacy.phone && <Button size="sm" variant="outline" asChild><a href={`tel:${pharmacy.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4" /> {t('call')}</a></Button>}
              {pharmacy.deliveryAvailable && <span className="inline-flex items-center gap-1 text-xs font-medium text-secondary-foreground"><Truck className="h-4 w-4" /> {t('delivery')}</span>}
              <span className="ml-auto"><AddToCart disabled={offer.price == null || offer.status === 'Out of stock'}
                item={{ offerId: offer.id, medicineId, name: medicine.name, strength: medicine.strength, pharmacyId: pharmacy.id, pharmacyName: pharmacy.name, price: offer.price ?? 0 }} /></span>
            </div>
          </div>
        );
      })}
    </aside>
  );
}
