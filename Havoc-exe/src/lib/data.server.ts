// Локальная «база данных» Havoc: каталог лежит в приложении, а изменения из админ-панели сохраняются на телефоне (localStorage).
import type { Medicine, Offer, Pharmacy } from './types';
import { buildMedicines, buildOffers, buildPharmacies, hash, type SeedOffer } from './seed';

export const STALE_HOURS = 72;
export type { Medicine, Offer, Pharmacy };

type DB = { medicines: Medicine[]; pharmacies: Pharmacy[]; offers: SeedOffer[] };
const KEY = 'havoc:db:v1';
let mem: DB | null = null;

function load(): DB {
  if (mem) return mem;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (raw) { mem = JSON.parse(raw) as DB; return mem; }
  } catch { /* повреждённые данные — начинаем с демо-каталога */ }
  const medicines = buildMedicines(), pharmacies = buildPharmacies();
  mem = { medicines, pharmacies, offers: buildOffers(medicines, pharmacies) };
  return mem;
}
export function mutate(fn: (db: DB) => void) {
  const db = load();
  fn(db);
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* память переполнена */ }
}
export const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

const offerTime = (o: SeedOffer) => {
  if (!o.seeded) return o.stockUpdated || null;
  // демо-остатки всегда «свежие» (несколько часов назад), у ~5% — устаревшие
  const h = hash(`t${o.id}`);
  const hours = h < 0.05 ? 100 + h * 800 : 1 + h * 40;
  return new Date(Date.now() - hours * 3600_000).toISOString();
};
export const toOffer = (o: SeedOffer): Offer => {
  const updated = offerTime(o);
  const stale = !updated || Date.now() - new Date(updated).getTime() > STALE_HOURS * 3600_000;
  return { id: o.id, medicineId: o.medicineId, pharmacyId: o.pharmacyId, price: o.price ?? null, status: o.status || 'Unconfirmed', stockUpdated: updated, stale };
};

const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name, 'ru');
export async function allMedicines(includeHidden = false) {
  return load().medicines.filter(m => includeHidden || !m.hidden).slice().sort(byName);
}
export async function allPharmacies(includeHidden = false) {
  return load().pharmacies.filter(p => includeHidden || (!p.hidden && p.verificationStatus !== 'Rejected' && p.verificationStatus !== 'Pending')).slice().sort(byName);
}
export async function allOffers() { return load().offers.map(toOffer); }

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Score: exact/prefix/contains match first, then typo-tolerant word distance.
export function scoreMedicine(m: Medicine, rawQuery: string) {
  const q = norm(rawQuery);
  if (!q) return 0;
  const hay = [norm(m.name), norm(m.activeIngredient)];
  try {
    const tr = JSON.parse(m.translations || '{}');
    for (const l of ['uz', 'en']) for (const k of ['name', 'activeIngredient']) if (tr[l]?.[k]) hay.push(norm(tr[l][k]));
  } catch { /* untranslated */ }
  if (hay[0] === q) return 100;
  if (hay.some(h => h.startsWith(q))) return 80;
  if (hay.some(h => h.includes(q))) return 60;
  const words = hay.join(' ').split(/[\s+(),]+/).filter(Boolean);
  const best = Math.min(...words.map(w => lev(q, w.slice(0, Math.max(q.length, 3)))));
  const allowed = q.length <= 4 ? 1 : q.length <= 8 ? 2 : 3;
  return best <= allowed ? 40 - best * 5 : 0;
}
