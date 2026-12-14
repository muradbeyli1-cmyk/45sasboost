import { useCallback, useEffect, useRef, useState } from 'react';
import { ACTIVITIES, personalise, sessionsPerDay, stageOfDay } from '../data';
import { Engine, SOURCE_LABEL, startRecording, type AudioSettings, type FilterState, type SourceId } from '../audio';
import { dateForDay, fmtDate, nextSession, sessionsDone, type Store } from '../store';
import type { Tab } from '../App';
import { Button, Card, Container, Pill } from './ui';

type Phase = 'idle' | 'running' | 'paused' | 'done';

const mmss = (s: number) => {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

const ALL_SOURCES: SourceId[] = ['mozart', 'chant', 'strings', 'parent', 'mic', 'rhythm'];

export default function Session({
  store,
  goto,
  targetDay,
}: {
  store: Store;
  goto: (t: Tab) => void;
  targetDay: number | null;
}) {
  const { profile, logs, addLog } = store;

  if (!profile.created) {
    return (
      <Container className="py-16">
        <Card className="mx-auto max-w-lg text-center">
          <div className="text-5xl">🎧</div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Əvvəlcə proqramı qurun</h2>
          <p className="mt-2 text-sm text-slate-600">
            Seansı başlatmaq üçün iştirakçı məlumatlarını daxil edib fərdi proqram yaradın.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button onClick={() => goto('builder')}>Proqramımı qur</Button>
            <Button variant="secondary" onClick={() => goto('assess')}>
              Anketi doldur
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  return <Player store={store} targetDay={targetDay} goto={goto} addLog={addLog} logsKey={logs.length} />;
}

function Player({
  store,
  targetDay,
  goto,
  addLog,
}: {
  store: Store;
  targetDay: number | null;
  goto: (t: Tab) => void;
  addLog: Store['addLog'];
  logsKey: number;
}) {
  const { profile, logs } = store;
  const nxt = nextSession(profile, logs);
  const initialDay = targetDay ?? nxt?.day ?? 1;

  const [day, setDay] = useState(Math.min(initialDay, profile.scheme));
  const stage = stageOfDay(day);
  const perDay = sessionsPerDay(day);
  const done = sessionsDone(logs, day);
  const sessionNo = Math.min(done + 1, perDay);

  const [settings, setSettings] = useState<AudioSettings>(() => personalise(stage.id, profile, day));
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [demo, setDemo] = useState(false);
  const [ready, setReady] = useState(false);
  const [filterState, setFilterState] = useState<FilterState>('dry');
  const [parentBlob, setParentBlob] = useState<Blob | null>(null);
  const [recording, setRecording] = useState<null | { stop: () => Promise<Blob> }>(null);
  const [recSecs, setRecSecs] = useState(0);
  const [recErr, setRecErr] = useState('');
  const [micErr, setMicErr] = useState('');
  const [showAdv, setShowAdv] = useState(false);

  const engine = useRef<Engine | null>(null);
  const total = demo ? 60 : 1800;
  const elapsedRef = useRef(0);
  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;

  // gün dəyişəndə parametrləri yenidən qur
  useEffect(() => {
    if (phase === 'idle') setSettings(personalise(stage.id, profile, day));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, profile.ear, profile.answers]);

  // canlı parametr yeniləməsi
  useEffect(() => {
    engine.current?.setSettings(settings);
  }, [settings]);

  // dayandırma (səhifədən çıxarkən)
  useEffect(() => {
    return () => {
      engine.current?.stop();
    };
  }, []);

  const finish = useCallback(() => {
    engine.current?.stop();
    engine.current = null;
    setPhase('done');
  }, []);

  // taymer
  useEffect(() => {
    if (phase !== 'running') return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      elapsedRef.current += (now - last) / 1000;
      last = now;
      setElapsed(elapsedRef.current);
      const e = engine.current;
      if (e) {
        setFilterState(e.filterState);
        setMicErr(e.micError ?? '');
      }
      if (elapsedRef.current >= total) finish();
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, total, finish]);

  const start = async () => {
    const e = new Engine();
    engine.current = e;
    if (parentBlob) await e.setParentBlob(parentBlob);
    await e.start(settings);
    elapsedRef.current = 0;
    setElapsed(0);
    setPhase('running');
  };

  const pause = async () => {
    await engine.current?.pause();
    setPhase('paused');
  };
  const resume = async () => {
    await engine.current?.resume();
    setPhase('running');
  };
  const stopEarly = () => {
    engine.current?.stop();
    engine.current = null;
    setPhase('idle');
    setElapsed(0);
    elapsedRef.current = 0;
  };

  // valideyn səsi
  const onParent = async (b: Blob | null) => {
    setParentBlob(b);
    await engine.current?.setParentBlob(b);
  };
  const toggleRec = async () => {
    setRecErr('');
    if (recording) {
      const blob = await recording.stop();
      setRecording(null);
      await onParent(blob);
      return;
    }
    try {
      const r = await startRecording();
      setRecording(r);
      setRecSecs(0);
    } catch {
      setRecErr('Mikrofona icazə verilmədi. Əvəzində səs faylı yükləyə bilərsiniz.');
    }
  };
  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setRecSecs((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);
  useEffect(() => {
    if (recording && recSecs >= 60) void toggleRec();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recSecs]);

  const set = <K extends keyof AudioSettings>(k: K, v: AudioSettings[K]) => setSettings((s) => ({ ...s, [k]: v }));
  const toggleSource = (id: SourceId) =>
    set('sources', settings.sources.includes(id) ? settings.sources.filter((x) => x !== id) : [...settings.sources, id]);

  const active = phase === 'running' || phase === 'paused';
  const pct = Math.min(100, (elapsed / total) * 100);

  if (phase === 'done') {
    return (
      <SaveForm
        day={day}
        sessionNo={sessionNo}
        stageId={stage.id}
        demo={demo}
        volumeDb={settings.volumeDb}
        minutes={Math.round(total / 60)}
        hasVocal={!!stage.vocal}
        onSave={(d) => {
          addLog({ kind: 'session', day, session: sessionNo, stage: stage.id, minutes: Math.round(total / 60), demo, volumeDb: settings.volumeDb, ...d });
          setPhase('idle');
          setElapsed(0);
          elapsedRef.current = 0;
          const n = nextSession(profile, [...logs, { id: 'x', ts: 0, kind: 'session', day, demo, notes: '' }]);
          if (!demo && n) setDay(n.day);
          goto('diary');
        }}
        onDiscard={() => {
          setPhase('idle');
          setElapsed(0);
          elapsedRef.current = 0;
        }}
      />
    );
  }

  return (
    <div className="fade-up py-10">
      <Container>
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          {/* Əsas pleyer */}
          <div className="space-y-5">
            <div className={`rounded-3xl border ${stage.c.border} ${stage.c.soft} p-6 sm:p-8`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className={`text-sm font-semibold ${stage.c.text}`}>
                    {stage.emoji} {stage.id}-ci mərhələ · {stage.name}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">
                    {day}-ci gün · {sessionNo}-ci seans <span className="text-base font-normal text-slate-500">/ {perDay}</span>
                  </h2>
                  <p className="text-sm text-slate-600">
                    {fmtDate(dateForDay(profile.start, day))} · {profile.name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={active || day <= 1}
                    onClick={() => setDay(day - 1)}
                    className="h-9 w-9 rounded-lg border border-stone-300 bg-white text-slate-700 disabled:opacity-30"
                    aria-label="Əvvəlki gün"
                  >
                    ‹
                  </button>
                  <select
                    disabled={active}
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    className="h-9 rounded-lg border border-stone-300 bg-white px-2 text-sm disabled:opacity-50"
                  >
                    {Array.from({ length: profile.scheme }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}-ci gün {sessionsDone(logs, d) >= sessionsPerDay(d) ? '✓' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={active || day >= profile.scheme}
                    onClick={() => setDay(day + 1)}
                    className="h-9 w-9 rounded-lg border border-stone-300 bg-white text-slate-700 disabled:opacity-30"
                    aria-label="Növbəti gün"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Taymer */}
              <div className="mt-8 flex flex-col items-center">
                <div className="relative flex h-44 w-44 items-center justify-center">
                  {phase === 'running' && <span className={`pulse-ring absolute inset-4 rounded-full ${stage.c.bar} opacity-30`} />}
                  <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="46" fill="none" stroke="white" strokeWidth="5" />
                    <circle
                      cx="50"
                      cy="50"
                      r="46"
                      fill="none"
                      stroke="currentColor"
                      className={stage.c.text}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={2 * Math.PI * 46 * (1 - pct / 100)}
                    />
                  </svg>
                  <div className="text-center">
                    <p className="text-4xl font-semibold tabular-nums text-slate-900">{mmss(Math.max(0, total - elapsed))}</p>
                    <p className="text-xs text-slate-500">{phase === 'paused' ? 'fasilə' : active ? 'qalıb' : `${demo ? '1' : '30'} dəqiqə`}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {phase === 'idle' && (
                    <Button className="!px-8 !py-3 text-base" disabled={!ready} onClick={start}>
                      ▶ Seansı başlat
                    </Button>
                  )}
                  {phase === 'running' && (
                    <Button variant="secondary" onClick={pause}>
                      ❚❚ Fasilə
                    </Button>
                  )}
                  {phase === 'paused' && <Button onClick={resume}>▶ Davam et</Button>}
                  {active && (
                    <Button variant="ghost" onClick={stopEarly}>
                      ■ Dayandır
                    </Button>
                  )}
                </div>

                {phase === 'idle' && (
                  <div className="mt-5 w-full max-w-md space-y-3">
                    <label className="flex cursor-pointer gap-3 rounded-xl bg-white/80 p-3 text-sm leading-relaxed text-slate-700">
                      <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-teal-700" />
                      <span>
                        Qulaqlıq taxılıb, cihazın səsi aşağı və rahat səviyyədədir, uşaq nəzarət altındadır. Qulaqda
                        ağrı və ya narahatlıq olsa, seansı dərhal dayandıracağam.
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 text-xs text-slate-500">
                      <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} className="accent-teal-700" />
                      Sınaq rejimi: 1 dəqiqəlik (gündəlikdə irəliləyiş sayılmır)
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Vizualizator */}
            <Card className="!p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Canlı spektr</span>
                <div className="flex gap-1.5">
                  {(
                    [
                      ['low', 'Aşağı tezlik'],
                      ['high', 'Yuxarı tezlik'],
                      ['dry', 'Tam spektr'],
                    ] as const
                  ).map(([k, l]) => (
                    <span
                      key={k}
                      className={`rounded-full px-2.5 py-1 transition ${
                        active && filterState === k ? 'bg-teal-700 text-white' : 'bg-stone-100 text-slate-400'
                      }`}
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
              <Spectrum engine={engine} active={phase === 'running'} />
              {micErr && <p className="mt-2 text-xs text-rose-600">{micErr}</p>}
              {settings.sources.includes('mic') && (
                <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                  🎤 Mikrofon aktivdir: əks-səs (fidbek) olmaması üçün yalnız qulaqlıqla istifadə edin.
                </p>
              )}
            </Card>

            <ActivityCard stageId={stage.id} running={phase === 'running'} />
          </div>

          {/* Yan panel */}
          <div className="space-y-5">
            <Card>
              <h3 className="font-semibold text-slate-900">Seans parametrləri</h3>
              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-slate-700">Səs səviyyəsi</span>
                    <span className={`tabular-nums ${settings.volumeDb > -6 ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{settings.volumeDb} dB</span>
                  </div>
                  <input type="range" min={-40} max={-3} step={1} value={settings.volumeDb} onChange={(e) => set('volumeDb', Number(e.target.value))} className="w-full" />
                  <p className="text-xs text-slate-400">Proqram norması: −10 dB. Həmişə aşağı və rahat səviyyədə saxlayın.</p>
                  {settings.volumeDb > -6 && <p className="mt-1 text-xs text-rose-600">Səs yüksəkdir — azaltmaq tövsiyə olunur.</p>}
                </div>
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-slate-700">Sol ↔ Sağ balans</span>
                    <span className="text-slate-500">{settings.balance === 0 ? 'mərkəz' : settings.balance < 0 ? `sol +${Math.round(-settings.balance * 12)} dB` : `sağ +${Math.round(settings.balance * 12)} dB`}</span>
                  </div>
                  <input type="range" min={-1} max={1} step={0.05} value={settings.balance} onChange={(e) => set('balance', Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-slate-700">Dinamik filtr</span>
                    <span className="text-slate-500">{Math.round(settings.dynamic * 100)}%</span>
                  </div>
                  <input type="range" min={0} max={1} step={0.05} value={settings.dynamic} onChange={(e) => set('dynamic', Number(e.target.value))} className="w-full" />
                </div>
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-slate-700">Sümük keçiriciliyi</span>
                    <span className="text-slate-500">{Math.round(settings.bone * 100)}%</span>
                  </div>
                  <input type="range" min={0} max={1} step={0.05} value={settings.bone} onChange={(e) => set('bone', Number(e.target.value))} className="w-full" />
                </div>
                <label className="flex cursor-pointer items-center justify-between rounded-lg bg-stone-50 px-3 py-2">
                  <span className="font-medium text-slate-700">2000–8000 Hz filtr</span>
                  <input type="checkbox" checked={settings.band} onChange={(e) => set('band', e.target.checked)} className="h-4 w-4 accent-teal-700" />
                </label>
              </div>
              <button onClick={() => setSettings(personalise(stage.id, profile, day))} className="mt-4 text-xs font-medium text-teal-700 hover:underline">
                ↺ Mərhələ parametrlərinə qaytar
              </button>
            </Card>

            <Card>
              <h3 className="font-semibold text-slate-900">Səs mənbələri</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {ALL_SOURCES.map((id) => {
                  const on = settings.sources.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => toggleSource(id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        on ? 'border-teal-700 bg-teal-700 text-white' : 'border-stone-300 bg-white text-slate-600 hover:border-teal-400'
                      }`}
                    >
                      {SOURCE_LABEL[id]}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Musiqi və xor brauzerdə sintez olunur (Motsart üslubunda Alberti bası + melodiya, D dorian xor, yüksək
                simlilər). Mərkəzdə istifadə olunan peşəkar filtr olunmuş yazılar bunları əvəz edə bilər.
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Valideyn səsi</h3>
                {parentBlob && <Pill className="!bg-teal-100 !text-teal-800">Hazırdır</Pill>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Ana və ya atanın səsi yüksək tezliyə (3000 Hz+) süzülərək təqdim edilir. Qısa, mehriban mətn yazın:
                <em> “Salam, əzizim. Mən səni çox sevirəm. Bu gün birlikdə oynayacağıq.”</em>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant={recording ? 'danger' : 'secondary'} onClick={toggleRec}>
                  {recording ? `■ Dayandır (${recSecs} s)` : '● Səsi yaz'}
                </Button>
                <label className="inline-flex cursor-pointer items-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-stone-50">
                  Fayl yüklə
                  <input type="file" accept="audio/*" className="hidden" onChange={(e) => e.target.files?.[0] && onParent(e.target.files[0])} />
                </label>
                {parentBlob && (
                  <Button variant="ghost" onClick={() => onParent(null)}>
                    Sil
                  </Button>
                )}
              </div>
              {recErr && <p className="mt-2 text-xs text-rose-600">{recErr}</p>}
              {stage.id === 2 && !parentBlob && <p className="mt-2 text-xs text-amber-700">2-ci mərhələdə valideyn səsi əsas stimuldur. Yazı olmadan yalnız xor və simlilər səslənəcək.</p>}
              <p className="mt-2 text-xs text-slate-400">Yazı yalnız bu brauzer sessiyasında saxlanılır, serverə göndərilmir.</p>
            </Card>

            <button onClick={() => setShowAdv(!showAdv)} className="w-full text-left text-xs font-medium text-slate-500 hover:text-slate-700">
              {showAdv ? '▾' : '▸'} Mərhələ haqqında
            </button>
            {showAdv && (
              <Card className="text-sm">
                <p className="font-medium text-slate-800">{stage.title}</p>
                <p className="mt-1 text-slate-600">{stage.desc}</p>
                <p className="mt-2 text-xs text-slate-500">
                  <strong>Material:</strong> {stage.audio}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  <strong>Rejim:</strong> {stage.regime}
                </p>
              </Card>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

function Spectrum({ engine, active }: { engine: React.MutableRefObject<Engine | null>; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx2 = canvas.getContext('2d');
    if (!ctx2) return;
    let raf = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx2.clearRect(0, 0, w, h);
      const an = engine.current?.analyser;
      const bars = 48;
      const bw = w / bars;
      let data: Uint8Array<ArrayBuffer> | null = null;
      if (an && active) {
        data = new Uint8Array(new ArrayBuffer(an.frequencyBinCount));
        an.getByteFrequencyData(data);
      }
      for (let i = 0; i < bars; i++) {
        let v = 0.04;
        if (data) {
          const bin = Math.floor(Math.pow(i / bars, 1.6) * data.length * 0.8);
          v = Math.max(0.04, data[bin] / 255);
        }
        const bh = v * h;
        const grad = ctx2.createLinearGradient(0, h - bh, 0, h);
        grad.addColorStop(0, '#14b8a6');
        grad.addColorStop(1, '#0f766e');
        ctx2.fillStyle = grad;
        ctx2.beginPath();
        ctx2.roundRect(i * bw + 1.5, h - bh, bw - 3, bh, 3);
        ctx2.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [active, engine]);
  return <canvas ref={ref} width={640} height={110} className="h-28 w-full rounded-lg bg-stone-50" />;
}

function ActivityCard({ stageId, running }: { stageId: 1 | 2 | 3; running: boolean }) {
  const list = ACTIVITIES[stageId];
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [stageId]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % list.length), 20000);
    return () => window.clearInterval(id);
  }, [running, list.length]);
  const title = stageId === 1 ? 'Seans zamanı sakit fəaliyyət' : stageId === 2 ? '10 dəqiqəlik vokal məşq' : 'Vokal və oxu məşqi';
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <button onClick={() => setI((i + 1) % list.length)} className="text-xs font-medium text-teal-700 hover:underline">
          Növbəti →
        </button>
      </div>
      <p key={i} className="fade-up mt-3 rounded-xl bg-teal-50 p-4 text-lg leading-snug text-teal-950">
        {list[i]}
      </p>
      <div className="mt-3 flex gap-1.5">
        {list.map((_, k) => (
          <span key={k} className={`h-1.5 flex-1 rounded-full ${k === i ? 'bg-teal-600' : 'bg-stone-200'}`} />
        ))}
      </div>
    </Card>
  );
}

function Rating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-slate-800">{label}</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`h-10 flex-1 rounded-lg border text-sm font-medium transition ${
              value === n ? 'border-teal-700 bg-teal-700 text-white' : 'border-stone-300 bg-white text-slate-600 hover:border-teal-400'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

function SaveForm({
  day,
  sessionNo,
  demo,
  minutes,
  hasVocal,
  onSave,
  onDiscard,
}: {
  day: number;
  sessionNo: number;
  stageId: number;
  demo: boolean;
  volumeDb: number;
  minutes: number;
  hasVocal: boolean;
  onSave: (d: { mood: number; attention: number; eye: number; vocal: boolean; notes: string }) => void;
  onDiscard: () => void;
}) {
  const [mood, setMood] = useState(3);
  const [attention, setAttention] = useState(3);
  const [eye, setEye] = useState(3);
  const [vocal, setVocal] = useState(false);
  const [notes, setNotes] = useState('');
  return (
    <Container className="py-12">
      <div className="fade-up mx-auto max-w-xl">
        <div className="text-center">
          <div className="text-5xl">🎉</div>
          <h2 className="mt-3 text-2xl font-semibold text-slate-900">Seans tamamlandı</h2>
          <p className="mt-1 text-sm text-slate-600">
            {day}-ci gün · {sessionNo}-ci seans · {minutes} dəq {demo && '(sınaq rejimi)'}
          </p>
        </div>
        <Card className="mt-6 space-y-5">
          <p className="text-sm text-slate-600">Valideyn müşahidəsini gündəliyə qeyd edin (1 — çox zəif, 5 — çox yaxşı):</p>
          <Rating label="Əhval və rahatlıq" value={mood} onChange={setMood} />
          <Rating label="Diqqət" value={attention} onChange={setAttention} />
          <Rating label="Göz təması / əlaqə" value={eye} onChange={setEye} />
          {hasVocal && (
            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-stone-50 p-3 text-sm">
              <input type="checkbox" checked={vocal} onChange={(e) => setVocal(e.target.checked)} className="h-4 w-4 accent-teal-700" />
              10 dəqiqəlik vokal məşq edildi
            </label>
          )}
          <div>
            <p className="mb-1.5 text-sm font-medium text-slate-800">Qeydlər</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Yeni sözlər, yuxu, əhval, səs-küyə reaksiya…"
              className="w-full rounded-xl border border-stone-300 p-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => onSave({ mood, attention, eye, vocal, notes })}>
              Gündəliyə yaz
            </Button>
            <Button variant="ghost" onClick={onDiscard}>
              Keç
            </Button>
          </div>
        </Card>
      </div>
    </Container>
  );
}
