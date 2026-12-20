import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { Search } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { localize, usePrefs } from '../lib/i18n';
import { searchMedicines } from '../lib/catalog.functions';

export function SearchBox({ initial = '', size = 'lg' }: { initial?: string; size?: 'lg' | 'md' }) {
  const navigate = useNavigate();
  const { t, prefs } = usePrefs();
  const [q, setQ] = useState(initial);
  const [focused, setFocused] = useState(false);
  const [dq] = useDebounce(q.trim(), 250);
  useEffect(() => { setQ(initial); }, [initial]);
  const suggest = useQuery({
    queryKey: ['medicines', 'suggest', dq],
    queryFn: () => searchMedicines({ data: { q: dq } }),
    enabled: dq.length >= 2,
  });
  const go = (e?: React.FormEvent) => {
    e?.preventDefault();
    setFocused(false);
    navigate({ to: '/search', search: { q: q.trim() } });
  };
  const items = (suggest.data?.results ?? []).slice(0, 6).map(m => localize(m, prefs.lang));
  return (
    <form onSubmit={go} className="relative w-full">
      <div className={`flex items-center gap-2 rounded-2xl border bg-card p-2 shadow-lg ${size === 'lg' ? 'pl-4' : 'p-1 pl-3 shadow-sm rounded-xl'}`}>
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          value={q} onChange={e => setQ(e.target.value)} onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={t('searchPh')}
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground ${size === 'lg' ? 'text-base md:text-lg' : 'text-sm'}`}
          aria-label="Поиск лекарства"
        />
        <Button type="submit" size={size === 'lg' ? 'lg' : 'sm'} className="shrink-0 rounded-xl">
          {t('find')}
        </Button>
      </div>
      {focused && dq.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover shadow-xl">
          {suggest.isLoading && <p className="p-3 text-sm text-muted-foreground">{t('searching')}</p>}
          {!suggest.isLoading && items.length === 0 && <p className="p-3 text-sm text-muted-foreground">{t('nothing')}</p>}
          {items.map(m => (
            <Link key={m.id} to="/medicines/$id" params={{ id: m.id }} className="flex flex-col px-4 py-2.5 hover:bg-muted">
              <span className="font-semibold">{m.name} <span className="font-normal text-muted-foreground">{m.strength}</span></span>
              <span className="text-xs text-muted-foreground">{m.activeIngredient} · {m.dosageForm}</span>
            </Link>
          ))}
        </div>
      )}
    </form>
  );
}
