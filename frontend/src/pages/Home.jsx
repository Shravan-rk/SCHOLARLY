import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, FileText, GraduationCap,
  Landmark, Search, ShieldCheck, Sparkles, UserRound,
} from 'lucide-react';
import { api } from '../services/api';
import { useI18n } from '../context/LanguageContext';
import { Badge, Button, Card, SectionHeading, cn } from '../components/ui';
import ScholarshipCard from '../components/ScholarshipCard';
import SchemeCard from '../components/SchemeCard';

const HOW_STEPS = [
  {
    icon: ClipboardCheck,
    title: 'Tell us about yourself',
    text: 'Enter your education, category, income, occupation and location in the eligibility checker.',
  },
  {
    icon: Sparkles,
    title: 'Get a clear shortlist',
    text: 'See scholarships and schemes matched to your details, with reasons for every result.',
  },
  {
    icon: FileText,
    title: 'Prepare your documents',
    text: 'Use the document checklist on every detail page before you visit an official portal.',
  },
  {
    icon: Landmark,
    title: 'Apply on official portals',
    text: 'Open the verified government link and complete the application there. We never collect applications.',
  },
];

const FEATURES = [
  { icon: GraduationCap, title: 'Scholarship discovery', text: 'Post-matric, pre-matric, SSP, minority, SC/ST, OBC and merit-based opportunities.' },
  { icon: Landmark, title: 'Karnataka scheme coverage', text: 'Farmer, women, student, youth and senior-citizen schemes in one catalogue.' },
  { icon: ShieldCheck, title: 'Office verification', text: 'Official links and a clear note that final decisions rest with the department.' },
  { icon: UserRound, title: 'Bilingual guidance', text: 'Switch between English and Kannada for important navigation and guidance.' },
  { icon: BookOpen, title: 'Document checklists', text: 'Know what to keep ready before starting an application.' },
  { icon: CheckCircle2, title: 'Private tracking', text: 'Save favourites and track application status on your own device.' },
];

const SCHEME_CATEGORIES = [
  { label: 'Farmer Welfare', icon: Landmark, tint: 'from-emerald-500 to-teal-500' },
  { label: 'Women Empowerment', icon: UserRound, tint: 'from-pink-500 to-rose-500' },
  { label: 'Education and Scholarships', icon: GraduationCap, tint: 'from-brand-500 to-indigo-500' },
  { label: 'Employment and Skill Development', icon: Sparkles, tint: 'from-sky-500 to-cyan-500' },
  { label: 'Social Welfare', icon: ShieldCheck, tint: 'from-amber-500 to-orange-500' },
];

const SCHOLARSHIP_CATEGORIES = [
  { label: 'Post-Matric', value: 'Post-Matric', icon: GraduationCap, tint: 'from-brand-500 to-indigo-500' },
  { label: 'Pre-Matric', value: 'Pre-Matric', icon: BookOpen, tint: 'from-sky-500 to-cyan-500' },
  { label: 'Merit / NSP', value: 'Merit-based', icon: Sparkles, tint: 'from-amber-500 to-orange-500' },
  { label: 'Minority', value: 'Minority Welfare', icon: ShieldCheck, tint: 'from-emerald-500 to-teal-500' },
  { label: 'SC / ST / OBC', value: 'SC/ST/OBC', icon: UserRound, tint: 'from-violet-500 to-fuchsia-500' },
];

