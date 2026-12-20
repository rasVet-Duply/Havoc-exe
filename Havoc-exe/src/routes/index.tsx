import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Baby, Bandage, Bike, Brain, Droplet, Eye, HeartPulse, LayoutGrid, MapPin, Pill, ShieldPlus, Stethoscope, Thermometer, Wind } from 'lucide-react';
import { Skeleton } from '@project/components/ui/skeleton';
import { showcase } from '../lib/catalog.functions';
import { usePrefs } from '../lib/i18n';
import { ProductCard } from '../components/ProductCard';

const feed = (category?: string) => queryOptions({ queryKey: ['medicines', 'showcase', category ?? ''], queryFn: () => showcase({ data: { category } }) });

export const Route = createFileRoute('/')({
  loader: ({ context }) => { void context.queryClient.ensureQueryData(feed()).catch(() => {}); },
  component: Home,
});

const CATS: { name: string; icon: typeof Pill; label: [string, string, string] }[] = [
  { name: 'Обезболивающие и жаропонижающие', icon: Thermometer, label: ['От боли и жара', 'Og‘riq va isitma', 'Pain & fever'] },
  { name: 'Простуда и кашель', icon: Wind, label: ['Простуда', 'Shamollash', 'Cold & cough'] },
  { name: 'Сердечно-сосудистые', icon: HeartPulse, label: ['Сердце, давление', 'Yurak, bosim', 'Heart'] },
  { name: 'Желудочно-кишечные', icon: Stethoscope, label: ['Желудок', 'Oshqozon', 'Stomach'] },
  { name: 'Противоаллергические', icon: ShieldPlus, label: ['Аллергия', 'Allergiya', 'Allergy'] },
  { name: 'Витамины', icon: Baby, label: ['Витамины', 'Vitaminlar', 'Vitamins'] },
  { name: 'Антибиотики', icon: Pill, label: ['Антибиотики', 'Antibiotiklar', 'Antibiotics'] },
  { name: 'Диабет', icon: Droplet, label: ['Диабет', 'Diabet', 'Diabetes'] },
  { name: 'Нервная система', icon: Brain, label: ['Нервы, сон', 'Asab, uyqu', 'Nerves, sleep'] },
  { name: 'Кожа и раны', icon: Bandage, label: ['Кожа, раны', 'Teri, yaralar', 'Skin'] },
  { name: 'Глаза и уши', icon: Eye, label: ['Глаза, уши', 'Ko‘z, quloq', 'Eyes, ears'] },
];

function Home() {
  const { prefs, profile } = usePrefs();
  const i = prefs.lang === 'en' ? 2 : prefs.lang === 'uz' ? 1 : 0;
  const L = (ru: string, uz: string, en: string) => [ru, uz, en][i];
  const [cat, setCat] = useState<string | undefined>();
  const q = useQuery(feed(cat));
  return (
    <div className="container mx-auto px-3 py-4 sm:px-4 sm:py-6">
      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[hsl(286_90%_55%)] p-6 text-primary-foreground sm:p-10">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-accent/30" />
          {profile && <p className="relative font-semibold opacity-90">{L(`Здравствуйте, ${profile.firstName}!`, `Salom, ${profile.firstName}!`, `Hello, ${profile.firstName}!`)}</p>}
          <h1 className="relative mt-1 max-w-md text-3xl font-extrabold leading-tight sm:text-4xl">{L('Лекарства с доставкой за 1 час', 'Dorilar 1 soatda yetkaziladi', 'Medicines delivered in 1 hour')}</h1>
          <p className="relative mt-2 max-w-md text-lg opacity-90">{L('Найдите лекарство, положите в корзину — курьер привезёт всё сразу.', 'Dorini toping, savatga soling — kuryer hammasini olib keladi.', 'Find it, add to cart — one courier brings everything.')}</p>
          <Link to="/search" search={{ q: '' }} className="relative mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-background px-5 text-lg font-bold text-primary"><LayoutGrid className="h-5 w-5" />{L('Все лекарства', 'Barcha dorilar', 'All medicines')}</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
          <Link to="/pharmacies" search={{ near: true }} className="flex flex-col justify-between rounded-3xl bg-accent p-5 text-accent-foreground"><MapPin className="h-8 w-8" /><b className="mt-3 text-lg leading-tight">{L('Аптеки рядом', 'Yaqin dorixonalar', 'Pharmacies nearby')}</b></Link>
          <Link to="/cart" className="flex flex-col justify-between rounded-3xl bg-secondary p-5 text-secondary-foreground"><Bike className="h-8 w-8" /><b className="mt-3 text-lg leading-tight">{L('Один курьер — все аптеки', 'Bitta kuryer — barcha dorixonalar', 'One courier, all pharmacies')}</b></Link>
        </div>
      </div>

      <div className="-mx-3 mt-6 flex gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-6 sm:px-0 lg:grid-cols-12">
        <CatBtn active={!cat} onClick={() => setCat(undefined)} icon={LayoutGrid} label={L('Все', 'Hammasi', 'All')} />
        {CATS.map(c => <CatBtn key={c.name} active={cat === c.name} onClick={() => setCat(c.name)} icon={c.icon} label={c.label[i]} />)}
      </div>

      <h2 className="mt-6 text-2xl font-extrabold">{cat ? CATS.find(c => c.name === cat)?.label[i] : L('Популярные лекарства', 'Ommabop dorilar', 'Popular medicines')}</h2>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {q.isLoading && Array.from({ length: 12 }, (_, k) => <Skeleton key={k} className="aspect-[3/5] rounded-2xl" />)}
        {q.isError && <p className="col-span-full text-destructive">{L('Не удалось загрузить', 'Yuklab bo‘lmadi', 'Could not load')}</p>}
        {q.data?.map(it => <ProductCard key={it.medicine.id} item={it} />)}
      </div>
    </div>
  );
}

function CatBtn({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: typeof Pill; label: string }) {
  return (
    <button onClick={onClick} className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center sm:w-auto">
      <span className={`grid h-16 w-16 place-items-center rounded-2xl transition ${active ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-primary hover:bg-secondary'}`}><Icon className="h-7 w-7" /></span>
      <span className={`text-xs font-semibold leading-tight ${active ? 'text-primary' : ''}`}>{label}</span>
    </button>
  );
}
