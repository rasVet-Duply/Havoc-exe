export const STATUS: Record<string, { label: string; cls: string }> = {
  'In stock': { label: 'В наличии', cls: 'bg-secondary text-secondary-foreground' },
  'Low stock': { label: 'Осталось мало', cls: 'bg-amber-100 text-amber-900' },
  'Out of stock': { label: 'Нет в наличии', cls: 'bg-muted text-muted-foreground' },
  'Unconfirmed': { label: 'Наличие уточняется', cls: 'bg-sky-100 text-sky-900' },
};

export function statusInfo(status: string, stale: boolean) {
  if (stale && status !== 'Unconfirmed') return { label: 'Данные устарели', cls: 'bg-orange-100 text-orange-900' };
  return STATUS[status] ?? STATUS.Unconfirmed;
}

export const VERIFICATION: Record<string, string> = {
  Demo: 'Демо-данные', Pending: 'На проверке', Verified: 'Проверена', Rejected: 'Отклонена',
};

const fmt = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const fmtDate = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'long', year: 'numeric' });
export const formatDateTime = (iso: string | null) => (iso ? fmt.format(new Date(iso)) : 'неизвестно');
export const formatDate = (iso: string) => (iso ? fmtDate.format(new Date(iso)) : '—');
export const formatPrice = (p: number | null) => (p == null ? 'Цена не подтверждена' : `${p.toLocaleString('ru-RU')} сум`);

export function distanceKm(a: [number, number], b: [number, number]) {
  const R = 6371, toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b[0] - a[0]), dLon = toR(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const RECENT_KEY = 'medifind:recent';
export function pushRecent(m: { id: string; name: string; strength: string }) {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as typeof m[];
    const next = [m, ...list.filter(x => x.id !== m.id)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch { /* storage unavailable */ }
}
