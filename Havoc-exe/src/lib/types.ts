export type Medicine = {
  id: string; name: string; activeIngredient: string; dosageForm: string; strength: string;
  manufacturer: string; category: string; prescription: string; description: string; howItWorks: string;
  usage: string; contraindications: string; sideEffects: string; storage: string;
  sourceName: string; instructionUrl: string; infoUpdated: string; hidden: boolean; photo: string; translations: string;
};
export type Pharmacy = {
  id: string; name: string; address: string; district: string; latitude: number | null; longitude: number | null;
  phone: string; openingHours: string; deliveryAvailable: boolean; deliveryTerms: string;
  verificationStatus: string; hidden: boolean; photo: string;
};
export type Offer = {
  id: string; medicineId: string; pharmacyId: string; price: number | null; status: string;
  stockUpdated: string | null; stale: boolean;
};
