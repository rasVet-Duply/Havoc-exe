import { allMedicines, allOffers, allPharmacies, mutate, newId } from './data.server';
import type { Medicine, Pharmacy } from './types';

type In<T> = { data: T };

// В прототипе админ-панель открыта без входа: все изменения хранятся только на этом устройстве.
export async function adminData() {
  const [medicines, pharmacies, offers] = await Promise.all([allMedicines(true), allPharmacies(true), allOffers()]);
  return { medicines, pharmacies, offers };
}

export type MedicineInput = Omit<Medicine, 'id' | 'infoUpdated' | 'translations'> & { id?: string };
export async function saveMedicine({ data }: In<MedicineInput>) {
  mutate(db => {
    const day = new Date().toISOString().slice(0, 10);
    if (data.id) {
      const i = db.medicines.findIndex(m => m.id === data.id);
      if (i >= 0) { db.medicines[i] = { ...db.medicines[i], ...data, id: data.id, infoUpdated: day }; return; }
    }
    db.medicines.push({ ...data, id: newId('m'), infoUpdated: day, translations: '' });
  });
}

export type PharmacyInput = Omit<Pharmacy, 'id'> & { id?: string };
export async function savePharmacy({ data }: In<PharmacyInput>) {
  mutate(db => {
    if (data.id) {
      const i = db.pharmacies.findIndex(p => p.id === data.id);
      if (i >= 0) { db.pharmacies[i] = { ...db.pharmacies[i], ...data, id: data.id }; return; }
    }
    db.pharmacies.push({ ...data, id: newId('p') });
  });
}

export async function saveOffer({ data }: In<{ pharmacyId: string; medicineId: string; price: number | null; status: 'In stock' | 'Low stock' | 'Out of stock' | 'Unconfirmed' }>) {
  mutate(db => {
    const now = new Date().toISOString();
    const o = db.offers.find(x => x.pharmacyId === data.pharmacyId && x.medicineId === data.medicineId);
    if (o) { o.price = data.price; o.status = data.status; o.stockUpdated = now; o.seeded = false; return; }
    db.offers.push({ id: newId('o'), pharmacyId: data.pharmacyId, medicineId: data.medicineId, price: data.price, status: data.status, stockUpdated: now, seeded: false });
  });
}

export async function deleteOffer({ data }: In<{ id: string }>) {
  mutate(db => { db.offers = db.offers.filter(o => o.id !== data.id); });
}
