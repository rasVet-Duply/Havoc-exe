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
import { useUpload } from '../../lib/upload';
import { saveMedicine } from '../../lib/admin.functions';
import type { Medicine } from '../../lib/types';

const EMPTY: Omit<Medicine, 'id' | 'infoUpdated' | 'translations'> = {
  name: '', activeIngredient: '', dosageForm: '', strength: '', manufacturer: '', category: '', prescription: 'Без рецепта',
  description: '', howItWorks: '', usage: '', contraindications: '', sideEffects: '', storage: '', sourceName: '', instructionUrl: '', hidden: false, photo: '',
};
const SHORT: [keyof typeof EMPTY, string][] = [['name', 'Название *'], ['activeIngredient', 'Действующее вещество *'], ['dosageForm', 'Форма выпуска'], ['strength', 'Дозировка'], ['manufacturer', 'Производитель'], ['category', 'Категория'], ['prescription', 'Отпуск'], ['sourceName', 'Источник информации'], ['instructionUrl', 'Ссылка на инструкцию']];
const LONG: [keyof typeof EMPTY, string][] = [['description', 'Краткое описание'], ['howItWorks', 'Как действует'], ['usage', 'Способ применения'], ['contraindications', 'Противопоказания'], ['sideEffects', 'Побочные эффекты'], ['storage', 'Условия хранения']];

export function MedicinesAdmin({ items }: { items: Medicine[] }) {
  const [editing, setEditing] = useState<(typeof EMPTY & { id?: string }) | null>(null);
  const [q, setQ] = useState('');
  const list = items.filter(m => `${m.name} ${m.activeIngredient}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      <div className="flex gap-2"><Input placeholder="Поиск" value={q} onChange={e => setQ(e.target.value)} className="max-w-xs" /><Button onClick={() => setEditing({ ...EMPTY })}><Plus className="h-4 w-4" /> Препарат</Button></div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-muted/60 text-left"><tr><th className="p-3">Название</th><th className="p-3">Вещество</th><th className="p-3">Форма</th><th className="p-3">Статус</th><th /></tr></thead>
          <tbody>{list.map(m => (
            <tr key={m.id} className="border-t"><td className="p-3 font-medium">{m.name} {m.strength}</td><td className="p-3">{m.activeIngredient}</td><td className="p-3">{m.dosageForm}</td>
              <td className="p-3">{m.hidden ? 'Скрыт' : 'Опубликован'}</td><td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => setEditing(m)}>Изменить</Button></td></tr>
          ))}</tbody>
        </table>
      </div>
      {editing && <MedicineDialog initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function MedicineDialog({ initial, onClose }: { initial: typeof EMPTY & { id?: string }; onClose: () => void }) {
  const [form, setForm] = useState(() => {
    const { infoUpdated: _, ...rest } = initial as Medicine; return rest as typeof EMPTY & { id?: string };
  });
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveMedicine({ data: form }),
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['medicines'] }); toast.success('Сохранено'); onClose(); },
    onError: e => toast.error(e.message),
  });
  const { upload, isUploading } = useUpload();
  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const valid = form.name.trim() && form.activeIngredient.trim();
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{form.id ? 'Редактировать препарат' : 'Новый препарат'}</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {SHORT.map(([k, l]) => <div key={k} className="space-y-1"><Label>{l}</Label><Input value={form[k] as string} onChange={e => set(k, e.target.value)} /></div>)}
        </div>
        {LONG.map(([k, l]) => <div key={k} className="space-y-1"><Label>{l}</Label><Textarea rows={3} value={form[k] as string} onChange={e => set(k, e.target.value)} /></div>)}
        <div className="space-y-1"><Label>Фото</Label>
          {form.photo && <img src={form.photo} alt="" className="h-32 rounded-lg object-cover" />}
          <Input type="file" accept="image/*" disabled={isUploading} onChange={async e => {
            const file = e.target.files?.[0]; if (!file) return;
            try { set('photo', (await upload(file)).url); } catch { toast.error('Не удалось загрузить фото'); }
          }} />
        </div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={form.hidden} onCheckedChange={v => set('hidden', v)} /> Скрыть с сайта</label>
        {!valid && <p className="text-sm text-destructive">Заполните название и действующее вещество.</p>}
        <Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Сохраняем…' : 'Сохранить'}</Button>
      </DialogContent>
    </Dialog>
  );
}
