import { createFileRoute } from '@tanstack/react-router';
import { Faq, Steps } from '../components/Info';
import { MedicalDisclaimer } from '../components/Layout';
import { usePrefs, type Lang } from '../lib/i18n';

const TXT: Record<Lang, { h: string; p: string; st: string; list: string[]; mh: string; mp: string }> = {
  ru: { h: 'Как работает Havoc', p: 'Havoc объединяет поиск лекарств, справочную информацию с указанием источника, карту аптек, наличие и цены. Аптеки обновляют данные, администраторы проверяют аптеки и источники.', st: 'Статусы наличия',
    list: ['В наличии — аптека подтвердила наличие.', 'Осталось мало — аптека передала точное количество.', 'Нет в наличии — препарата нет.', 'Наличие уточняется — данные не подтверждены.', 'Данные устарели — не обновлялись более 3 дней.'],
    mh: 'Медицинская достоверность', mp: 'Мы не генерируем дозировки и рекомендации и не ставим диагнозы. Для каждого препарата указан источник и дата актуализации.' },
  uz: { h: 'Havoc qanday ishlaydi', p: 'Havoc dori qidiruvi, manbasi ko‘rsatilgan ma’lumotlar, dorixonalar xaritasi, mavjudlik va narxlarni birlashtiradi. Dorixonalar ma’lumotni yangilaydi, administratorlar tekshiradi.', st: 'Mavjudlik holatlari',
    list: ['Mavjud — dorixona tasdiqlagan.', 'Kam qoldi — dorixona aniq miqdorni bergan.', 'Mavjud emas — dori yo‘q.', 'Aniqlanmoqda — ma’lumot tasdiqlanmagan.', 'Ma’lumot eskirgan — 3 kundan ortiq yangilanmagan.'],
    mh: 'Tibbiy ishonchlilik', mp: 'Biz doza va tavsiyalar yaratmaymiz, tashxis qo‘ymaymiz. Har bir dori uchun manba va yangilanish sanasi ko‘rsatilgan.' },
  en: { h: 'How Havoc works', p: 'Havoc brings together medicine search, sourced reference information, a pharmacy map, availability and prices. Pharmacies update their data; administrators verify pharmacies and sources.', st: 'Stock statuses',
    list: ['In stock — confirmed by the pharmacy.', 'Low stock — the pharmacy reported an exact quantity.', 'Out of stock — not available.', 'Being confirmed — data not confirmed.', 'Data outdated — not updated for over 3 days.'],
    mh: 'Medical reliability', mp: 'We never generate doses or recommendations and do not diagnose. Every medicine shows its source and update date.' },
};

export const Route = createFileRoute('/how-it-works')({
  head: () => ({ meta: [{ title: 'Havoc' }] }),
  component: How,
});

function How() {
  const { prefs } = usePrefs();
  const x = TXT[prefs.lang];
  return (
    <div className="container mx-auto max-w-5xl space-y-10 px-4 py-8 sm:py-10">
      <div><h1 className="text-2xl font-extrabold sm:text-3xl">{x.h}</h1><p className="mt-3 max-w-2xl text-muted-foreground">{x.p}</p></div>
      <Steps />
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border p-5"><h3 className="font-bold">{x.st}</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">{x.list.map(l => <li key={l}>{l}</li>)}</ul>
        </div>
        <div className="rounded-2xl border p-5"><h3 className="font-bold">{x.mh}</h3><p className="mt-2 text-sm text-muted-foreground">{x.mp}</p></div>
      </section>
      <Faq />
      <MedicalDisclaimer />
    </div>
  );
}
