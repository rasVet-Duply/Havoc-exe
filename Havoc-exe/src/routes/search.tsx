import { createFileRoute, Link } from '@tanstack/react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { Loader2, SearchX } from 'lucide-react';
import { Skeleton } from '@project/components/ui/skeleton';
import { MedicineCard } from '../components/MedicineCard';
import { searchMedicines } from '../lib/catalog.functions';
import { useFmt } from '../lib/useFmt';
import { localize } from '../lib/i18n';

export const Route = createFileRoute('/search')({
  validateSearch: z.object({ q: z.string().catch(''), form: z.string().optional(), category: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Поиск лекарств — Havoc' }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q, form, category } = Route.useSearch();
  const query = useQuery({
    queryKey: ['medicines', 'search', { q, form, category }],
    queryFn: () => searchMedicines({ data: { q, form, category } }),
    placeholderData: keepPreviousData,
  });
  const { t, lang } = useFmt();
  const forms = query.data?.forms ?? [];
  const formLabel = (f: string) => { const m = query.data?.results.find(r => r.dosageForm === f); return m ? localize(m, lang).dosageForm : f; };
  return (
    <div className="container mx-auto max-w-4xl px-3 py-6 sm:px-4 sm:py-10">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{q ? `«${q}»` : t('search')}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {category && (
          <Link to="/search" search={{ q, form }} className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">{category} ✕</Link>
        )}
        <span className="text-sm text-muted-foreground">{t('form')}</span>
        <Link to="/search" search={{ q, category }} className={`rounded-full border px-3 py-1 text-sm ${!form ? 'border-primary text-primary' : ''}`}>{t('all')}</Link>
        {forms.map(f => (
          <Link key={f} to="/search" search={{ q, category, form: f }} className={`rounded-full border px-3 py-1 text-sm ${form === f ? 'border-primary text-primary' : ''}`}>{formLabel(f)}</Link>
        ))}
        {query.isFetching && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <div className="mt-6 space-y-3">
        {query.isLoading && [0, 1, 2].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        {query.isError && <p className="rounded-xl border border-destructive/40 p-4 text-destructive">{t('serverDown')}</p>}
        {query.data && query.data.results.length === 0 && (
          <div className="rounded-2xl border border-dashed p-6 text-center">
            <SearchX className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 font-semibold">{t('notFoundTitle')}</p>
            <p className="text-muted-foreground">{t('notFoundSub')}</p>
          </div>
        )}
        {!!query.data?.suggestions.length && <p className="pt-2 text-lg font-bold">{lang === 'en' ? 'Maybe you were looking for:' : lang === 'uz' ? 'Balki siz buni qidirgandirsiz:' : 'Возможно, вы искали:'}</p>}
        {query.data?.suggestions.map(m => <MedicineCard key={m.id} m={m} />)}
        {query.data && query.data.results.length > 1 && q && (
          <p className="text-sm text-muted-foreground">{t('foundN', { n: query.data.results.length })}</p>
        )}
        {query.data?.results.map(m => <MedicineCard key={m.id} m={m} />)}
      </div>
    </div>
  );
}
