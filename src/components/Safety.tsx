import { ADDRESS, FAQ, HOURS, MAIN_SITE, PHONE, PHONE_HREF, SAFETY } from '../data';
import { Container, Disclaimer, SectionTitle } from './ui';

export default function Safety() {
  return (
    <div className="fade-up py-12">
      <Container>
        <SectionTitle eyebrow="Təhlükəsizlik" title="Nəyi bilmək lazımdır" />
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {SAFETY.map((s) => (
              <div key={s} className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm text-teal-800">✓</span>
                <p className="text-sm leading-relaxed text-slate-700">{s}</p>
              </div>
            ))}
            <Disclaimer />
          </div>
          <div className="rounded-2xl bg-teal-800 p-6 text-white">
            <p className="text-sm text-teal-200">Suallarınız üçün</p>
            <a href={PHONE_HREF} className="mt-1 block text-3xl font-semibold">
              {PHONE}
            </a>
            <p className="mt-4 text-sm text-teal-50">🕘 {HOURS}</p>
            <p className="mt-1 text-sm text-teal-50">📍 {ADDRESS}</p>
            <a href={MAIN_SITE} target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm font-medium text-amber-200 underline-offset-4 hover:underline">
              Ana sayt: sasboost.vercel.app ↗
            </a>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">Ev istifadəsi üçün qısa qaydalar</h3>
          <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            {[
              'Yalnız qulaqlıqla dinləyin; cihazın səsini aşağı səviyyədə saxlayın.',
              'Uşaq seans boyu böyük nəzarətindədir; zorla qulaqlıq taxdırmayın.',
              'Qulaqda ağrı, rahatsızlıq və ya həddindən artıq reaksiya olsa dərhal dayandırın.',
              'Mikrofon rejimində əks-səs (fidbek) olmaması üçün dinamikdən istifadə etməyin.',
              'Seansları gündəliyə qeyd edin və mütəxəssislə paylaşın.',
              'Bu tətbiq mərkəzdəki peşəkar proqramı və həkim müayinəsini əvəz etmir.',
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14">
          <SectionTitle eyebrow="Suallar" title="Tez-tez verilən suallar" />
          <div className="space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-stone-200 bg-white p-5 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900">
                  {f.q}
                  <span className="text-xl text-teal-700 transition group-open:rotate-45">＋</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
