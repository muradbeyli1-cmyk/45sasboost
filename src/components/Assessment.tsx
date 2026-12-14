import { useState } from 'react';
import {
  ANSWER_LABELS,
  AREAS,
  QUESTIONS,
  SCHEMES,
  areaScores,
  isComplete,
  levelOf,
  recommend,
  totalScore,
} from '../data';
import type { Store } from '../store';
import type { Tab } from '../App';
import { Button, Card, Container, SectionTitle } from './ui';

export default function Assessment({ store, goto }: { store: Store; goto: (t: Tab) => void }) {
  const { profile, setProfile } = store;
  const [answers, setAnswers] = useState<(number | null)[]>(profile.answers);
  const [idx, setIdx] = useState(() => (isComplete(profile.answers) ? QUESTIONS.length : Math.max(0, profile.answers.findIndex((a) => a === null))));
  const done = idx >= QUESTIONS.length;

  const choose = (v: number) => {
    const next = [...answers];
    next[idx] = v;
    setAnswers(next);
    const last = idx === QUESTIONS.length - 1;
    window.setTimeout(() => {
      if (last) {
        const rec = recommend(totalScore(next));
        setProfile((p) => ({ ...p, answers: next, scheme: p.created ? p.scheme : rec }));
      } else {
        setProfile((p) => ({ ...p, answers: next }));
      }
      setIdx(idx + 1);
    }, 180);
  };

  const restart = () => {
    const empty = Array(15).fill(null);
    setAnswers(empty);
    setProfile((p) => ({ ...p, answers: empty }));
    setIdx(0);
  };

  return (
    <div className="fade-up py-12">
      <Container>
        <SectionTitle
          eyebrow="Pulsuz qiymətləndirmə"
          title="Ehtiyac profili anketi"
          text="15 suallıq anket 5 funksional sahə üzrə ehtiyac profilini çıxarır və hansı sxemin daha uyğun olduğunu göstərir. Nəticə dərhal ekranda görünür."
        />

        {!done ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <Card className="p-6 sm:p-8">
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>
                    Sual {idx + 1} / {QUESTIONS.length}
                  </span>
                  <span>
                    {AREAS[QUESTIONS[idx].area].icon} {AREAS[QUESTIONS[idx].area].name}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${(idx / QUESTIONS.length) * 100}%` }} />
                </div>
              </div>
              <h3 key={idx} className="fade-up min-h-[3.5rem] text-xl font-medium leading-snug text-slate-900">
                {QUESTIONS[idx].q}
              </h3>
              <div className="mt-6 grid gap-2.5">
                {ANSWER_LABELS.map((l, v) => (
                  <button
                    key={l}
                    onClick={() => choose(v)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                      answers[idx] === v
                        ? 'border-teal-600 bg-teal-50 text-teal-900'
                        : 'border-stone-200 bg-white hover:border-teal-400 hover:bg-teal-50/50'
                    }`}
                  >
                    <span className="font-medium">{l}</span>
                    <span className="text-xs text-slate-400">{v} bal</span>
                  </button>
                ))}
              </div>
              <div className="mt-6 flex justify-between">
                <Button variant="ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
                  ← Geri
                </Button>
                <Button variant="ghost" disabled={answers[idx] === null} onClick={() => setIdx(idx + 1)}>
                  İrəli →
                </Button>
              </div>
            </Card>
            <div className="space-y-2">
              {AREAS.map((a, i) => (
                <div
                  key={a.name}
                  className={`rounded-xl border px-4 py-3 text-sm ${QUESTIONS[idx].area === i ? 'border-teal-500 bg-teal-50' : 'border-stone-200 bg-white'}`}
                >
                  <p className="font-medium text-slate-800">
                    {a.icon} Sahə {i + 1}
                  </p>
                  <p className="text-xs text-slate-500">{a.name}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Result answers={answers} goto={goto} restart={restart} />
        )}

        <p className="mt-8 text-xs leading-relaxed text-slate-500">
          Bu anket skrininq vasitəsidir, klinik diaqnoz qoymur. Yekun proqram mərkəzdə aparılan dinləmə profili (60
          dəqiqə) və mütəxəssis söhbəti əsasında tərtib olunur. Maksimal bal: 60.
        </p>
      </Container>
    </div>
  );
}

function Result({ answers, goto, restart }: { answers: (number | null)[]; goto: (t: Tab) => void; restart: () => void }) {
  const total = totalScore(answers);
  const rec = recommend(total);
  const scheme = SCHEMES.find((s) => s.id === rec)!;
  const scores = areaScores(answers);
  const order = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);

  return (
    <div className="fade-up grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="rounded-2xl bg-gradient-to-br from-teal-700 to-teal-900 p-6 text-white">
        <p className="text-sm text-teal-100">Ümumi bal</p>
        <p className="mt-1 text-6xl font-semibold">
          {total}
          <span className="text-2xl font-normal text-teal-200"> / 60</span>
        </p>
        <div className="mt-6 rounded-xl bg-white/10 p-4">
          <p className="text-xs uppercase tracking-wide text-teal-200">Uyğun sxem</p>
          <p className="mt-1 text-2xl font-semibold">
            {scheme.name} <span className="text-base font-normal text-teal-100">· {scheme.tag}</span>
          </p>
          <p className="mt-2 text-sm text-teal-50">{scheme.forWhom}</p>
          <p className="mt-2 text-xs text-teal-200">
            {scheme.id} gün · {scheme.id} saat · {scheme.stages}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => goto('builder')}>
            Proqramımı qur →
          </Button>
          <button onClick={restart} className="rounded-xl px-3 py-2 text-sm text-teal-100 hover:bg-white/10">
            Yenidən doldur
          </button>
        </div>
      </div>

      <Card>
        <h3 className="font-semibold text-slate-900">Sahələr üzrə profil</h3>
        <p className="text-sm text-slate-500">Hər sahə üçün maksimum 12 bal. Yüksək bal daha çox dəstək ehtiyacını göstərir.</p>
        <div className="mt-5 space-y-4">
          {AREAS.map((a, i) => (
            <div key={a.name}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="font-medium text-slate-800">
                  {a.icon} {a.name}
                </span>
                <span className="text-slate-500">
                  {scores[i]} / 12 · {levelOf(scores[i])}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                <div
                  className={`h-full rounded-full ${scores[i] >= 9 ? 'bg-amber-500' : scores[i] >= 5 ? 'bg-teal-500' : 'bg-teal-300'}`}
                  style={{ width: `${(scores[i] / 12) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        {order[0].s > 0 && (
          <p className="mt-5 rounded-xl bg-stone-50 p-3 text-sm text-slate-700">
            Əsas diqqət sahələri: <strong>{AREAS[order[0].i].name}</strong>
            {order[1].s > 0 && (
              <>
                {' '}
                və <strong>{AREAS[order[1].i].name}</strong>
              </>
            )}
            .
            {scores[4] >= 8 && ' Hissi emal balı yüksək olduğundan seans səsi daha aşağı səviyyədən başlayacaq.'}
          </p>
        )}
      </Card>
    </div>
  );
}
