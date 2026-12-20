import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { saveOffer } from '../../lib/admin.functions';
import { formatDateTime, STATUS } from '../../lib/format';
import type { Medicine, Offer, Pharmacy } from '../../lib/types';

type Status = 'In stock' | 'Low stock' | 'Out of stock' | 'Unconfirmed';

export function OffersAdmin({ data }: { data: { medicines: Medicine[]; pharmacies: Pharmacy[]; offers: Offer[] } }) {
  const [pharmacyId, setPharmacyId] = useState(data.pharmacies[0]?.id ?? '');
  const offers = useMemo(() => new Map(data.offers.filter(o => o.pharmacyId === pharmacyId).map(o => [o.medicineId, o])), [data.offers, pharmacyId]);
  if (!data.pharmacies.length) return <p className="text-muted-foreground">Сначала добавьте аптеку.</p>;
  return (
    <div className="space-y-3">
      <Select value={pharmacyId} onValueChange={setPharmacyId}>
        <SelectTrigger className="max-w-sm"><SelectValue /></SelectTrigger>
        <SelectContent>{data.pharmacies.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
      </Select>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted/60 text-left"><tr><th className="p-3">Препарат</th><th className="p-3">Статус</th><th className="p-3">Цена, сум</th><th className="p-3">Обновлено</th><th /></tr></thead>
          <tbody>{data.medicines.map(m => <OfferRow key={`${pharmacyId}-${m.id}`} pharmacyId={pharmacyId} medicine={m} offer={offers.get(m.id)} />)}</tbody>
        </table>
      </div>
    </div>
  );
}

function OfferRow({ pharmacyId, medicine, offer }: { pharmacyId: string; medicine: Medicine; offer?: Offer }) {
  const [status, setStatus] = useState<Status>((offer?.status as Status) ?? 'Unconfirmed');
  const [price, setPrice] = useState(offer?.price?.toString() ?? '');
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveOffer({ data: { pharmacyId, medicineId: medicine.id, status, price: price.trim() ? Number(price) : null } }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['medicines'] }); await qc.invalidateQueries({ queryKey: ['pharmacies'] }); toast.success(`${medicine.name}: сохранено`); },
    onError: e => toast.error(e.message),
  });
  const bad = price.trim() !== '' && (isNaN(Number(price)) || Number(price) < 0);
  return (
    <tr className="border-t">
      <td className="p-3 font-medium">{medicine.name} <span className="text-muted-foreground">{medicine.strength}</span></td>
      <td className="p-3">
        <Select value={status} onValueChange={v => setStatus(v as Status)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(STATUS).map(([v, s]) => <SelectItem key={v} value={v}>{s.label}</SelectItem>)}</SelectContent>
        </Select>
      </td>
      <td className="p-3"><Input className={`w-32 ${bad ? 'border-destructive' : ''}`} value={price} onChange={e => setPrice(e.target.value)} placeholder="—" /></td>
      <td className="p-3 text-muted-foreground">{offer ? formatDateTime(offer.stockUpdated) : 'нет записи'}</td>
      <td className="p-3 text-right"><Button size="sm" disabled={bad || save.isPending} onClick={() => save.mutate()}>{save.isPending ? '…' : 'Сохранить'}</Button></td>
    </tr>
  );
}
