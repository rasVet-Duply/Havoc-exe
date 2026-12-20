import { usePrefs } from './i18n';
import type { TKey } from './dict';

const STATUS_KEY: Record<string, { k: TKey; cls: string }> = {
  'In stock': { k: 'stIn', cls: 'bg-secondary text-secondary-foreground' },
  'Low stock': { k: 'stLow', cls: 'bg-amber-100 text-amber-900' },
  'Out of stock': { k: 'stOut', cls: 'bg-muted text-muted-foreground' },
  'Unconfirmed': { k: 'stUnc', cls: 'bg-sky-100 text-sky-900' },
};
const VER: Record<string, TKey> = { Demo: 'vDemo', Pending: 'vPending', Verified: 'vVerified', Rejected: 'vRejected' };
const LOCALE = { ru: 'ru-RU', uz: 'uz-Latn-UZ', en: 'en-GB' } as const;

/** Language-aware labels and formatting for the public pages. */
export function useFmt() {
  const { t, prefs } = usePrefs();
  const loc = LOCALE[prefs.lang];
  return {
    t,
    lang: prefs.lang,
    status: (status: string, stale: boolean) => {
      if (stale && status !== 'Unconfirmed') return { label: t('stStale'), cls: 'bg-orange-100 text-orange-900' };
      const s = STATUS_KEY[status] ?? STATUS_KEY.Unconfirmed;
      return { label: t(s.k), cls: s.cls };
    },
    verification: (v: string) => t(VER[v] ?? 'vPending'),
    dateTime: (iso: string | null) => iso
      ? new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
      : t('unknown'),
    date: (iso: string) => iso ? new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : '—',
    price: (p: number | null) => (p == null ? t('priceUnconfirmed') : `${p.toLocaleString('ru-RU')} ${t('sum')}`),
    rx: (v: string) => (v === 'По рецепту' ? t('rx') : v === 'Без рецепта' ? t('otc') : v),
  };
}
