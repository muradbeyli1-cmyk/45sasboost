import { useState } from 'react';
import {
  AREAS,
  SCHEMES,
  STAGES,
  areaScores,
  isComplete,
  personalise,
  recommend,
  sessionsPerDay,
  stagesFor,
  totalScore,
  type Scheme,
} from '../data';
import { SOURCE_LABEL } from '../audio';
import { dateForDay, fmtDate, nextSession, sessionsDone, type Store } from '../store';
import type { Tab } from '../App';
import { Button, Card, Container, Pill, SectionTitle } from './ui';

const field = 'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20';

export default function Builder({ store, goto, openDay }: { store: Store; goto: (t: Tab) => void; openDay: (d?: number) => void }) {
  const { profile, setProfile, logs } = store;
  const [err, setErr] = useState('');
  const complete = isComplete(profile.answers);
  const rec = complete ? recommend(totalScore(profile.answers)) : null;
  const up = <K extends keyof typeof profile>(k: K, v: (typeof profile)[K]) => setProfile((p) => ({ ...p, [k]: v }));

  const create = () => {
    if (!profile.name.trim()) return setErr('Zəhmət olmasa iştirakçının adını yazın.');
    if (!profile.safetyOk) return setErr('Təhlükəsizlik təsdiqini qeyd edin.');
    setErr('');
    setProfile((p) => ({ ...p, created: true }));
  };

  const stages = stagesFor(profile.scheme);
  const nxt = nextSession(profile, logs);
  const doneDays = Array.from({ length: profile.scheme }, (_, i) => i + 1).filter((d) => sessionsDone(logs, d) >= sessionsPerDay(d)).length;

  return (
    <div className="fade-up py-12">
      <Container>
        <SectionTitle
          eyebrow="Proqramımı qur"
          title="Fərdi dinləti proqramı"
          text="Sxemi seçin, iştirakçı məlumatlarını daxil edin — hər mərhələ üçün tarixlər, rejim və səs parametrləri avtomatik qurulacaq."
        />

        <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
          <Card className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">İştirakçının adı</label>
              <input className={field} value={profile.name} onChange={(e) => up('name', e.target.value)} placeholder="Ad" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Yaş</label>
                <input className={field} type="number" min={3} max={99} value={profile.age} onChange={(e) => up('age', e.target.value)} placeholder="3+" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Başlama tarixi</label>
                <input className={field} type="date" value={profile.start} onChange={(e) => up('start', e.target.value)} />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Sxem</label>
              <div className="grid gap-2">
                {SCHEMES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => up('scheme', s.id as Scheme)}
                    className={`rounded-xl border p-3 text-left transition ${
                      profile.scheme === s.id ? 'border-teal-600 bg-teal-50' : 'border-stone-200 hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        {s.name} <span className="font-normal text-slate-500">· {s.tag}</span>
                      </span>
                      <span className="flex gap-1.5">
                        {rec === s.id && <Pill className="!bg-teal-700 !text-white">Anketə görə</Pill>}
                        {s.popular && <Pill>Ən çox seçilən</Pill>}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{s.forWhom}</p>
                  </button>
                ))}
              </div>
              {!complete && (
                <button onClick={() => goto('assess')} className="mt-2 text-xs font-medium text-teal-700 hover:underline">
                  Sxem seçimində çətinlik çəkirsiniz? Anketi doldurun →
                </button>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Dominant qulaq (dinləmə profilindən)</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['left', 'Sol'],
                    ['right', 'Sağ'],
                    ['none', 'Məlum deyil'],
                  ] as const
                ).map(([v, l]) => (
                  <button
                    key={v}
                    onClick={() => up('ear', v)}
                    className={`rounded-xl border px-2 py-2 text-sm ${profile.ear === v ? 'border-teal-600 bg-teal-50 font-medium text-teal-900' : 'border-stone-200 hover:border-teal-300'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-500">Seçilərsə, qeyri-dominant qulağa bir qədər çox intensivlik verilir (balanslı qulaqlıq).</p>
            </div>

            <label className="flex cursor-pointer gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-teal-700" checked={profile.safetyOk} onChange={(e) => up('safetyOk', e.target.checked)} />
              <span>
                Təsdiq edirəm: qulaq iltihabı, eşitmə itkisi şübhəsi, epilepsiya və ya kəskin ağrı yoxdur (və ya həkim
                icazəsi alınıb). Proqramın tibbi müalicə olmadığını başa düşürəm.
              </span>
            </label>
            {err && <p className="text-sm text-rose-600">{err}</p>}
            <Button className="w-full" onClick={create}>
              {profile.created ? 'Proqramı yenilə' : 'Proqramı yarat'}
            </Button>
          </Card>

          <div className="space-y-5">
            {!profile.created ? (
              <Card className="flex min-h-[320px] flex-col items-center justify-center text-center">
                <div className="text-5xl">🎧</div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">Proqramınız burada görünəcək</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">Formu doldurun və “Proqramı yarat” düyməsini basın.</p>
              </Card>
            ) : (
              <>
                <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-6 text-white">
                  <p className="text-sm text-teal-200">Fərdi proqram</p>
                  <h3 className="mt-1 text-2xl font-semibold">
                    {profile.name}
                    {profile.age && <span className="font-normal text-teal-100">, {profile.age} yaş</span>}
                  </h3>
                  <p className="mt-1 text-sm text-teal-100">
                    {SCHEMES.find((s) => s.id === profile.scheme)!.name} · {profile.scheme} gün · {fmtDate(dateForDay(profile.start, 1))} –{' '}
                    {fmtDate(dateForDay(profile.start, profile.scheme))}
                  </p>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-teal-100">
                      <span>İrəliləyiş</span>
                      <span>
                        {doneDays} / {profile.scheme} gün
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/20">
                      <div className="h-full rounded-full bg-amber-300" style={{ width: `${(doneDays / profile.scheme) * 100}%` }} />
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {nxt ? (
                      <Button variant="secondary" onClick={() => openDay(nxt.day)}>
                        ▶ {nxt.day}-ci gün, {nxt.session}-ci seansı başla
                      </Button>
                    ) : (
                      <span className="rounded-xl bg-white/15 px-3 py-2 text-sm">🎉 Bütün seanslar tamamlandı</span>
                    )}
                    <button onClick={() => goto('diary')} className="rounded-xl px-3 py-2 text-sm text-teal-100 hover:bg-white/10">
                      Gündəliyə bax
                    </button>
                  </div>
                </div>

                {isComplete(profile.answers) && (
                  <Card>
                    <h4 className="text-sm font-semibold text-slate-900">Anket nəticəsinə görə fərdiləşdirmə</h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {areaScores(profile.answers).map((s, i) => (
                        <Pill key={i}>
                          {AREAS[i].icon} {AREAS[i].name}: {s}/12
                        </Pill>
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      {areaScores(profile.answers)[4] >= 8
                        ? 'Hissi emal balı yüksəkdir — səs səviyyəsi 3 dB aşağı, dinamik filtr isə daha yumşaq başlayır. '
                        : 'Standart başlanğıc səs səviyyəsi tətbiq olunur. '}
                      İlk 3 gündə adaptasiya üçün səs əlavə 4 dB aşağı salınır.
                    </p>
                  </Card>
                )}

                {stages.map((st) => {
                  const first = personalise(st.id, profile, st.range[0] + 3);
                  const lastDay = Math.min(st.range[1], profile.scheme);
                  const per = st.id === 3 ? '2 seans (41–45-ci günlər: 1 seans)' : '2 seans';
                  return (
                    <Card key={st.id} className={`border ${st.c.border}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-10 w-10 items-center justify-center rounded-full text-lg text-white ${st.c.solid}`}>{st.id}</span>
                          <div>
                            <h4 className="font-semibold text-slate-900">{st.title}</h4>
                            <p className={`text-sm ${st.c.text}`}>{st.subtitle}</p>
                          </div>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <p className="font-semibold text-slate-800">
                            {st.range[0]}–{lastDay}-ci günlər
                          </p>
                          <p>
                            {fmtDate(dateForDay(profile.start, st.range[0]))} – {fmtDate(dateForDay(profile.start, lastDay))}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        <div className={`rounded-xl p-3 ${st.c.soft}`}>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Gündəlik rejim</p>
                          <p className="mt-1 text-slate-800">
                            {per} × 30 dəq{st.vocal ? ` + ${st.vocal}` : ''}
                          </p>
                        </div>
                        <div className={`rounded-xl p-3 ${st.c.soft}`}>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Səs mənbələri</p>
                          <p className="mt-1 text-slate-800">{first.sources.map((s) => SOURCE_LABEL[s]).join(' · ')}</p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
                        {[
                          ['Səs', `${first.volumeDb} dB`],
                          ['Dinamik filtr', `${Math.round(first.dynamic * 100)}%`],
                          ['Sümük keçiriciliyi', `${Math.round(first.bone * 100)}%`],
                          ['Balans', first.balance === 0 ? 'Mərkəz' : first.balance < 0 ? 'Sol ↑' : 'Sağ ↑'],
                        ].map(([k, v]) => (
                          <div key={k} className="rounded-lg border border-stone-200 py-2">
                            <p className="text-slate-500">{k}</p>
                            <p className="font-semibold text-slate-900">{v}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button variant="ghost" className="!px-2 !py-1.5" onClick={() => openDay(st.range[0])}>
                          {st.range[0]}-ci gündən başla →
                        </Button>
                      </div>
                    </Card>
                  );
                })}

                <p className="rounded-xl bg-stone-100 p-4 text-xs leading-relaxed text-slate-600">
                  Mərhələlər arası inteqrasiya fasilələri (qazancların sabitləşməsi üçün) mütəxəssislə razılaşdırılır.
                  Hər 15 günlük blokdan sonra gündəlikdəki müşahidələr əsasında növbəti addım müzakirə olunur.
                  Mərhələlər: {STAGES.filter((s) => s.range[0] <= profile.scheme).map((s) => s.name).join(' → ')}.
                </p>
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
