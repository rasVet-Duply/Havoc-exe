import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Label } from '@project/components/ui/label';
import { Button } from '@project/components/ui/button';
import { REGIONS, usePrefs, type Lang } from '../lib/i18n';

const LANGS: { id: Lang; label: string }[] = [{ id: 'ru', label: 'Русский' }, { id: 'uz', label: "O'zbekcha" }, { id: 'en', label: 'English' }];

/** Opens by itself on the first visit; otherwise from the nav bar. */
export function PrefsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { prefs, setPrefs, t } = usePrefs();
  const [draft, setDraft] = useState(prefs);
  useEffect(() => { if (open) setDraft(prefs); }, [open]);
  const region = REGIONS.find(r => r.id === draft.regionId) ?? REGIONS[0];
  const L = (k: Parameters<typeof t>[0]) => t(k);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">{L('settings')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label>{L('language')}</Label>
          <div className="grid grid-cols-3 gap-2">
            {LANGS.map(l => (
              <button key={l.id} onClick={() => setDraft({ ...draft, lang: l.id })}
                className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${draft.lang === l.id ? 'border-primary bg-primary/10 text-primary' : 'hover:border-primary/40'}`}>{l.label}</button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Label>{L('region')}</Label>
          <Select value={draft.regionId} onValueChange={v => { const r = REGIONS.find(x => x.id === v)!; setDraft({ ...draft, regionId: v, city: r.cities[0] }); }}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>{REGIONS.map(r => <SelectItem key={r.id} value={r.id}>{r.name[draft.lang]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>{L('city')}</Label>
          <Select value={draft.city} onValueChange={v => setDraft({ ...draft, city: v })}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>{region.cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button size="lg" className="mt-2 rounded-xl" onClick={() => { setPrefs(draft); onOpenChange(false); }}>{L('save')}</Button>
      </DialogContent>
    </Dialog>
  );
}
