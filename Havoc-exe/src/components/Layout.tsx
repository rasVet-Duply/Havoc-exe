import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Home, LayoutGrid, MapPin, Settings2, ShoppingBag, Store, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { useCart } from '../lib/cart';
import { useTr } from '../lib/tr';
import { WelcomeDialog } from './WelcomeDialog';
import { ProfileDialog } from './ProfileDialog';
import { SearchBox } from './SearchBox';
import { PrefsDialog } from './PrefsDialog';
import { usePrefs } from '../lib/i18n';

export function DemoBanner() {
  const { t } = usePrefs();
  return <div className="bg-accent px-4 py-1 text-center text-[11px] font-medium text-accent-foreground sm:text-xs">{t('demo')}</div>;
}

const openAccount = () => window.dispatchEvent(new Event('havoc:account'));

function useNavLabels() {
  const { t, prefs } = usePrefs();
  const tr = useTr();
  const L = (ru: string, uz: string, en: string) => (prefs.lang === 'en' ? en : prefs.lang === 'uz' ? uz : ru);
  return { t, tr, L };
}

export function Header() {
  const { prefs, ready, profile } = usePrefs();
  const { t, tr, L } = useNavLabels();
  const cartCount = useCart().reduce((n, i) => n + i.qty, 0);
  const [open, setOpen] = useState(false);
  const link = 'hidden flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-xs font-semibold text-foreground/80 transition hover:bg-muted hover:text-primary lg:flex';
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-xl">
      <div className="container mx-auto flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-tight text-primary">
          <Logo /><span className="hidden sm:inline">Havoc</span>
        </Link>
        <Link to="/search" search={{ q: '' }} className="hidden h-11 shrink-0 items-center gap-2 rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground transition hover:bg-primary hover:text-primary-foreground md:flex">
          <LayoutGrid className="h-5 w-5" />{L('Каталог', 'Katalog', 'Catalog')}
        </Link>
        <div className="min-w-0 flex-1"><SearchBox size="md" /></div>
        <button onClick={() => setOpen(true)} className="hidden shrink-0 items-center gap-1.5 rounded-xl px-2 py-2 text-sm font-medium hover:bg-muted xl:flex">
          <MapPin className="h-4 w-4 text-primary" />{ready ? prefs.city : '…'}<span className="uppercase text-muted-foreground">· {prefs.lang}</span>
        </button>
        <Link to="/pharmacies" className={link}><Store className="h-6 w-6" />{t('pharmacies')}</Link>
        <button onClick={openAccount} className={link}><UserRound className="h-6 w-6" />{profile ? profile.firstName : t('login')}</button>
        <Link to="/cart" className={link}><span className="relative"><ShoppingBag className="h-6 w-6" />{cartCount > 0 && <Badge n={cartCount} />}</span>{tr('cart')}</Link>
        <ThemeToggle />
      </div>
      <PrefsDialog open={open} onOpenChange={setOpen} />
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute -right-2.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground ring-2 ring-background">{n}</span>;
}

export function NavBar() {
  const { profile } = usePrefs();
  const { t, tr, L } = useNavLabels();
  const cartCount = useCart().reduce((n, i) => n + i.qty, 0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  useEffect(() => {
    const h = () => (profile ? setProfileOpen(true) : setLoginOpen(true));
    window.addEventListener('havoc:account', h);
    return () => window.removeEventListener('havoc:account', h);
  }, [profile]);
  const items = [
    { label: t('home'), icon: Home, to: '/', exact: true },
    { label: L('Каталог', 'Katalog', 'Catalog'), icon: LayoutGrid, to: '/search' },
    { label: t('pharmacies'), icon: Store, to: '/pharmacies' },
    { label: tr('cart'), icon: ShoppingBag, to: '/cart', badge: cartCount },
  ];
  const cls = 'flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-muted-foreground';
  return (
    <>
      <nav aria-label="Menu" className="fixed inset-x-0 bottom-0 z-50 flex border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {items.map(it => (
          <Link key={it.to} to={it.to} className={cls} activeOptions={{ exact: it.exact }} activeProps={{ className: '!text-primary' }}>
            <span className="relative"><it.icon className="h-6 w-6" />{!!it.badge && <Badge n={it.badge} />}</span>{it.label}
          </Link>
        ))}
        <button onClick={openAccount} className={cls}><UserRound className="h-6 w-6" />{profile ? L('Кабинет', 'Kabinet', 'Account') : t('login')}</button>
        <button onClick={() => setPrefsOpen(true)} className={cls}><Settings2 className="h-6 w-6" />{t('settings')}</button>
      </nav>
      <PrefsDialog open={prefsOpen} onOpenChange={setPrefsOpen} />
      <WelcomeDialog open={false} onOpenChange={() => {}} />
      <WelcomeDialog open={loginOpen} onOpenChange={setLoginOpen} startAt="form" />
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} onEdit={() => { setProfileOpen(false); setLoginOpen(true); }} />
    </>
  );
}

export function Footer() {
  const { t, prefs: { lang: prefsLang } } = usePrefs();
  return (
    <footer className="mt-16 border-t bg-muted/40 pb-24 lg:pb-0">
      <div className="container mx-auto flex flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span><b className="text-foreground">Havoc</b> — {t('slogan')}</span>
        <span className="flex flex-wrap gap-4">
          <Link to="/terms" className="hover:text-foreground">{t('terms')}</Link>
          <Link to="/app-terms" className="hover:text-foreground">{prefsLang === 'en' ? 'App terms' : prefsLang === 'uz' ? 'Ilova shartlari' : 'Условия приложения'}</Link>
          <Link to="/privacy" className="hover:text-foreground">{t('privacy')}</Link>
          <Link to="/how-it-works" className="hover:text-foreground">{t('how')}</Link>
          <Link to="/admin" className="hover:text-foreground">{t('admin')}</Link>
        </span>
      </div>
      <p className="border-t px-4 py-4 text-center text-xs text-muted-foreground">{t('footerNote')}</p>
    </footer>
  );
}

export function MedicalDisclaimer() {
  const { t } = usePrefs();
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-100">
      <b>{t('important')}</b> {t('disclaimer')}
    </div>
  );
}
