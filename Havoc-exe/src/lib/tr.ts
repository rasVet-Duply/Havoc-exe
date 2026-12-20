import { usePrefs, type Lang } from './i18n';

type T3 = Record<Lang, string>;
const S = {
  cart: { ru: 'Корзина', uz: 'Savat', en: 'Cart' },
  addToCart: { ru: 'В корзину', uz: 'Savatga', en: 'Add to cart' },
  added: { ru: 'Добавлено в корзину', uz: 'Savatga qo‘shildi', en: 'Added to cart' },
  emptyCart: { ru: 'Корзина пуста', uz: 'Savat bo‘sh', en: 'Your cart is empty' },
  emptyHint: { ru: 'Найдите лекарство и нажмите «В корзину» у нужной аптеки.', uz: 'Dorini toping va kerakli dorixonada «Savatga» tugmasini bosing.', en: 'Find a medicine and tap “Add to cart” next to a pharmacy.' },
  subtotal: { ru: 'Лекарства', uz: 'Dorilar', en: 'Medicines' },
  deliveryFee: { ru: 'Доставка (один курьер)', uz: 'Yetkazish (bitta kuryer)', en: 'Delivery (one courier)' },
  total: { ru: 'Итого', uz: 'Jami', en: 'Total' },
  address: { ru: 'Адрес доставки', uz: 'Yetkazish manzili', en: 'Delivery address' },
  checkout: { ru: 'Оформить заказ (демо)', uz: 'Buyurtma berish (demo)', en: 'Place order (demo)' },
  oneCourier: { ru: 'Все лекарства соберёт и привезёт один курьер — даже из разных аптек.', uz: 'Barcha dorilarni bitta kuryer — hatto turli dorixonalardan — yig‘ib olib keladi.', en: 'One courier collects everything — even from different pharmacies — and brings it to you.' },
  demoOrder: { ru: 'Демо-заказ: оплата не списывается, курьер виртуальный.', uz: 'Demo buyurtma: to‘lov olinmaydi, kuryer virtual.', en: 'Demo order: no payment is taken, the courier is simulated.' },
  needLogin: { ru: 'Войдите, чтобы оформить заказ', uz: 'Buyurtma uchun kiring', en: 'Sign in to place an order' },
  myOrders: { ru: 'Мои заказы', uz: 'Buyurtmalarim', en: 'My orders' },
  noOrders: { ru: 'Заказов пока нет', uz: 'Hali buyurtmalar yo‘q', en: 'No orders yet' },
  arrivesIn: { ru: 'Прибудет через {m} мин', uz: '{m} daqiqada yetib keladi', en: 'Arrives in {m} min' },
  delivered: { ru: 'Доставлено', uz: 'Yetkazildi', en: 'Delivered' },
  track: { ru: 'Отследить', uz: 'Kuzatish', en: 'Track' },
  order: { ru: 'Заказ', uz: 'Buyurtma', en: 'Order' },
  courier: { ru: 'Ваш курьер', uz: 'Kuryeringiz', en: 'Your courier' },
  route: { ru: 'Маршрут курьера', uz: 'Kuryer yo‘nalishi', en: 'Courier route' },
  you: { ru: 'Вы', uz: 'Siz', en: 'You' },
  accepted: { ru: 'Заказ принят', uz: 'Buyurtma qabul qilindi', en: 'Order accepted' },
  collecting: { ru: 'Курьер собирает лекарства', uz: 'Kuryer dorilarni yig‘moqda', en: 'Courier is collecting' },
  onTheWay: { ru: 'Курьер в пути', uz: 'Kuryer yo‘lda', en: 'On the way' },
  items: { ru: 'Состав заказа', uz: 'Buyurtma tarkibi', en: 'Order items' },
  pcs: { ru: 'шт.', uz: 'dona', en: 'pcs' },
  light: { ru: 'Светлая тема', uz: 'Yorug‘ mavzu', en: 'Light mode' },
  dark: { ru: 'Тёмная тема', uz: 'Qorong‘i mavzu', en: 'Dark mode' },
  remove: { ru: 'Удалить', uz: 'O‘chirish', en: 'Remove' },
  rxNote: { ru: 'Рецептурные препараты курьер передаст только при предъявлении рецепта.', uz: 'Retseptli dorilarni kuryer faqat retsept ko‘rsatilganda topshiradi.', en: 'Prescription medicines are handed over only on showing a prescription.' },
  agree: { ru: 'Я принимаю условия использования и даю согласие на обработку данных', uz: 'Foydalanish shartlarini qabul qilaman va ma’lumotlarni qayta ishlashga roziman', en: 'I accept the terms of use and consent to data processing' },
} satisfies Record<string, T3>;
export type SKey = keyof typeof S;

export function useTr() {
  const { prefs } = usePrefs();
  return (k: SKey, vars?: Record<string, string | number>) => {
    let s = S[k][prefs.lang];
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, String(b));
    return s;
  };
}
