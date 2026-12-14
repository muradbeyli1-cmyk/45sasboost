import { useMemo, useState } from 'react';
import { STAGES, sessionsPerDay, stageOfDay } from '../data';
import { dateForDay, fmtDate, sessionsDone, type LogEntry, type Store } from '../store';
import type { Tab } from '../App';
import { Button, Card, Container, Pill, SectionTitle } from './ui';

const field = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20';

export default function Diary({ store, goto, openDay }: { store: Store; goto: (t: Tab) => void; openDay: (d?: number) => void }) {
  const { profile, logs, addLog, removeLog, resetAll } = store;
  const [note, setNote] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const real = logs.filter((l) => l.kind === 'session' && !l.demo);
  const totalMin = real.reduce((s, l) => s + (l.minutes ?? 0), 0);
  const days = Array.from({ length: profile.scheme }, (_, i) => i + 1);
  const doneDays = days.filter((d) => sessionsDone(logs, d) >= sessionsPerDay(d)).length;

  const streak = useMemo(() => {
    let best = 0;
    let cur = 0;
    for (const d of days) {
      if (sessionsDone(logs, d) >= sessionsPerDay(d)) {
        cur++;
        best = Math.max(best, cur);
      } else cur = 0;
    }
    return best;
  }, [logs, days]);

  const exportCsv = () => {
    const rows = [['Tarix', 'Növ', 'Gün', 'Seans', 'Dəq', 'Əhval', 'Diqqət', 'Göz təması', 'Vokal', 'dB', 'Qeyd']];
    [...logs]
      .sort((a, b) => a.ts - b.ts)
      .forEach((l) =>
        rows.push([
          new Date(l.ts).toLocaleString('az-AZ'),
          l.kind === 'note' ? 'Qeyd' : l.demo ? 'Sınaq' : 'Seans',
          String(l.day ?? ''),
          String(l.session ?? ''),
          String(l.minutes ?? ''),
          String(l.mood ?? ''),
          String(l.attention ?? ''),
          String(l.eye ?? ''),
          l.vocal ? 'bəli' : '',
          String(l.volumeDb ?? ''),
          `"${l.notes.replace(/"/g, '""')}"`,
        ]),
      );
    const blob = new Blob(['\ufeff' + rows.map((r) => r.join(';')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sas-boost-gundelik.csv';
    a.click();
  };

  if (!profile.created) {
    return (
      <Container className="py-16">
        <Card className="mx-auto max-w-lg text-center">
          <div className="text-5xl">📒</div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Rəqəmsal gündəlik</h2>
          <p className="mt-2 text-sm text-slate-600">Gündəlik proqram yaradıldıqdan sonra aktivləşir.</p>
          <Button className="mt-5" onClick={() => goto('builder')}>
            Proqramımı qur
          </Button>
        </Card>
      </Container>
    );
  }

  const sorted = [...logs].sort((a, b) => b.ts - a.ts);

  return (
    <div className="fade-up py-12">
      <Container>
        <SectionTitle
          eyebrow="Rəqəmsal gündəlik"
          title={`${profile.name} — irəliləyiş`}
          text="Hər seans və valideyn müşahidəsi burada qeyd olunur. Məlumatlar yalnız bu cihazda saxlanılır; CSV kimi yükləyib mütəxəssislə paylaşa bilərsiniz."
        />

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Tamamlanan gün', `${doneDays} / ${profile.scheme}`],
            ['Seans sayı', String(real.length)],
            ['Dinləmə vaxtı', `${(totalMin / 60).toFixed(1)} saat`],
            ['Ən uzun ardıcıllıq', `${streak} gün`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-xs text-slate-500">{k}</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{v}</p>
            </div>
          ))}
        </div>

        <Card className="mb-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">{profile.scheme} günlük təqvim</h3>
            <div className="flex gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-teal-600" /> tam</span>
              <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-amber-300" /> yarım</span>
              <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-stone-200" /> gözləyir</span>
            </div>
          </div>
          <div className="space-y-4">
            {STAGES.filter((s) => s.range[0] <= profile.scheme).map((st) => (
              <div key={st.id}>
                <p className={`mb-2 text-xs font-semibold ${st.c.text}`}>
                  {st.emoji} {st.id}-ci mərhələ · {st.name}
                </p>
                <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))' }}>
                  {Array.from({ length: 15 }, (_, i) => st.range[0] + i)
                    .filter((d) => d <= profile.scheme)
                    .map((d) => {
                      const done = sessionsDone(logs, d);
                      const need = sessionsPerDay(d);
                      const full = done >= need;
                      return (
                        <button
                          key={d}
                          onClick={() => openDay(d)}
                          title={`${d}-ci gün · ${fmtDate(dateForDay(profile.start, d))} · ${done}/${need} seans`}
                          className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm font-medium transition hover:scale-105 ${
                            full ? 'bg-teal-600 text-white' : done > 0 ? 'bg-amber-300 text-amber-950' : 'bg-stone-100 text-slate-500 hover:bg-stone-200'
                          }`}
                        >
                          {d}
                          <span className="text-[9px] font-normal opacity-80">
                            {done}/{need}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-semibold text-slate-900">Müşahidə qrafiki</h3>
            <p className="mb-3 text-xs text-slate-500">Günlər üzrə orta qiymətlər (1–5)</p>
            <Chart logs={real} />
          </Card>
          <Card>
            <h3 className="font-semibold text-slate-900">Valideyn qeydi əlavə et</h3>
            <p className="mb-3 text-xs text-slate-500">Seansdan kənar müşahidələr: yuxu, yeni söz, səs-küyə reaksiya və s.</p>
            <textarea className={field} rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Bu gün…" />
            <Button
              className="mt-3"
              disabled={!note.trim()}
              onClick={() => {
                addLog({ kind: 'note', notes: note.trim() });
                setNote('');
              }}
            >
              Qeydi saxla
            </Button>
          </Card>
        </div>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-900">Qeydlər ({sorted.length})</h3>
            <div className="flex gap-2">
              <Button variant="secondary" disabled={!logs.length} onClick={exportCsv}>
                CSV yüklə
              </Button>
              {confirmReset ? (
                <>
                  <Button variant="danger" onClick={() => { resetAll(); setConfirmReset(false); goto('builder'); }}>
                    Bəli, hamısını sil
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                    Ləğv et
                  </Button>
                </>
              ) : (
                <Button variant="ghost" onClick={() => setConfirmReset(true)}>
                  Sıfırla
                </Button>
              )}
            </div>
          </div>
          {sorted.length === 0 ? (
            <p className="rounded-xl bg-stone-50 p-6 text-center text-sm text-slate-500">Hələ qeyd yoxdur. İlk seansı başladın.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {sorted.map((l) => (
                <Entry key={l.id} l={l} onRemove={() => removeLog(l.id)} />
              ))}
            </ul>
          )}
        </Card>
      </Container>
    </div>
  );
}

function Entry({ l, onRemove }: { l: LogEntry; onRemove: () => void }) {
  const st = l.stage ? stageOfDay(l.day ?? 1) : null;
  return (
    <li className="flex gap-4 py-4">
      <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${l.kind === 'note' ? 'bg-stone-100' : st?.c.soft}`}>
        {l.kind === 'note' ? '📝' : st?.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-900">
            {l.kind === 'note' ? 'Valideyn qeydi' : `${l.day}-ci gün · ${l.session}-ci seans`}
          </span>
          {l.demo && <Pill>sınaq</Pill>}
          {l.vocal && <Pill>vokal məşq ✓</Pill>}
          <span className="text-xs text-slate-400">{new Date(l.ts).toLocaleString('az-AZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        {l.kind === 'session' && (
          <p className="mt-1 text-xs text-slate-500">
            {l.minutes} dəq · {l.volumeDb} dB · əhval {l.mood} · diqqət {l.attention} · göz təması {l.eye}
          </p>
        )}
        {l.notes && <p className="mt-1 text-sm leading-relaxed text-slate-700">{l.notes}</p>}
      </div>
      <button onClick={onRemove} className="self-start text-xs text-slate-400 hover:text-rose-600" aria-label="Sil">
        ✕
      </button>
    </li>
  );
}

function Chart({ logs }: { logs: LogEntry[] }) {
  const byDay = new Map<number, LogEntry[]>();
  logs.forEach((l) => {
    if (l.day && l.mood) byDay.set(l.day, [...(byDay.get(l.day) ?? []), l]);
  });
  const pts = [...byDay.entries()].sort((a, b) => a[0] - b[0]);
  if (pts.length < 2) {
    return <p className="flex h-40 items-center justify-center rounded-xl bg-stone-50 text-center text-sm text-slate-500">Qrafik üçün ən azı 2 günün müşahidəsi lazımdır.</p>;
  }
  const W = 480;
  const H = 170;
  const pad = 24;
  const avg = (arr: LogEntry[], k: 'mood' | 'attention' | 'eye') => arr.reduce((s, x) => s + (x[k] ?? 0), 0) / arr.length;
  const series = [
    { k: 'mood' as const, c: '#0f766e', n: 'Əhval' },
    { k: 'attention' as const, c: '#d97706', n: 'Diqqət' },
    { k: 'eye' as const, c: '#4338ca', n: 'Göz təması' },
  ];
  const x = (i: number) => pad + (i / (pts.length - 1)) * (W - pad * 2);
  const y = (v: number) => H - pad - ((v - 1) / 4) * (H - pad * 2);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={pad} x2={W - pad} y1={y(v)} y2={y(v)} stroke="#e7e5e4" />
            <text x={6} y={y(v) + 4} fontSize="10" fill="#94a3b8">
              {v}
            </text>
          </g>
        ))}
        {series.map((s) => (
          <g key={s.k}>
            <polyline fill="none" stroke={s.c} strokeWidth="2.5" strokeLinejoin="round" points={pts.map(([, arr], i) => `${x(i)},${y(avg(arr, s.k))}`).join(' ')} />
            {pts.map(([, arr], i) => (
              <circle key={i} cx={x(i)} cy={y(avg(arr, s.k))} r="3" fill={s.c} />
            ))}
          </g>
        ))}
        {pts.map(([d], i) => (
          <text key={d} x={x(i)} y={H - 6} fontSize="10" textAnchor="middle" fill="#94a3b8">
            {d}
          </text>
        ))}
      </svg>
      <div className="mt-2 flex gap-4 text-xs text-slate-600">
        {series.map((s) => (
          <span key={s.k} className="flex items-center gap-1.5">
            <i className="h-2 w-4 rounded" style={{ background: s.c }} />
            {s.n}
          </span>
        ))}
      </div>
    </div>
  );
}
