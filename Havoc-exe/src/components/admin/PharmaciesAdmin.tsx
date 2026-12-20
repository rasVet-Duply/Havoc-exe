import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { Switch } from '@project/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { useUpload } from '../../lib/upload';
import { savePharmacy } from '../../lib/admin.functions';
import { VERIFICATION } from '../../lib/format';
import type { Pharmacy } from '../../lib/types';

type Form = Omit<Pharmacy, 'id'> & { id?: string };
const EMPTY: Form = { name: '', address: '', district: '', latitude: null, longitude: null, phone: '', openingHours: '', deliveryAvailable: false, deliveryTerms: '', verificationStatus: 'Pending', hidden: false, photo: '' };

export function PharmaciesAdmin({ items }: { items: Pharmacy[] }) {
  const [editing, setEditing] = useState<Form | null>(null);
  return (
    <div className="space-y-3">
      <Button onClick={() => setEditing({ ...EMPTY })}><Plus className="h-4 w-4" /> Аптека</Button>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-muted/60 text-left"><tr><th className="p-3">Название</th><th className="p-3">Адрес</th><th className="p-3">Проверка</th><th /></tr></thead>
          <tbody>{items.map(p => (
            <tr key={p.id} className="border-t"><td className="p-3 font-medium">{p.name}{p.hidden && ' (скрыта)'}</td><td className="p-3">{p.address}</td><td className="p-3">{VERIFICATION[p.verificationStatus]}</td>
              <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => setEditing(p)}>Изменить</Button></td></tr>
          ))}</tbody>
        </table>
      </div>
      {editing && <PharmacyDialog initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function PharmacyDialog({ initial, onClose }: { initial: Form; onClose: () => void }) {
  const [f, setF] = useState(initial);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => savePharmacy({ data: { ...f, verificationStatus: f.verificationStatus as 'Demo' } }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['pharmacies'] }); await qc.invalidateQueries({ queryKey: ['medicines'] }); toast.success('Сохранено'); onClose(); },
    onError: e => toast.error(e.message),
  });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(x => ({ ...x, [k]: v }));
  const { upload, isUploading } = useUpload();
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try { const { url } = await upload(file); set('photo', url); } catch { toast.error('Не удалось загрузить фото'); }
  };
  const num = (v: string) => (v.trim() === '' || isNaN(Number(v)) ? null : Number(v));
  const valid = f.name.trim() && f.address.trim();
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader><DialogTitle>{f.id ? 'Редактировать аптеку' : 'Новая аптека'}</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Название *</Label><Input value={f.name} onChange={e => set('name', e.target.value)} /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Адрес *</Label><Input value={f.address} onChange={e => set('address', e.target.value)} /></div>
          <div className="space-y-1"><Label>Район</Label><Input value={f.district} onChange={e => set('district', e.target.value)} /></div>
          <div className="space-y-1"><Label>Телефон</Label><Input value={f.phone} onChange={e => set('phone', e.target.value)} /></div>
          <div className="space-y-1"><Label>Широта</Label><Input defaultValue={f.latitude ?? ''} onChange={e => set('latitude', num(e.target.value))} /></div>
          <div className="space-y-1"><Label>Долгота</Label><Input defaultValue={f.longitude ?? ''} onChange={e => set('longitude', num(e.target.value))} /></div>
          <div className="space-y-1"><Label>Часы работы</Label><Input value={f.openingHours} onChange={e => set('openingHours', e.target.value)} /></div>
          <div className="space-y-1"><Label>Проверка</Label>
            <Select value={f.verificationStatus} onValueChange={v => set('verificationStatus', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(VERIFICATION).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1"><Label>Фото аптеки</Label>
          {f.photo && <img src={f.photo} alt="" className="h-32 w-full rounded-lg object-cover" />}
          <Input type="file" accept="image/*" disabled={isUploading} onChange={onFile} />
        </div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={f.deliveryAvailable} onCheckedChange={v => set('deliveryAvailable', v)} /> Есть доставка</label>
        {f.deliveryAvailable && <Textarea placeholder="Условия доставки" value={f.deliveryTerms} onChange={e => set('deliveryTerms', e.target.value)} />}
        <label className="flex items-center gap-2 text-sm"><Switch checked={f.hidden} onCheckedChange={v => set('hidden', v)} /> Скрыть с сайта</label>
        <Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Сохраняем…' : 'Сохранить'}</Button>
      </DialogContent>
    </Dialog>
  );
}
