import { Link } from '@tanstack/react-router';
import { ChevronRight, Pill } from 'lucide-react';
import { Badge } from '@project/components/ui/badge';
import type { Medicine } from '../lib/types';
import { localize } from '../lib/i18n';
import { useFmt } from '../lib/useFmt';

export function MedicineCard({ m: raw }: { m: Medicine }) {
  const f = useFmt();
  const m = localize(raw, f.lang);
  return (
    <Link to="/medicines/$id" params={{ id: m.id }}
      className="group flex items-center gap-3 rounded-2xl border bg-card p-3 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:gap-4 sm:p-4">
      <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary/10 text-primary sm:h-16 sm:w-16">
        {m.photo ? <img src={m.photo} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Pill />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-bold">{m.name}</span>
          <span className="text-muted-foreground">{m.strength}</span>
          {raw.prescription && <Badge variant={raw.prescription === 'По рецепту' ? 'destructive' : 'secondary'} className="font-medium">{f.rx(raw.prescription)}</Badge>}
        </div>
        <p className="truncate text-sm text-muted-foreground">{m.activeIngredient} · {m.dosageForm}</p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:text-primary" />
    </Link>
  );
}
