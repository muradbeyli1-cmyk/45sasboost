import { useEffect, useState } from 'react';
import { useStore } from './store';
import { ADDRESS, PHONE, PHONE_HREF } from './data';
import Home from './components/Home';
import Info from './components/Info';
import Assessment from './components/Assessment';
import Builder from './components/Builder';
import Session from './components/Session';
import Diary from './components/Diary';
import Safety from './components/Safety';
import { Container, Logo } from './components/ui';

export type Tab = 'home' | 'program' | 'assess' | 'builder' | 'session' | 'diary' | 'safety';

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Ana səhifə' },
  { id: 'program', label: 'Mərhələlər' },
  { id: 'assess', label: 'Qiymətləndirmə' },
  { id: 'builder', label: 'Proqramım' },
  { id: 'session', label: 'Seans' },
  { id: 'diary', label: 'Gündəlik' },
  { id: 'safety', label: 'Təhlükəsizlik' },
];

const fromHash = (): Tab => {
  const h = window.location.hash.replace('#', '') as Tab;
  return TABS.some((t) => t.id === h) ? h : 'home';
};

export default function App() {
  const store = useStore();
  const [tab, setTab] = useState<Tab>(fromHash);
  const [targetDay, setTargetDay] = useState<number | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const goto = (t: Tab) => {
    setTab(t);
    window.location.hash = t;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDay = (d?: number) => {
    setTargetDay(d ?? null);
    setSessionKey((k) => k + 1);
    goto('session');
  };

  useEffect(() => {
    const on = () => setTab(fromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#f7f5ef]/90 backdrop-blur">
        <Container className="flex items-center justify-between gap-4 py-3">
          <button onClick={() => goto('home')} className="flex items-center gap-2.5">
            <Logo />
            <span className="text-left leading-tight">
              <span className="block text-base font-semibold text-slate-900">SAS-Boost</span>
              <span className="block text-[11px] text-slate-500">Dinləti Proqramı</span>
            </span>
          </button>
          <nav className="no-scrollbar hidden gap-1 lg:flex">
            {TABS.map((t) => (
              <NavBtn key={t.id} active={tab === t.id} onClick={() => goto(t.id)}>
                {t.label}
              </NavBtn>
            ))}
          </nav>
          <a href={PHONE_HREF} className="rounded-full bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
            📞 <span className="hidden sm:inline">{PHONE}</span>
            <span className="sm:hidden">Zəng</span>
          </a>
        </Container>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto border-t border-stone-200/70 px-3 py-2 lg:hidden">
          {TABS.map((t) => (
            <NavBtn key={t.id} active={tab === t.id} onClick={() => goto(t.id)}>
              {t.label}
            </NavBtn>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {tab === 'home' && <Home goto={goto} />}
        {tab === 'program' && <Info goto={goto} />}
        {tab === 'assess' && <Assessment store={store} goto={goto} />}
        {tab === 'builder' && <Builder store={store} goto={goto} openDay={openDay} />}
        {tab === 'session' && <Session key={sessionKey} store={store} goto={goto} targetDay={targetDay} />}
        {tab === 'diary' && <Diary store={store} goto={goto} openDay={openDay} />}
        {tab === 'safety' && <Safety />}
      </main>

      <footer className="border-t border-stone-200 bg-white py-8">
        <Container className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={28} />
            <span>SAS-Boost Dinləti Proqramı · {ADDRESS}</span>
          </div>
          <p className="max-w-md text-xs leading-relaxed">
            SAS-Boost tibbi məsləhət vermir. Məzmun ümumi məlumat xarakteri daşıyır və peşəkar tibbi məsləhət, diaqnoz
            və ya müalicənin əvəzini tutmur.
          </p>
        </Container>
      </footer>
    </div>
  );
}

function NavBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
        active ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-stone-200/70'
      }`}
    >
      {children}
    </button>
  );
}
