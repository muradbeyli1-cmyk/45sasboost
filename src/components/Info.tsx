import { PROCESS, SCHEMES, STAGES, TECH } from '../data';
import { Button, Container, SectionTitle } from './ui';
import type { Tab } from '../App';

export default function Info({ goto }: { goto: (t: Tab) => void }) {
  return (
    <div className="fade-up">
      <section className="py-12">
        <Container>
          <SectionTitle
            eyebrow="Mərhələlər"
            title="45 günlük tam sxem"
            text="Standart sxem ilk iki mərhələdən (30 gün) ibarətdir. Ağır vəziyyətlərdə üçüncü — vokal mərhələ də əlavə olunur."
          />
          <div className="space-y-5">
            {STAGES.map((s) => (
              <article key={s.id} className={`overflow-hidden rounded-2xl border ${s.c.border} bg-white`}>
                <div className="grid md:grid-cols-[220px_1fr]">
                  <div className={`${s.c.soft} flex flex-col justify-between p-6`}>
                    <div>
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${s.c.solid} text-lg font-semibold text-white`}>
                        {s.id}
                      </span>
                      <p className={`mt-4 text-sm font-semibold ${s.c.text}`}>
                        {s.range[0]} – {s.range[1]}-ci günlər
                      </p>
                      <p className="text-xs text-slate-500">{s.sessionsLabel}</p>
                    </div>
                    <div className="mt-6 text-4xl">{s.emoji}</div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900">{s.title}</h3>
                    <p className={`text-sm font-medium ${s.c.text}`}>{s.subtitle}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-700">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${s.c.bar}`} />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-stone-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Audio material</p>
                        <p className="mt-1 text-sm text-slate-800">{s.audio}</p>
                      </div>
                      <div className="rounded-xl bg-stone-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rejim</p>
                        <p className="mt-1 text-sm text-slate-800">{s.regime}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-12">
        <Container>
          <SectionTitle
            eyebrow="Avadanlıq və texnologiya"
            title="Səs necə dəyişdirilir?"
            text="Proqramın gücü musiqidə deyil, səsə tətbiq olunan mühəndislik dəyişikliklərindədir."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH.map((t) => (
              <div key={t.title} className="rounded-2xl border border-stone-200 bg-[#faf9f5] p-5">
                <div className="text-2xl">{t.icon}</div>
                <h3 className="mt-3 font-semibold text-slate-900">{t.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <SectionTitle eyebrow="Sxemlər" title="Hansı sxem kimə uyğundur?" />
          <div className="grid gap-4 md:grid-cols-3">
            {SCHEMES.map((s) => (
              <div
                key={s.id}
                className={`relative rounded-2xl border p-6 ${s.popular ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-600/20' : 'border-stone-200 bg-white'}`}
              >
                {s.popular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-teal-700 px-3 py-1 text-xs font-medium text-white">
                    Ən çox seçilən
                  </span>
                )}
                <p className="text-sm font-medium text-slate-500">
                  {s.name} · {s.tag}
                </p>
                <div className="mt-3 flex items-end gap-6">
                  <div>
                    <p className="text-4xl font-semibold text-slate-900">{s.id}</p>
                    <p className="text-xs text-slate-500">dinləmə günü</p>
                  </div>
                  <div>
                    <p className="text-4xl font-semibold text-slate-900">{s.id}</p>
                    <p className="text-xs text-slate-500">saat stimul</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-700">{s.forWhom}</p>
                <p className="mt-3 text-xs text-slate-500">Əhatə: {s.stages}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-12">
        <Container>
          <SectionTitle eyebrow="Axın" title="Proses addım-addım" />
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="flex gap-4 rounded-2xl border border-stone-200 bg-[#faf9f5] p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => goto('assess')}>15 suallıq anketi doldur</Button>
            <Button variant="secondary" onClick={() => goto('builder')}>
              Proqramımı qur
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
