import { useEffect, useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft, MapPinned, Search, Store } from 'lucide-react';
import { Logo } from './Logo';
import { AgeSlider } from './AgeSlider';
import { Dialog, DialogContent, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { REGIONS, usePrefs, type Lang, type Profile } from '../lib/i18n';

const LANGS: { id: Lang; label: string }[] = [{ id: 'ru', label: 'Рус' }, { id: 'uz', label: "O'zb" }, { id: 'en', label: 'Eng' }];

export function LangSwitch() {
  const { prefs, setPrefs } = usePrefs();
  return (
    <div className="inline-flex rounded-full border bg-card p-0.5">
      {LANGS.map(l => (
        <button key={l.id} onClick={() => setPrefs({ ...prefs, lang: l.id })}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${prefs.lang === l.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{l.label}</button>
      ))}
    </div>
  );
}

type Step = 'about' | 'form' | 'code';

/** First-visit welcome + demo sign-in. Also opened from the nav bar. */
export function WelcomeDialog({ open, onOpenChange, startAt = 'about' }: { open: boolean; onOpenChange: (o: boolean) => void; startAt?: Step }) {
  const { ready, welcomed, markWelcomed, t } = usePrefs();
  const [step, setStep] = useState<Step>(startAt);
  const firstVisit = ready && !welcomed && startAt === 'about';
  useEffect(() => { if (open) setStep(startAt); }, [open, startAt]);
  const close = () => { markWelcomed(); onOpenChange(false); };
  return (
    <Dialog open={open || firstVisit} onOpenChange={o => { if (!o) close(); }}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto rounded-3xl p-0">
        <DialogTitle className="sr-only">Havoc</DialogTitle>
        <div className="flex items-center justify-between border-b px-5 py-3">
          <span className="flex items-center gap-2 font-extrabold"><Logo className="h-8 w-8" />Havoc</span>
          <span className="mr-6"><LangSwitch /></span>
        </div>
        <div className="p-5 sm:p-6">
          {step === 'about' && <About onLogin={() => setStep('form')} onSkip={close} />}
          {step === 'form' && <ProfileForm onNext={() => setStep('code')} />}
          {step === 'code' && <CodeStep onBack={() => setStep('form')} onDone={() => { toast.success(t('signedIn')); close(); }} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function About({ onLogin, onSkip }: { onLogin: () => void; onSkip: () => void }) {
  const { t } = usePrefs();
  const feats = [{ i: Search, k: 'f1' as const }, { i: Store, k: 'f2' as const }, { i: MapPinned, k: 'f3' as const }];
  return (
    <div>
      <h2 className="text-2xl font-extrabold">{t('welcome')}</h2>
      <p className="mt-1 text-sm font-medium text-primary">{t('slogan')}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t('about')}</p>
      <div className="mt-4 grid gap-2">
        {feats.map(f => (
          <div key={f.k} className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5 text-sm font-medium"><f.i className="h-4 w-4 text-accent" />{t(f.k)}</div>
        ))}
      </div>
      <Button size="lg" className="mt-5 w-full rounded-xl" onClick={onLogin}>{t('login')}</Button>
      <Button variant="ghost" className="mt-1 w-full" onClick={onSkip}>{t('continueGuest')}</Button>
    </div>
  );
}

const PENDING = 'medifind:pending-profile';

function ProfileForm({ onNext }: { onNext: () => void }) {
  const { t, prefs, profile, setPrefs } = usePrefs();
  const [f, setF] = useState({
    phone: profile?.phone ?? '+998 ', firstName: profile?.firstName ?? '', lastName: profile?.lastName ?? '', age: profile ? String(profile.age) : '45',
    regionId: profile?.regionId ?? prefs.regionId, city: profile?.city ?? prefs.city, district: profile?.district ?? '', street: profile?.street ?? '', apartment: profile?.apartment ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const region = REGIONS.find(r => r.id === f.regionId) ?? REGIONS[0];
  const schema = z.object({
    phone: z.string().refine(v => v.replace(/\D/g, '').length >= 9, { error: t('badPhone') }),
    firstName: z.string().trim().min(1, { error: t('required') }), lastName: z.string().trim().min(1, { error: t('required') }),
    age: z.coerce.number({ error: t('badAge') }).int().min(1, { error: t('badAge') }).max(120, { error: t('badAge') }),
    regionId: z.string(), city: z.string().min(1, { error: t('required') }), district: z.string().trim().min(1, { error: t('required') }),
    street: z.string().trim().min(1, { error: t('required') }), apartment: z.string(),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), i.message]))); return; }
    sessionStorage.setItem(PENDING, JSON.stringify(r.data));
    setPrefs({ ...prefs, regionId: r.data.regionId, city: r.data.city });
    onNext();
  };
  const field = (k: keyof typeof f, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} className={`h-11 rounded-xl ${errors[k] ? 'border-destructive' : ''}`} {...props} />
      {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} className="space-y-3">
      <h2 className="text-xl font-extrabold">{t('signInTitle')}</h2>
      {field('phone', t('phone'), { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
      <div className="grid grid-cols-2 gap-3">{field('firstName', t('firstName'), { autoComplete: 'given-name' })}{field('lastName', t('lastName'), { autoComplete: 'family-name' })}</div>
      <AgeSlider value={Number(f.age) || 45} onChange={v => setF({ ...f, age: String(v) })} label={t('age')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1"><Label>{t('region')}</Label>
          <Select value={f.regionId} onValueChange={v => setF({ ...f, regionId: v, city: REGIONS.find(r => r.id === v)!.cities[0] })}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>{REGIONS.map(r => <SelectItem key={r.id} value={r.id}>{r.name[prefs.lang]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1"><Label>{t('city')}</Label>
          <Select value={f.city} onValueChange={v => setF({ ...f, city: v })}>
            <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>{region.cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {field('district', t('district'))}
      <div className="grid grid-cols-[1fr_110px] gap-3">{field('street', t('street'), { autoComplete: 'street-address' })}{field('apartment', t('apartment'))}</div>
      <p className="text-xs text-muted-foreground">{t('storedLocally')}</p>
      <Button type="submit" size="lg" className="w-full rounded-xl">{t('next')}</Button>
    </form>
  );
}

function CodeStep({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { t, setProfile } = usePrefs();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const pending = (() => { try { return JSON.parse(sessionStorage.getItem(PENDING) ?? 'null') as Profile | null; } catch { return null; } })();
  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(code)) return setErr(t('badCode'));
    if (!pending) return onBack();
    setProfile(pending); // demo: any code is accepted
    sessionStorage.removeItem(PENDING);
    onDone();
  };
  return (
    <form onSubmit={confirm} className="space-y-4">
      <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> {t('changeData')}</button>
      <h2 className="text-xl font-extrabold">{t('codeTitle')}</h2>
      <p className="text-sm text-muted-foreground">{t('codeSent', { phone: pending?.phone ?? '' })}</p>
      <Input autoFocus inputMode="numeric" maxLength={6} value={code} onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setErr(''); }}
        placeholder="••••" className="h-14 rounded-xl text-center text-2xl font-bold tracking-[0.5em]" aria-label={t('code')} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <p className="rounded-xl bg-secondary px-3 py-2 text-xs text-secondary-foreground">{t('demoCode')}</p>
      <Button type="submit" size="lg" className="w-full rounded-xl">{t('confirm')}</Button>
    </form>
  );
}