const FAQ = [
  {
    q: 'Is this an official government website?',
    a: 'No. This is a demonstration platform. Use the official links on every detail page to verify details and apply.',
  },
  {
    q: 'Does an “Eligible” result guarantee approval?',
    a: 'No. It only means the listed conditions match the details you entered. The concerned government department makes the final decision.',
  },
  {
    q: 'Why do some results say verification required?',
    a: 'Some conditions depend on documents or details we cannot verify. Review those conditions on the official portal before applying.',
  },
  {
    q: 'Can I use this in Kannada?',
    a: 'Yes. Use the EN / ಕನ switcher in the header to change major navigation, headings, buttons and guidance.',
  },
  {
    q: 'Where are my saved items and tracker entries stored?',
    a: 'Saved items require an account. User-entered tracker and comparison entries stay on your device unless you remove them.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [schemes, setSchemes] = useState([]);

  useEffect(() => {
    let active = true;
    api.get('/stats/public').then((data) => active && setStats(data)).catch(() => {});
    api
      .get('/scholarships?featured=true&limit=4')
      .then((data) => active && setScholarships(data.scholarships?.slice(0, 4) || []))
      .catch(() => {});
    api
      .get('/schemes?featured=true&limit=4')
      .then((data) => active && setSchemes(data.schemes?.slice(0, 4) || []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const searchScholarships = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/scholarships?q=${encodeURIComponent(query.trim())}` : '/scholarships');
  };

  const searchSchemes = () => {
    navigate(query.trim() ? `/schemes?q=${encodeURIComponent(query.trim())}` : '/schemes');
  };

  const statCards = [
    { label: t('home.stats.schemes'), value: stats?.schemes ?? 19, icon: Landmark, tint: 'from-sky-500 to-brand-500' },
    { label: t('home.stats.scholarships'), value: stats?.scholarships ?? 14, icon: GraduationCap, tint: 'from-brand-500 to-violet-500' },
    { label: t('home.stats.categories'), value: stats?.categories ?? 9, icon: ShieldCheck, tint: 'from-emerald-500 to-teal-500' },
    { label: t('home.stats.resources'), value: stats?.infoResources ?? 22, icon: BookOpen, tint: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div className="overflow-hidden">
      <section className="relative">
        <div className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-brand-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-20 h-[380px] w-[380px] rounded-full bg-sky-300/30 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />

        <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:py-24">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <Badge className="bg-white/70 text-brand-700 border-brand-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-brand-500" /> {t('hero.badge')}
            </Badge>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              <span className="block">{t('hero.headline1')}</span>
              <span className="block bg-brand-gradient bg-clip-text text-transparent">{t('hero.headline2')}</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">{t('hero.subtitle')}</p>

            <form onSubmit={searchScholarships} className="mt-7 max-w-xl">
              <div className="glass-panel flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2 px-3">
                  <Search className="h-5 w-5 shrink-0 text-brand-500" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('hero.searchPlaceholder')}
                    aria-label={t('common.search')}
                    className="w-full bg-transparent py-3 text-sm text-ink-800 outline-none placeholder:text-ink-400"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="md" className="flex-1 sm:flex-none">
                    {t('hero.searchScholarships')}
                  </Button>
                  <Button type="button" variant="secondary" size="md" className="flex-1 sm:flex-none" onClick={searchSchemes}>
                    {t('hero.searchSchemes')}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/eligibility" className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-3 text-sm font-bold text-white shadow-glow transition hover:brightness-105">
                {t('cta.check')} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/scholarships" className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-5 py-3 text-sm font-bold text-brand-700 backdrop-blur transition hover:border-brand-400 hover:bg-brand-50">
                {t('cta.explore')}
              </Link>
              <Link to="/schemes" className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-5 py-3 text-sm font-bold text-sky-700 backdrop-blur transition hover:border-sky-400 hover:bg-sky-50">
                {t('cta.exploreSchemes')}
              </Link>
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Preliminary guidance only. Final eligibility is decided by the concerned government department.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="glass-card relative rounded-[2rem] p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Karnataka focus</p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-ink-900">Opportunity snapshot</h2>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white">
                  <Landmark className="h-6 w-6" />
                </span>
              </div>

              <div className="mt-6 space-y-3">
                {SCHEME_CATEGORIES.slice(0, 4).map(({ label, icon: Icon, tint }) => (
                  <Link
                    key={label}
                    to={`/schemes?category=${encodeURIComponent(label)}`}
                    className="flex items-center gap-3 rounded-2xl border border-brand-50 bg-white/70 p-3 transition hover:border-brand-200 hover:shadow-soft"
                  >
                    <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white', tint)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-sm font-semibold text-ink-700">{label}</span>
                    <ArrowRight className="h-4 w-4 text-ink-400" />
                  </Link>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <p className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Always verify before applying
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/80">
                  Every detail page links to an official government portal for current rules, deadlines and application steps.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s, idx) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
            >
              <Card className="flex items-center gap-4 p-5">
                <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft', s.tint)}>
                  <s.icon className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-display text-2xl font-extrabold text-ink-900">
                    <AnimatedNumber value={s.value} />
                    {stats ? '+' : ''}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-ink-500">{s.label}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-ink-400">{t('home.stats.demo')}</p>
      </section>

      <section className="container-page py-12">
        <SectionHeading eyebrow="Browse" title={t('home.schemes.title')} subtitle={t('home.schemes.subtitle')} action={<Link to="/schemes" className="text-sm font-bold text-brand-700 hover:underline">{t('cta.viewAll')} →</Link>} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SCHEME_CATEGORIES.map(({ label, icon: Icon, tint }) => (
            <Link key={label} to={`/schemes?category=${encodeURIComponent(label)}`} className="group rounded-2xl border border-brand-100 bg-white/80 p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
              <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-soft', tint)}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-ink-800 group-hover:text-brand-700">{label}</p>
              <p className="mt-1 text-[11px] text-ink-500">Explore schemes</p>
            </Link>
          ))}
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {schemes.map((scheme) => <SchemeCard key={scheme.id} scheme={scheme} />)}
          {schemes.length === 0 && <p className="text-sm text-ink-500">{t('common.loading')}</p>}
        </div>
      </section>

      <section className="container-page py-12">
        <SectionHeading eyebrow="Scholarships" title={t('home.featured.title')} subtitle={t('home.featured.subtitle')} action={<Link to="/scholarships" className="text-sm font-bold text-brand-700 hover:underline">{t('cta.viewAll')} →</Link>} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SCHOLARSHIP_CATEGORIES.map(({ label, value, icon: Icon, tint }) => (
            <Link key={label} to={`/scholarships?category=${encodeURIComponent(value)}`} className="group rounded-2xl border border-brand-100 bg-white/80 p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
              <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-soft', tint)}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-ink-800 group-hover:text-brand-700">{label}</p>
              <p className="mt-1 text-[11px] text-ink-500">Browse scholarships</p>
            </Link>
          ))}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {scholarships.map((scholarship) => <ScholarshipCard key={scholarship.id} scholarship={scholarship} />)}
          {scholarships.length === 0 && <p className="text-sm text-ink-500">{t('common.loading')}</p>}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="glass-card rounded-[2rem] p-6 sm:p-10">
          <SectionHeading eyebrow="Simple process" title={t('home.how.title')} subtitle={t('home.how.subtitle')} centered />
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {HOW_STEPS.map((step, idx) => (
              <div key={step.title} className="relative rounded-2xl border border-brand-50 bg-white/70 p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft">
                  <step.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-brand-500">Step {idx + 1}</p>
                <h3 className="mt-1 font-display text-base font-bold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <SectionHeading eyebrow="Why us" title={t('home.why.title')} subtitle={t('home.why.subtitle')} centered />
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} hover className="p-5">
              <feature.icon className="h-5 w-5 text-brand-600" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{feature.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="FAQ" title={t('home.faq.title')} />
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Answers are guidance, not legal advice. Always confirm current rules on the official portal.
            </p>
          </div>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-brand-100 bg-white/70 p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-ink-800">
                  {item.q}
                  <span className="text-brand-500 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-20 pt-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink-900 via-brand-900 to-brand-700 px-6 py-10 text-white sm:px-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-200">{t('home.support.title')}</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                Get clarity before you apply.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">{t('home.support.subtitle')}</p>
            </div>
            <Link to="/help" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-brand-50">
              {t('home.support.button')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    let frame;
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span>{display}</span>;
}
