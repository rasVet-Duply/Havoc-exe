import { useSyncExternalStore } from 'react';

export type CartItem = {
  offerId: string; medicineId: string; name: string; strength: string;
  pharmacyId: string; pharmacyName: string; price: number; qty: number;
};
export type Order = {
  id: string; createdAt: number; items: CartItem[]; subtotal: number; deliveryFee: number; total: number;
  etaMin: number; address: string; courier: { name: string; phone: string; vehicle: string };
};

const CART = 'havoc:cart';
const ORDERS = 'havoc:orders';
const listeners = new Set<() => void>();
const cache: Record<string, { raw: string | null; val: unknown }> = {};

function read<T>(k: string, fb: T): T {
  if (typeof window === 'undefined') return fb;
  const raw = localStorage.getItem(k);
  if (cache[k]?.raw === raw) return cache[k].val as T;
  let val: T = fb;
  try { if (raw) val = JSON.parse(raw); } catch { /* ignore */ }
  cache[k] = { raw, val };
  return val;
}
function write(k: string, v: unknown) { localStorage.setItem(k, JSON.stringify(v)); listeners.forEach(l => l()); }
function subscribe(l: () => void) { listeners.add(l); window.addEventListener('storage', l); return () => { listeners.delete(l); window.removeEventListener('storage', l); }; }

const EMPTY_C: CartItem[] = [];
const EMPTY_O: Order[] = [];
export const useCart = () => useSyncExternalStore(subscribe, () => read(CART, EMPTY_C), () => EMPTY_C);
export const useOrders = () => useSyncExternalStore(subscribe, () => read(ORDERS, EMPTY_O), () => EMPTY_O);

export const DELIVERY_FEE = 15000;

export function addToCart(item: Omit<CartItem, 'qty'>) {
  const c = read(CART, EMPTY_C);
  const ex = c.find(i => i.offerId === item.offerId);
  write(CART, ex ? c.map(i => i.offerId === item.offerId ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...item, qty: 1 }]);
}
export function setQty(offerId: string, qty: number) {
  const c = read(CART, EMPTY_C);
  write(CART, qty <= 0 ? c.filter(i => i.offerId !== offerId) : c.map(i => i.offerId === offerId ? { ...i, qty } : i));
}
export function clearCart() { write(CART, []); }

const COURIERS = [
  { name: 'Азиз Каримов', phone: '+998 90 123-45-67', vehicle: 'Chevrolet Spark · 01 A 777 AA' },
  { name: 'Дилшод Рахимов', phone: '+998 93 765-43-21', vehicle: 'Скутер · Yamaha' },
  { name: 'Сардор Усманов', phone: '+998 97 222-33-44', vehicle: 'Chevrolet Cobalt · 01 B 123 BC' },
];

export function placeOrder(address: string): Order {
  const items = read(CART, EMPTY_C);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const pharmacies = new Set(items.map(i => i.pharmacyId)).size;
  const order: Order = {
    id: 'HV-' + Math.floor(100000 + Math.random() * 900000),
    createdAt: Date.now(), items, subtotal, deliveryFee: DELIVERY_FEE, total: subtotal + DELIVERY_FEE,
    etaMin: 25 + pharmacies * 10 + Math.floor(Math.random() * 10),
    address, courier: COURIERS[Math.floor(Math.random() * COURIERS.length)],
  };
  write(ORDERS, [order, ...read(ORDERS, EMPTY_O)]);
  write(CART, []);
  return order;
}

/** Demo progress 0..1 based on elapsed time vs ETA. */
export function orderProgress(o: Order, now: number) {
  return Math.min(1, Math.max(0, (now - o.createdAt) / (o.etaMin * 60000)));
}
export const STAGES = ['accepted', 'collecting', 'onTheWay', 'delivered'] as const;
export function stageOf(p: number) { return p >= 1 ? 3 : p >= 0.4 ? 2 : p >= 0.12 ? 1 : 0; }
