import hero from '../assets/hero.jpg';
import { ADDRESS, BENEFITS, HOURS, PHONE, PHONE_HREF, SCIENCE, WHO } from '../data';
import { Button, Container, Disclaimer, SectionTitle } from './ui';
import type { Tab } from '../App';

export default function Home({ goto }: { goto: (t: Tab) => void }) {
  return (
    <div className="fade-up">
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-[#f7f5ef] to-[#f7f5ef]">
        <Container className="grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3 py-1 text-xs font-medium text-teal-800">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" /> 3 yaşdan yuxarı uşaqlar və böyüklər üçün
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
              SAS-Boost <span className="text-teal-700">Dinləti Proqramı</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              Nöroplastisitə araşdırmalarına əsaslanan beyin stimullaşdırma proqramı. Hər uşağa fərdi seçilmiş səslər
              qulaqlıq vasitəsilə dinlədilir — iki yarıkürənin daha sürətli və balanslı işləməsinə dəstək verir.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => goto('assess')}>Qiymətləndirməyə başla</Button>
              <Button variant="secondary" onClick={() => goto('builder')}>
                Proqramımı qur
              </Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-stone-200 pt-6">
              {[
                ['3', 'mərhələ'],
                ['45', 'günə qədər'],
                ['15', 'suallıq anket'],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="text-3xl font-semibold text-slate-900">{n}</dt>
                  <dd className="text-sm text-slate-500">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-teal-200/40" />
            <img
              src={hero}
              alt="Qulaqlıqla dinləmə seansında olan uşaq"
              className="relative aspect-[4/5] w-full rounded-[1.75rem] object-cover shadow-xl"
            />
          </div>
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionTitle
            eyebrow="Faydalar"
            title="Proqramın fayda göstərdiyi sahələr"
            text="Proqram ayrı-ayrı simptomlara deyil, beynin məlumatı emal etmə üsuluna təsir edir — bu səbəbdən təsir bir neçə sahəyə eyni vaxtda yayılır."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b) => (
              <div key={b.title} className="rounded-2xl border border-stone-200 bg-white p-5">
                <div className="text-2xl">{b.icon}</div>
                <h3 className="mt-3 font-semibold text-slate-900">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{b.text}</p>
              </div>
            ))}
            <button
              onClick={() => goto('program')}
              className="flex flex-col justify-between rounded-2xl bg-teal-800 p-5 text-left text-white transition hover:bg-teal-900"
            >
              <span className="text-sm text-teal-100">Üç mərhələli sxem</span>
              <span className="mt-6 text-lg font-semibold">Mərhələlərə və texnologiyaya bax →</span>
            </button>
          </div>
        </Container>
      </section>

      <section className="bg-white py-14">
        <Container>
          <SectionTitle
            eyebrow="Kimlər üçün"
            title="Hansı hallarda tətbiq olunur"
            text="Dil və danışıq pozğunluqları, autizm spektri, Down sindromu və serebral iflic kimi vəziyyətlərdə 3 yaşdan yuxarı uşaqlar və böyüklər üçün."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WHO.map((w) => (
              <div key={w.title} className="rounded-2xl border border-stone-200 bg-[#faf9f5] p-5">
                <h3 className="font-semibold text-slate-900">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{w.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">
            <strong>Vacibdir:</strong> proqram tibbi diaqnozun və müalicənin əvəzi deyil. Zehin, danışıq və hərəki
            inkişafı dəstəkləyən təhsil-reabilitasiya proqramıdır və həkim təyin etdiyi müalicə ilə paralel aparılır.
          </p>
        </Container>
      </section>

      <section className="py-14">
        <Container>
          <SectionTitle eyebrow="Elmi əsas" title="Qulaq yalnız “eşitmə” orqanı deyil" text="Qulaq bədənin tarazlıq və oyanıqlıq sistemidir. Strukturlaşdırılmış dinləmə stimulu beyində yeni sinir əlaqələrinin formalaşmasına şərait yaradır." />
          <div className="grid gap-4 sm:grid-cols-2">
            {SCIENCE.map((s, i) => (
              <div key={s.title} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="pb-16">
        <Container>
          <div className="rounded-3xl bg-gradient-to-br from-teal-800 to-teal-900 p-8 text-white sm:p-12">
            <p className="text-sm font-medium text-teal-200">Bütün proqramlar mütəxəssis nəzarətində</p>
            <h2 className="mt-2 max-w-xl text-2xl font-semibold sm:text-3xl">
              Qısa vaxtda həyatınızda fərq yaradaq. Psixoloq və uşaq inkişafı müəllimlərimiz hər addımda sizinlədir.
            </h2>
            <div className="mt-6 grid gap-3 text-sm text-teal-50 sm:grid-cols-3">
              <a href={PHONE_HREF} className="font-semibold underline-offset-4 hover:underline">
                📞 {PHONE}
              </a>
              <span>🕘 {HOURS}</span>
              <span>📍 {ADDRESS}</span>
            </div>
          </div>
          <div className="mt-6">
            <Disclaimer />
          </div>
        </Container>
      </section>
    </div>
  );
}
