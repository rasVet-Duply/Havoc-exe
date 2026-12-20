import { allMedicines, allOffers, allPharmacies, scoreMedicine } from './data.server';

type In<T> = { data: T };

export async function searchMedicines({ data }: In<{ q: string; form?: string; category?: string }>) {
  const meds = await allMedicines();
  const forms = [...new Set(meds.map(m => m.dosageForm).filter(Boolean))].sort();
  let list = meds;
  if (data.category) list = list.filter(m => m.category === data.category);
  if (data.q.trim()) {
    list = list.map(m => ({ m, s: scoreMedicine(m, data.q) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.m);
  }
  if (data.form) list = list.filter(m => m.dosageForm === data.form);
  const suggestions = list.length ? [] : meds.filter(m => !data.category || m.category === data.category).slice(0, 12);
  return { results: list, forms, suggestions };
}

export async function listCategories() {
  const meds = await allMedicines();
  const counts = new Map<string, number>();
  meds.forEach(m => m.category && counts.set(m.category, (counts.get(m.category) ?? 0) + 1));
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

export async function getMedicine({ data }: In<{ id: string }>) {
  const [meds, pharmacies, offers] = await Promise.all([allMedicines(), allPharmacies(), allOffers()]);
  const medicine = meds.find(m => m.id === data.id);
  if (!medicine) return null;
  const analogs = meds.filter(m => m.id !== medicine.id && m.activeIngredient.toLowerCase() === medicine.activeIngredient.toLowerCase());
  const pById = new Map(pharmacies.map(p => [p.id, p]));
  const availability = offers
    .filter(o => o.medicineId === medicine.id && pById.has(o.pharmacyId))
    .map(o => ({ offer: o, pharmacy: pById.get(o.pharmacyId)! }));
  return { medicine, analogs, availability };
}

export async function listPharmacies({ data }: In<{ medicineId?: string }>) {
  const [pharmacies, offers, meds] = await Promise.all([allPharmacies(), allOffers(), allMedicines()]);
  const medicine = data.medicineId ? meds.find(m => m.id === data.medicineId) ?? null : null;
  return {
    medicine: medicine ? { id: medicine.id, name: medicine.name, strength: medicine.strength } : null,
    medicines: meds,
    pharmacies: pharmacies.map(p => ({
      pharmacy: p,
      offer: medicine ? offers.find(o => o.pharmacyId === p.id && o.medicineId === medicine.id) ?? null : null,
    })),
  };
}

export async function getPharmacy({ data }: In<{ id: string }>) {
  const [pharmacies, offers, meds] = await Promise.all([allPharmacies(), allOffers(), allMedicines()]);
  const pharmacy = pharmacies.find(p => p.id === data.id);
  if (!pharmacy) return null;
  const mById = new Map(meds.map(m => [m.id, m]));
  const items = offers
    .filter(o => o.pharmacyId === pharmacy.id && mById.has(o.medicineId))
    .map(o => ({ offer: o, medicine: mById.get(o.medicineId)! }))
    .sort((a, b) => a.medicine.name.localeCompare(b.medicine.name));
  return { pharmacy, items };
}

export async function showcase({ data }: In<{ category?: string }>) {
  const [meds, offers, pharmacies] = await Promise.all([allMedicines(), allOffers(), allPharmacies()]);
  const okPharm = new Set(pharmacies.map(p => p.id));
  const min = new Map<string, { price: number; offer: (typeof offers)[number] }>();
  for (const o of offers) {
    if (o.price == null || o.status === 'Out of stock' || !okPharm.has(o.pharmacyId)) continue;
    const cur = min.get(o.medicineId);
    if (!cur || o.price < cur.price) min.set(o.medicineId, { price: o.price, offer: o });
  }
  const pName = new Map(pharmacies.map(p => [p.id, p.name]));
  return meds.filter(m => !data.category || m.category === data.category).map(m => {
    const b = min.get(m.id);
    return { medicine: m, minPrice: b?.price ?? null, best: b ? { offerId: b.offer.id, pharmacyId: b.offer.pharmacyId, pharmacyName: pName.get(b.offer.pharmacyId) ?? '' } : null };
  });
}
