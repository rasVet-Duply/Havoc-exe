import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'ru' | 'uz' | 'en';

export const REGIONS: { id: string; name: Record<Lang, string>; center: [number, number]; cities: string[] }[] = [
  { id: 'tashkent-city', name: { ru: 'г. Ташкент', uz: 'Toshkent shahri', en: 'Tashkent city' }, center: [41.311, 69.279], cities: ['Ташкент'] },
  { id: 'tashkent', name: { ru: 'Ташкентская обл.', uz: 'Toshkent viloyati', en: 'Tashkent region' }, center: [41.04, 69.36], cities: ['Нурафшон', 'Чирчик', 'Ангрен', 'Алмалык', 'Янгиюль'] },
  { id: 'samarkand', name: { ru: 'Самаркандская обл.', uz: 'Samarqand viloyati', en: 'Samarkand region' }, center: [39.654, 66.959], cities: ['Самарканд', 'Каттакурган', 'Ургут'] },
  { id: 'bukhara', name: { ru: 'Бухарская обл.', uz: 'Buxoro viloyati', en: 'Bukhara region' }, center: [39.767, 64.423], cities: ['Бухара', 'Каган', 'Гиждуван'] },
  { id: 'andijan', name: { ru: 'Андижанская обл.', uz: 'Andijon viloyati', en: 'Andijan region' }, center: [40.783, 72.344], cities: ['Андижан', 'Асака', 'Ханабад'] },
  { id: 'fergana', name: { ru: 'Ферганская обл.', uz: "Farg'ona viloyati", en: 'Fergana region' }, center: [40.384, 71.786], cities: ['Фергана', 'Коканд', 'Маргилан'] },
  { id: 'namangan', name: { ru: 'Наманганская обл.', uz: 'Namangan viloyati', en: 'Namangan region' }, center: [40.998, 71.672], cities: ['Наманган', 'Чуст', 'Пап'] },
  { id: 'navoi', name: { ru: 'Навоийская обл.', uz: 'Navoiy viloyati', en: 'Navoi region' }, center: [40.103, 65.374], cities: ['Навои', 'Зарафшан', 'Учкудук'] },
  { id: 'kashkadarya', name: { ru: 'Кашкадарьинская обл.', uz: 'Qashqadaryo viloyati', en: 'Kashkadarya region' }, center: [38.86, 65.79], cities: ['Карши', 'Шахрисабз', 'Китаб'] },
  { id: 'surkhandarya', name: { ru: 'Сурхандарьинская обл.', uz: 'Surxondaryo viloyati', en: 'Surkhandarya region' }, center: [37.224, 67.278], cities: ['Термез', 'Денау', 'Шерабад'] },
  { id: 'jizzakh', name: { ru: 'Джизакская обл.', uz: 'Jizzax viloyati', en: 'Jizzakh region' }, center: [40.116, 67.842], cities: ['Джизак', 'Гагарин'] },
  { id: 'syrdarya', name: { ru: 'Сырдарьинская обл.', uz: 'Sirdaryo viloyati', en: 'Syrdarya region' }, center: [40.489, 68.784], cities: ['Гулистан', 'Янгиер', 'Ширин'] },
  { id: 'khorezm', name: { ru: 'Хорезмская обл.', uz: 'Xorazm viloyati', en: 'Khorezm region' }, center: [41.55, 60.633], cities: ['Ургенч', 'Хива'] },
  { id: 'karakalpakstan', name: { ru: 'Респ. Каракалпакстан', uz: "Qoraqalpog'iston Resp.", en: 'Karakalpakstan' }, center: [42.46, 59.6], cities: ['Нукус', 'Ходжейли', 'Турткуль'] },
];

import { DICT, type TKey } from './dict';
import type { Medicine } from './types';
export type { TKey };

export type Profile = {
  phone: string; firstName: string; lastName: string; age: number;
  regionId: string; city: string; district: string; street: string; apartment: string;
};
type Prefs = { lang: Lang; regionId: string; city: string };
const KEY = 'medifind:prefs';
const PKEY = 'medifind:profile';
const SEEN = 'medifind:welcomed';
const DEFAULT: Prefs = { lang: 'ru', regionId: 'tashkent-city', city: 'Ташкент' };

type Ctx = {
  prefs: Prefs; ready: boolean; welcomed: boolean; profile: Profile | null;
  setPrefs: (p: Prefs) => void; setProfile: (p: Profile | null) => void; markWelcomed: () => void;
  t: (k: TKey, vars?: Record<string, string | number>) => string;
};
const C = createContext<Ctx | null>(null);

function read<T>(k: string): T | null { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch { return null; } }
function write(k: string, v: unknown) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setState] = useState<Prefs>(DEFAULT);
  const [profile, setProf] = useState<Profile | null>(null);
  const [welcomed, setWelcomed] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const p = read<Prefs>(KEY); if (p) setState({ ...DEFAULT, ...p });
    setProf(read<Profile>(PKEY));
    setWelcomed(Boolean(read<boolean>(SEEN)));
    setReady(true);
  }, []);
  useEffect(() => { document.documentElement.lang = prefs.lang; }, [prefs.lang]);
  const value: Ctx = {
    prefs, ready, welcomed, profile,
    setPrefs: p => { setState(p); write(KEY, p); },
    setProfile: p => { setProf(p); write(PKEY, p); },
    markWelcomed: () => { setWelcomed(true); write(SEEN, true); },
    t: (k, vars) => {
      let s: string = DICT[k][prefs.lang];
      if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, String(b));
      return s;
    },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function usePrefs() {
  const c = useContext(C);
  if (!c) throw new Error('PrefsProvider missing');
  return { ...c, region: REGIONS.find(r => r.id === c.prefs.regionId) ?? REGIONS[0] };
}

const LOCALIZED = ['name', 'activeIngredient', 'dosageForm', 'strength', 'manufacturer', 'category', 'prescription', 'description', 'howItWorks', 'usage', 'contraindications', 'sideEffects', 'storage'] as const;
/** Medicine text in the chosen language, from the auto-translated JSON; falls back to Russian. */
export function localize(m: Medicine, lang: Lang): Medicine {
  if (lang === 'ru' || !m.translations) return m;
  try {
    const tr = JSON.parse(m.translations.replace(/^```(json)?|```$/g, '').trim())[lang] ?? {};
    const out = { ...m };
    for (const k of LOCALIZED) if (typeof tr[k] === 'string' && tr[k]) out[k] = tr[k];
    return out;
  } catch { return m; }
}
