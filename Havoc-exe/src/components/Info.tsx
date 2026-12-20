import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@project/components/ui/accordion';
import { usePrefs, type Lang } from '../lib/i18n';

const STEPS: Record<Lang, { title: string; items: string[] }> = {
  ru: { title: 'Как это работает', items: ['Введите название препарата или действующее вещество', 'Проверьте название, форму выпуска и дозировку', 'Изучите справочную информацию и источник', 'Выберите аптеку на карте и свяжитесь с ней'] },
  uz: { title: 'Qanday ishlaydi', items: ['Dori nomini yoki ta’sir etuvchi moddani kiriting', 'Nomi, shakli va dozasini tekshiring', 'Ma’lumot va manbani o‘rganing', 'Xaritada dorixonani tanlang va bog‘laning'] },
  en: { title: 'How it works', items: ['Type a medicine name or active ingredient', 'Check the exact name, form and strength', 'Read the reference information and its source', 'Pick a pharmacy on the map and contact it'] },
};

const FAQ: Record<Lang, { title: string; qa: [string, string][] }> = {
  ru: { title: 'Вопросы и ответы', qa: [
    ['Havoc ставит диагнозы или назначает лечение?', 'Нет. Havoc — информационно-поисковая платформа. Решение о применении препарата принимает врач или фармацевт.'],
    ['Насколько точны данные о наличии?', 'Наличие передают аптеки. Для каждой записи указано время обновления; данные старше 3 дней помечаются как устаревшие.'],
    ['Можно ли заменить препарат аналогом?', 'Препараты с одинаковым веществом не всегда взаимозаменяемы. Замену нужно согласовать с врачом или фармацевтом.'],
    ['Почему аптеки помечены как «Демо»?', 'Платформа работает в демонстрационном режиме: аптеки, цены и остатки тестовые.'],
  ] },
  uz: { title: 'Savol va javoblar', qa: [
    ['Havoc tashxis qo‘yadimi yoki davolash tayinlaydimi?', 'Yo‘q. Havoc — axborot-qidiruv platformasi. Dorini qo‘llash haqida shifokor yoki farmatsevt qaror qiladi.'],
    ['Mavjudlik ma’lumotlari qanchalik aniq?', 'Ma’lumotlarni dorixonalar beradi. Har bir yozuvda yangilanish vaqti ko‘rsatilgan; 3 kundan eski ma’lumotlar eskirgan deb belgilanadi.'],
    ['Dorini analog bilan almashtirish mumkinmi?', 'Bir xil moddali dorilar har doim ham almashinuvchan emas. Almashtirishni shifokor yoki farmatsevt bilan kelishing.'],
    ['Nega dorixonalar «Demo» deb belgilangan?', 'Platforma demo rejimda ishlaydi: dorixonalar, narxlar va qoldiqlar sinov uchun.'],
  ] },
  en: { title: 'Questions and answers', qa: [
    ['Does Havoc diagnose or prescribe?', 'No. Havoc is an information and search platform. A doctor or pharmacist decides on any medicine use.'],
    ['How accurate is stock data?', 'Pharmacies report stock. Every record shows when it was updated; data older than 3 days is marked as outdated.'],
    ['Can I swap a medicine for an analog?', 'Medicines with the same ingredient are not always interchangeable. Agree any substitution with a doctor or pharmacist.'],
    ['Why are pharmacies marked “Demo”?', 'The platform runs in demo mode: pharmacies, prices and stock are test data.'],
  ] },
};

export function Steps() {
  const { prefs } = usePrefs();
  const s = STEPS[prefs.lang];
  return (
    <section>
      <h2 className="text-2xl font-bold">{s.title}</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {s.items.map((it, i) => (
          <li key={it} className="rounded-2xl bg-muted/60 p-5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
            <p className="mt-3 font-medium">{it}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq() {
  const { prefs } = usePrefs();
  const f = FAQ[prefs.lang];
  return (
    <section>
      <h2 className="text-2xl font-bold">{f.title}</h2>
      <Accordion type="single" collapsible className="mt-4 rounded-2xl border bg-card px-5">
        {f.qa.map(([q, a]) => (
          <AccordionItem key={q} value={q}><AccordionTrigger className="text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
