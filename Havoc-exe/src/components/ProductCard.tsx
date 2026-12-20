import { Link } from '@tanstack/react-router';
import { Pill } from 'lucide-react';
import type { Medicine } from '../lib/types';
import { localize } from '../lib/i18n';
import { useFmt } from '../lib/useFmt';
import { AddToCart } from './AddToCart';

export type ShowItem = { medicine: Medicine; minPrice: number | null; best: { offerId: string; pharmacyId: string; pharmacyName: string } | null };

export function ProductCard({ item }: { item: ShowItem }) {
  const f = useFmt();
  const m = localize(item.medicine, f.lang);
  const from = f.lang === 'en' ? 'from' : f.lang === 'uz' ? 'dan' : 'от';
  return (
    <Link to="/medicines/$id" params={{ id: m.id }} className="group flex flex-col overflow-hidden rounded-2xl transition hover:shadow-xl">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted">
        {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
          : <div className="grid h-full place-items-center bg-gradient-to-br from-secondary to-muted"><Pill className="h-14 w-14 text-primary/60" /></div>}
        {item.medicine.prescription === 'По рецепту' && <span className="absolute left-2 top-2 rounded-md bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">{f.rx(item.medicine.prescription)}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <p className="text-lg font-extrabold leading-tight">{item.minPrice != null ? <><span className="text-sm font-medium text-muted-foreground">{from} </span>{f.price(item.minPrice)}</> : <span className="text-sm text-muted-foreground">{f.price(null)}</span>}</p>
        <p className="line-clamp-2 text-[15px] leading-snug">{m.name} {m.strength}</p>
        <p className="truncate text-xs text-muted-foreground">{m.dosageForm}</p>
        <div className="mt-auto pt-2">
          {item.best && item.minPrice != null && (
            <div className="[&>button]:w-full">
              <AddToCart item={{ offerId: item.best.offerId, medicineId: m.id, name: m.name, strength: m.strength, pharmacyId: item.best.pharmacyId, pharmacyName: item.best.pharmacyName, price: item.minPrice }} />
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
