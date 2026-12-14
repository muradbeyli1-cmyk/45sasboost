import type { AudioSettings } from './audio';

export const PHONE = '012 499 66 55';
export const PHONE_HREF = 'tel:+994124996655';
export const ADDRESS = 'Bakı, Nərimanov ray., Əhməd Rəcəbli küç. 18, 2-ci mərtəbə';
export const HOURS = 'B.e. – Ş. 09:00 – 19:00';
export const MAIN_SITE = 'https://sasboost.vercel.app/';

export type Scheme = 15 | 30 | 45;
export type StageId = 1 | 2 | 3;

export interface Profile {
  name: string;
  age: string;
  scheme: Scheme;
  start: string;
  ear: 'left' | 'right' | 'none';
  answers: (number | null)[];
  created: boolean;
  safetyOk: boolean;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const defaultProfile: Profile = {
  name: '',
  age: '',
  scheme: 30,
  start: todayISO(),
  ear: 'none',
  answers: Array(15).fill(null),
  created: false,
  safetyOk: false,
};

export interface Stage {
  id: StageId;
  title: string;
  name: string;
  range: [number, number];
  sessionsLabel: string;
  subtitle: string;
  desc: string;
  bullets: string[];
  audio: string;
  regime: string;
  vocal?: string;
  emoji: string;
  c: { soft: string; text: string; solid: string; ring: string; bar: string; border: string };
}

export const STAGES: Stage[] = [
  {
    id: 1,
    title: 'Hazırlıq (sensorimotor) mərhələsi',
    name: 'Hazırlıq',
    range: [1, 15],
    sessionsLabel: '30 seans · 15 saat',
    subtitle: 'Bədənin və qulağın səsə yenidən alışması',
    desc: 'Dinləmə diqqətinin yaradılması, vestibulyar və proprioseptiv sistemin səslə stimullaşdırılması, mərkəzi sinir sisteminin səsə adaptasiyası.',
    bullets: [
      'Qulağın fiziki hazırlığı və gərginliyin azaldılması',
      'Bədən sxeminin və tarazlığın dəstəyi',
      'Göz təması və diqqətin toxunuşa gətirilməsi',
    ],
    audio: 'Filtr olunmuş Motsart əsərləri (2000–8000 Hz), sümük keçiriciliyi, aşağı tezlik vurğusu',
    regime: 'Gündə 2 seans × 30 dəq, səs səviyyəsi −10 dB',
    emoji: '🌱',
    c: {
      soft: 'bg-teal-50',
      text: 'text-teal-800',
      solid: 'bg-teal-700',
      ring: 'ring-teal-200',
      bar: 'bg-teal-500',
      border: 'border-teal-200',
    },
  },
  {
    id: 2,
    title: 'Aktivləşdirmə (emosional) mərhələsi',
    name: 'Aktivləşdirmə',
    range: [16, 30],
    sessionsLabel: '30 seans · 15 saat',
    subtitle: 'Dinləmə yolu ilə kommunikasiyanın oyadılması',
    desc: 'Yüksək tezliklərin emosional stimullaşdırıcı təsiri, nitq və dil mərkəzlərinin aktivləşməsi, valideyn səsinin dinləmə yolu ilə təqdim edilməsi.',
    bullets: [
      'Dil anlayışının və lüğətin genişlənməsi',
      'Özünütənzimləmə və emosional stabillik',
      'Şifahi tapşırıqları anlama və icra',
    ],
    audio: 'Filtr olunmuş valideyn səsi, Qriqorian xorları, yüksək tezlikli simli əsərlər',
    regime: 'Gündə 2 seans × 30 dəq + gündəlik 10 dəq vokal məşq',
    vocal: '10 dəq vokal məşq',
    emoji: '💛',
    c: {
      soft: 'bg-amber-50',
      text: 'text-amber-800',
      solid: 'bg-amber-600',
      ring: 'ring-amber-200',
      bar: 'bg-amber-500',
      border: 'border-amber-200',
    },
  },
  {
    id: 3,
    title: 'Sabitləşdirmə (vokal) mərhələsi',
    name: 'Sabitləşdirmə',
    range: [31, 45],
    sessionsLabel: '30 seans · 15 saat',
    subtitle: 'Qazanımların gündəlik həyata köçürülməsi',
    desc: 'Mikrofon qarşısında öz səsinin dinlənməsi, tələffüz və intonasiyanın dəqiqləşməsi, qazanımların məktəb və ailə mühitinə transferi.',
    bullets: [
      'Səs əmrinin (artikulyasiya) dəqiqləşməsi',
      'Yaşıtları ilə oyun və sosial ünsiyyət',
      'Akademik diqqət və oxu hazırlığı',
    ],
    audio: 'Mikrofon (aktiv vokal iş), dinamik filtr, ritm və oxu məşqləri',
    regime: 'Gündə 2 seans × 30 dəq, son 5 gündə 1 seans',
    emoji: '🎤',
    c: {
      soft: 'bg-indigo-50',
      text: 'text-indigo-800',
      solid: 'bg-indigo-700',
      ring: 'ring-indigo-200',
      bar: 'bg-indigo-500',
      border: 'border-indigo-200',
    },
  },
];

export const stageOfDay = (d: number) => STAGES.find((s) => d >= s.range[0] && d <= s.range[1]) ?? STAGES[0];
export const sessionsPerDay = (d: number) => (d >= 41 ? 1 : 2);
export const stagesFor = (s: Scheme) => STAGES.filter((st) => st.range[0] <= s);

export interface SchemeInfo {
  id: Scheme;
  name: string;
  tag: string;
  forWhom: string;
  stages: string;
  popular?: boolean;
}

export const SCHEMES: SchemeInfo[] = [
  {
    id: 15,
    name: 'Boost-15',
    tag: 'Qısa',
    forWhom: 'Yüngül diqqət və emal çətinlikləri, monitorinq üçün qısa sxem',
    stages: '1-ci mərhələ',
  },
  {
    id: 30,
    name: 'Boost-30',
    tag: 'Standart',
    forWhom: 'Orta dərəcəli dil, diqqət və hissi emal fərqlilikləri',
    stages: '1–2-ci mərhələlər',
    popular: true,
  },
  {
    id: 45,
    name: 'Boost-45',
    tag: 'İntensiv',
    forWhom: 'Autizm spektri, Down sindromu, serebral iflic və ağır nitq ləngiliyi',
    stages: '1–3-cü mərhələlər',
  },
];

export const TECH = [
  {
    icon: '🔀',
    title: 'Xüsusi dinamik filtr',
    text: 'Səsi gözlənilmədən aşağıdan yuxarı tezliyə keçirərək beynin səsə diqqət yetirməsini məcbur edir — bu, dinləmə əzələsini “idman” rejiminə salır.',
  },
  {
    icon: '🦴',
    title: 'Sümük + hava keçiriciliyi',
    text: 'Eyni anda hava yolu (qulaq pərdəsi) və sümük yolu (kəllə) ilə ötürülən səs bədəndə tam bir emal şəbəkəsi yaradır.',
  },
  {
    icon: '👨‍👩‍👧',
    title: 'Valideyn səsinin filtrasiyası',
    text: 'Ana və ya atanın səsi yüksək tezliyə süzülərək təqdim edilir — uşaq üçün ən güclü emosional stimul.',
  },
  {
    icon: '🎧',
    title: 'Balanslı qulaqlıq',
    text: 'Sol və sağ qulağa fərqli intensivlik verərək dominant qulağın və iki yarıkürə arasında əlaqənin tənzimlənməsi.',
  },
  {
    icon: '🎤',
    title: 'Mikrofon (vokal iş)',
    text: 'Sonuncu mərhələdə uşaq öz səsini dinləyir — bu, artikulyasiya və özünü eşitmə hissini formalaşdırır.',
  },
  {
    icon: '📒',
    title: 'Rəqəmsal gündəlik',
    text: 'Hər seans portalda qeyd olunur, valideyn müşahidələri mütəxəssisə real vaxtda çatır.',
  },
];

export const BENEFITS = [
  { icon: '🧠', title: 'Beyin funksionallığını artırır', text: 'İki yarıkürənin daha sürətli və balanslı işləməsinə, nerv yollarının miyelinləşməsinə dəstək verir.' },
  { icon: '🎧', title: 'Hissi emalı dəstəkləyir', text: 'Eşitmə yolu ilə gələn məlumatın süzülməsi, sıralanması və şərh edilməsi proseslərini tənzimləyir.' },
  { icon: '🎯', title: 'Diqqət müddətini uzadır', text: 'Sinaptik plastisitəyə əsaslanan təkrarlı stimullaşdırma diqqətin seçiciliyini və sabitliyini artırır.' },
  { icon: '🗣️', title: 'Dil və danışıq üçün zəmin yaradır', text: 'Valideyn səsinin və yüksək tezliklərin stimullaşdırması fonemlərin qavranmasını asanlaşdırır.' },
  { icon: '🤸', title: 'Motorikanı və tarazlığı sürətləndirir', text: 'Vestibulyar sistemlə birləşmiş iş kobud və incə motor bacarıqlarını, bədən koordinasiyasını gücləndirir.' },
  { icon: '💛', title: 'Özgüvən və motivasiyanı artırır', text: 'Uşaq “bacarıram” hissini yaşayır — bu, öyrənməyə və sosial münasibətlərə marağı artırır.' },
  { icon: '👥', title: 'Sosial ünsiyyəti inkişaf etdirir', text: 'Göz təması, növbəlik prinsipi, duyğu oxuma və dialoq bacarıqları güclənir.' },
];

export const WHO = [
  { title: 'Dil və danışıq pozğunluqları', text: 'Gec danışma, lüğətin kasadlığı, tələffüz çətinlikləri, ifadəli nitqin zəif inkişafı.' },
  { title: 'Autizm spektri pozğunluğu', text: 'Tipik və atipik autizm, Asperger sindromu, yayğın inkişaf pozğunluğu — sensor-inteqrasiya dəstəyi ilə.' },
  { title: 'Down sindromu', text: 'Əzələ hipotoniyası ilə bağlı dinləmə, danışıq və motor planlaşdırma dəstəyi.' },
  { title: 'Serebral iflic (CP)', text: 'Vestibulyar və eşitmə-motor əlaqələrinin stimullaşdırılması, tarazlıq və incə motorika.' },
  { title: 'Diqqət çatışmazlığı / hiperaktivlik', text: 'Diqqətin bölünməsi, impulsivlik, tapşırığı yarımçıq buraxma.' },
  { title: 'Hissi emal fərqlilikləri', text: 'Səsə, toxunuşa və vizual stimullara qarşı həddindən artıq həssaslıq və ya axtarış.' },
];

export const SCIENCE = [
  { title: 'Nöroplastisitə', text: 'Beyin təkrarlanan stimulla təkrar formalaşır. Strukturlaşdırılmış dinləmə bu formalaşmanı hədəfli istiqamətə yönəldir.' },
  { title: 'Vestibulyar əlaqə', text: 'Qulaq daxilindəki tarazlıq orqanı motorika, bədən sxemi və diqqətlə birbaşa bağlıdır.' },
  { title: 'Səs filtri', text: 'Dinamik filtr səsi gözlənilməz keçidlərlə dəyişir — beyin passiv dinləmədən çıxıb aktiv emala keçir.' },
  { title: 'Valideyn səsi', text: 'Yüksək tezliyə süzülmüş ana səsi uşaq üçün ən güclü emosional və dil stimuludur.' },
];

export const PROCESS = [
  { title: 'Birinci söhbət (30 dəq)', text: 'Valideynlərlə telefon və ya üzbəüz görüş: anamnez, tibbi sənədlər, gözləntilərin müzakirəsi.' },
  { title: 'Dinləmə profili (60 dəq)', text: 'Eşitmə testi deyil — dinləmə profilinin çıxarılması: seçicilik, sol/sağ qulaq üstünlüyü, diqqət, dil sahələri.' },
  { title: 'Fərdi proqram', text: 'Nəticələrə əsasən valideynə xüsusi materiallar və filtr parametrləri ilə proqram tərtib olunur.' },
  { title: 'Dinləmə dövrləri', text: 'Mərkəzdə ixtisaslı nəzarətçi ilə 15 gün davamlı dinləmə, sonra inteqrasiya fasiləsi.' },
  { title: 'Ailə təlimi', text: 'Ev şəraitində davam üçün oyun, nitq və motor tapşırıqları öyrədilir, portalda qeyd edilir.' },
  { title: 'Yekun hesabat', text: 'Hər mərhələnin sonunda ölçmə, müqayisəli qrafik və növbəti addım üzrə tövsiyələr.' },
];

export const SAFETY = [
  'Səs həmişə eşitmə həddinin aşağısında, tibbi normalara uyğun tətbiq olunur.',
  'Orta qulaq iltihabı və ya eşitmə itkisi şübhəsində əvvəlcə həkim (ENT) rəyi alınır.',
  'Proqram epilepsiya, kəskin psixi vəziyyət və ya qulaqda kəskin ağrı olan hallarda təxirə salınır.',
  'Bütün seanslarda iştirakçı yalnız kənardan müşahidə edir — heç bir invaziv müdaxilə yoxdur.',
  'Valideyn istənilən vaxt proqramı dayandıra bilər; imtina heç bir öhdəlik yaratmır.',
];

export const FAQ = [
  { q: 'Proqram eşitmə testi və ya müalicədir?', a: 'Xeyr. SAS-Boost tibbi müalicə və diaqnoz deyil — tibbi müdaxiləni əvəz etmir. Bu, dinləmə yolu ilə beyin stimullaşdırması və təhsil-tərbiyə dəstəyi proqramıdır. Uşağın həkimi və məsləhətçisi ilə paralel aparılması tövsiyə olunur.' },
  { q: 'Neçə yaşdan başlamaq olar?', a: '3 yaşdan yuxarı uşaqlar və böyüklər üçün tətbiq olunur. 3–6 yaş ən plastik dövr olduğu üçün nəticələr daha tez görünə bilər, lakin yaş heç vaxt əngəl deyil.' },
  { q: 'Bir proqram neçə gün çəkir?', a: 'Standart sxem 30 dinləmə günüdür: 15 gün davamlı dinləmə, 3–4 həftə inteqrasiya fasiləsi, təkrar 15 gün. Ağır vəziyyətlərdə 45 günlük intensiv sxem tətbiq olunur.' },
  { q: 'Ev səs cihazı, planşet və ya adi qulaqlıqlarla eyni şeydir?', a: 'Yox. Proqramın təsiri səsin keyfiyyətindən — dinamik filtrdən, sümük keçiriciliyindən və fərdi parametrlərdən asılıdır. Adi qulaqlıqla musiqi dinləmək eyni effekt vermir.' },
  { q: 'Nəticəni nə vaxt görmək olar?', a: 'İlk dəyişikliklər əksər hallarda 3–4-cü həftədə: yuxunun tənzimi, göz təması, səs-küyə dözüm. Dil və sosial dəyişikliklər adətən 2–3-cü aylarda görünür.' },
  { q: 'Uşaq qulaqlığı taxmaq istəmirsə nə edirik?', a: 'Normaldır. İlk günlərdə səs səviyyəsi aşağı salınır, oyun və hərəkət fəaliyyəti ilə birləşdirilir. Proqram boyu valideyn və nəzarətçi birlikdə xüsusi adaptasiya sxemi tətbiq edir.' },
  { q: 'Uşağın eşitmə qabiliyyəti zədələnə bilərmi?', a: 'Səs həmişə eşitmə həddinin aşağısında, tibbi normalara uyğun tətbiq olunur. Orta qulaq iltihabı və ya kəskin eşitmə itkisi şübhəsində əvvəlcə həkim (ENT) rəyi alınır.' },
  { q: 'Bir proqram kifayətdirmi?', a: 'Bəzi uşaqlarda bir dövr, bir çoxunda 2–3 dövr lazım olur. Mütəxəssis qazancları ölçərək tövsiyəni dövrün sonunda verir.' },
];

// ---------- Qiymətləndirmə anketi ----------
export const AREAS = [
  { name: 'Diqqət və icra funksiyaları', hint: 'Tapşırığa davam etmə, diqqəti yönəltmə və saxlama bacarığı', icon: '🎯' },
  { name: 'Dinləmə və dil', hint: 'Eşidiləni anlama, yadda saxlama və ifadəli nitq', icon: '🗣️' },
  { name: 'Motorika və tarazlıq', hint: 'Kobud və incə motor bacarıqları, bədən koordinasiyası', icon: '🤸' },
  { name: 'Emosiya və sosial ünsiyyət', hint: 'Duyğu tənzimi, göz təması, yaşıtlarla münasibət', icon: '💛' },
  { name: 'Hissi emal', hint: 'Səsə, toxunuşa və vizual stimula reaksiya', icon: '🎧' },
];

export const QUESTIONS: { area: number; q: string }[] = [
  { area: 0, q: 'Tapşırığı yarımçıq qoymadan sona çatdırmaqda çətinlik çəkir.' },
  { area: 0, q: 'Diqqəti asanlıqla yayınır (səs, hərəkət, kənar fikirlər).' },
  { area: 0, q: 'İki–üç addımlı göstərişi ardıcıllıqla yerinə yetirməkdə çətinlik çəkir.' },
  { area: 1, q: 'Ona deyilən söz və sualları başa düşməkdə çətinlik çəkir.' },
  { area: 1, q: 'Lüğəti yaşına görə azdır, fikrini cümlə ilə ifadə etməkdə çətinlik çəkir.' },
  { area: 1, q: 'Sözləri düzgün tələffüz etmir, nitqi ətrafdakılar üçün anlaşılmazdır.' },
  { area: 2, q: 'Tez-tez büdrəyir, yıxılır, tarazlığını çətin saxlayır.' },
  { area: 2, q: 'İncə motorika (qələm tutma, düymə bağlama, qaşıqla yemək) çətin gedir.' },
  { area: 2, q: 'Bədən hərəkətləri koordinasiyasız, yöndəmsizdir.' },
  { area: 3, q: 'Göz təması qurmaqda çətinlik çəkir.' },
  { area: 3, q: 'Yaşıtları ilə oyuna qoşulmaqda və növbə gözləməkdə çətinlik çəkir.' },
  { area: 3, q: 'Duyğularını tənzimləməkdə çətinlik çəkir (tez əsəbiləşir, çətin sakitləşir).' },
  { area: 4, q: 'Gözlənilməz və ya yüksək səslərdən qorxur, qulaqlarını tutur.' },
  { area: 4, q: 'Toxunuşa, geyim etiketinə, yeməyin teksturasına həddindən artıq həssasdır (və ya əksinə, onları axtarır).' },
  { area: 4, q: 'Parlaq işıqda, vizual qarışıq mühitdə narahat olur (və ya fırlanma, tullanma axtarır).' },
];

export const ANSWER_LABELS = ['Heç vaxt', 'Nadir hallarda', 'Bəzən', 'Tez-tez', 'Demək olar həmişə'];

export const areaScores = (answers: (number | null)[]) =>
  AREAS.map((_, ai) => QUESTIONS.reduce((s, q, i) => (q.area === ai ? s + (answers[i] ?? 0) : s), 0));

export const totalScore = (answers: (number | null)[]) => answers.reduce<number>((s, a) => s + (a ?? 0), 0);
export const isComplete = (answers: (number | null)[]) => answers.length === 15 && answers.every((a) => a !== null);
export const recommend = (score: number): Scheme => (score <= 20 ? 15 : score <= 40 ? 30 : 45);
export const levelOf = (s: number) => (s <= 4 ? 'Aşağı' : s <= 8 ? 'Orta' : 'Yüksək');

// ---------- Fərdi audio parametrləri ----------
export function personalise(stage: StageId, profile: Profile, day: number): AudioSettings {
  const base: Record<StageId, AudioSettings> = {
    1: { volumeDb: -10, balance: 0, dynamic: 0.5, bone: 0.6, band: true, sources: ['mozart'], bpm: 80 },
    2: { volumeDb: -10, balance: 0, dynamic: 0.6, bone: 0.2, band: false, sources: ['parent', 'chant', 'strings'], bpm: 80 },
    3: { volumeDb: -10, balance: 0, dynamic: 0.7, bone: 0.1, band: false, sources: ['mic', 'rhythm'], bpm: 84 },
  };
  const s: AudioSettings = { ...base[stage], sources: [...base[stage].sources] };
  if (isComplete(profile.answers) && areaScores(profile.answers)[4] >= 8) {
    s.volumeDb -= 3;
    s.dynamic = Math.max(0.2, s.dynamic - 0.15);
  }
  if (day <= 3) {
    s.volumeDb -= 4;
    s.dynamic = s.dynamic * 0.5;
  }
  if (profile.ear === 'right') s.balance = -0.2;
  if (profile.ear === 'left') s.balance = 0.2;
  s.volumeDb = Math.max(-40, s.volumeDb);
  return s;
}

export const ACTIVITIES: Record<StageId, string[]> = {
  1: [
    'Sakit oyun: plastilin, rəsm, konstruktor.',
    'Tarazlıq: yastıq üzərində dayanma və ya bir ayaq üstündə durma.',
    'Yumşaq toxunuş: əl və kürək masajı, göz təması.',
    'Ritmik yeriş və yavaş yelləncək hərəkətləri.',
  ],
  2: [
    'A – O – U: uzun və yumşaq səslər çıxar.',
    'Ma-ma, ba-ba, pa-pa hecalarını təkrarla.',
    'Sözləri təkrarla: su, çörək, ana, ata.',
    'Heyvan səsləri: mə-mə, miyav, hav-hav.',
    'Rəngləri adlandır: qırmızı, mavi, yaşıl, sarı.',
  ],
  3: [
    'Ritmə uyğun hecalar: ta – ta – ta – ta.',
    'Qısa cümlə oxu: “Ana su verdi.”',
    'Öz adını yüksək və yavaş de.',
    'Tələffüz cütləri: s–ş, c–ç, r–l.',
    'Sevdiyin nağılın iki cümləsini mikrofona danış.',
    'İntonasiya: “Bu nədir?” — sual, təəccüb, sevinc ilə.',
  ],
};
