import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, BadgeCheck, BookOpen, Building2, CheckCircle2, ChevronDown, Compass,
  FileCheck2, GraduationCap, HeartHandshake, Landmark, Languages, Lock, Quote, Search,
  ShieldCheck, Smartphone, Sparkles, Star, TrendingUp, Users, Wallet,
} from 'lucide-react';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import AnimatedNumber from '../components/AnimatedNumber';
import ScholarshipCard from '../components/ScholarshipCard';
import SchemeCard from '../components/SchemeCard';
import { Badge, Card, ProgressRing, SectionHeading, buttonClasses, cn } from '../components/ui';
import { SCHEME_CATEGORIES } from '../lib/constants';

const HOW_STEPS = [
  { icon: Users, title: 'Create your profile', text: 'Sign up and tell us about your education, category and family income.' },
  { icon: FileCheck2, title: 'Run the eligibility check', text: 'Answer a guided four-step form in under two minutes.' },
  { icon: Sparkles, title: 'Get smart matches', text: 'See eligible, potentially eligible and not-eligible schemes with clear reasons.' },
  { icon: Landmark, title: 'Apply on official portals', text: 'Follow verified source links and document checklists to apply safely.' },
];

const FEATURES = [
  { icon: Sparkles, title: 'Smart matching engine', text: 'Every result is computed from configured eligibility rules — no static results.' },
  { icon: ShieldCheck, title: 'Official source links', text: 'Each scheme points to its official government portal for verification.' },
  { icon: Languages, title: 'English & Kannada', text: 'Switch language instantly from the navigation bar.' },
  { icon: BookOpen, title: 'Document checklists', text: 'Know exactly which documents you need before you start an application.' },
  { icon: TrendingUp, title: 'Save & track', text: 'Bookmark schemes, set reminders and monitor deadlines from your dashboard.' },
  { icon: Lock, title: 'Privacy-first', text: 'Your details stay in your account and are used only to compute matches.' },
];

const TESTIMONIALS = [
  { quote: 'I found two Karnataka schemes I did not know I qualified for. The checklist made applying much less confusing.', name: 'Sample Student', role: 'B.E. CSE · Demo testimonial' },
  { quote: 'The eligibility breakdown explains exactly why a scheme does or does not match. That transparency is refreshing.', name: 'Sample Parent', role: 'Farmer household · Demo testimonial' },
  { quote: 'Switching to Kannada made the whole process easier for my family to follow along.', name: 'Sample User', role: 'PUC student · Demo testimonial' },
];

const FAQS = [
  {
    q: 'Is SCHOLARLY an official government website?',
    a: 'No. SCHOLARLY is a demonstration project built for a VTU 2025 scheme problem statement. It is not affiliated with any government department. Always use official portals for actual applications.',
  },
  {
    q: 'How does the eligibility checker work?',
    a: 'You enter your personal, educational and financial details. SCHOLARLY compares them against the eligibility conditions configured for each scholarship and scheme, then classifies results as Eligible, Potentially Eligible or Not Eligible with reasons.',
  },
  {
    q: 'Are the scholarship amounts and deadlines verified?',
    a: 'The sample data in this demo is clearly labelled as unverified demonstration content. Amounts, deadlines and criteria change frequently — confirm all details on the official government portal before applying.',
  },
  {
    q: 'Do I need an account to check my eligibility?',
    a: 'You can run a check without an account. Creating a free account lets you save your profile, bookmark schemes, track reminders and view past results on your dashboard.',
  },
  {
    q: 'Does SCHOLARLY guarantee that I will receive a scholarship?',
    a: 'No. Matches are preliminary and automated. Final eligibility and approval are always decided by the concerned government department after official verification.',
  },
  {
    q: 'Is my personal information safe?',
    a: 'Your profile is used only to compute eligibility matches. This demo stores data locally in its own database and does not share it with third parties.',
  },
];

function HeroVisual() {
  const rows = [
    { name: 'AICTE Pragati Scholarship', status: 'Eligible', tone: 'success' },
    { name: 'Karnataka e-PASS', status: 'Potentially Eligible', tone: 'warning' },
    { name: 'Central Sector Scheme', status: 'Eligible', tone: 'success' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-brand-gradient opacity-20 blur-2xl" />
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="glass relative rounded-[2rem] p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">Eligibility snapshot</span>
          </div>
          <Badge variant="neutral">Illustrative</Badge>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <ProgressRing value={92} size={94} />
          <div>
            <p className="font-display text-base font-bold text-ink-900">Strong match</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              A sample profile aligning with several opportunities across central and Karnataka schemes.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {rows.map((row) => (
            <div key={row.name} className="flex items-center justify-between gap-2 rounded-2xl border border-white/70 bg-white/70 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <GraduationCap className="h-4 w-4" />
                </span>
                <span className="truncate text-xs font-semibold text-ink-800">{row.name}</span>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                  row.tone === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                )}
              >
                {row.status}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-2xl bg-ink-900 p-4 text-white">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-300">Next step</p>
          <p className="mt-0.5 text-sm font-semibold">Verify documents and apply on the official portal</p>
        </div>
      </motion.div>

      <div className="absolute -left-5 top-24 hidden animate-float rounded-2xl border border-white/70 bg-white/90 px-3 py-2 shadow-card sm:block">
        <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> Eligible
        </p>
      </div>
      <div className="absolute -right-4 top-10 hidden animate-floatSlow rounded-2xl border border-white/70 bg-white/90 px-3 py-2 shadow-card sm:block">
        <p className="flex items-center gap-1.5 text-xs font-bold text-brand-700">
          <Wallet className="h-4 w-4" /> Financial support
        </p>
      </div>
      <div className="absolute -bottom-4 right-6 hidden animate-float rounded-2xl border border-white/70 bg-white/90 px-3 py-2 shadow-card sm:block">
        <p className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
          <Landmark className="h-4 w-4" /> Karnataka schemes
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useI18n();
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/stats/public').catch(() => null),
      api.get('/scholarships?featured=true').catch(() => ({ scholarships: [] })),
      api.get('/schemes?featured=true').catch(() => ({ schemes: [] })),
    ]).then(([statsData, s1, s2]) => {
      if (!active) return;
      if (statsData) setStats(statsData);
      setFeatured((s1?.scholarships || []).slice(0, 3));
      setSchemes((s2?.schemes || []).slice(0, 3));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    { icon: GraduationCap, value: stats?.scholarships ?? 0, label: t('home.stats.scholarships'), tint: 'from-brand-500 to-brand-600' },
    { icon: Landmark, value: stats?.schemes ?? 0, label: t('home.stats.schemes'), tint: 'from-sky-500 to-brand-600' },
    { icon: Users, value: stats?.students ?? 0, label: t('home.stats.students'), tint: 'from-fuchsia-500 to-brand-500' },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative pt-10 sm:pt-16 lg:pt-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Smart scholarship & scheme matching
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-900 text-balance sm:text-5xl lg:text-6xl">
              {t('hero.headline1')} <span className="gradient-text">{t('hero.headline2')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              {t('hero.subtitle')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/eligibility" className={buttonClasses('primary', 'lg')}>
                <Sparkles className="h-5 w-5" /> {t('cta.check')}
              </Link>
              <Link to="/scholarships" className={buttonClasses('secondary', 'lg')}>
                {t('cta.explore')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-500">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Official source links</span>
              <span className="flex items-center gap-1.5"><Lock className="h-4 w-4 text-brand-500" /> Privacy-conscious</span>
              <span className="flex items-center gap-1.5"><Languages className="h-4 w-4 text-sky-500" /> English & Kannada</span>
            </div>
          </motion.div>

          <HeroVisual />
        </div>
      </section>

      {/* Stats */}
      <section className="container-page mt-16 sm:mt-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {statCards.map((s) => (
            <Card key={s.label} className="flex items-center gap-4 p-5">
              <span className={cn('flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft', s.tint)}>
                <s.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-extrabold text-ink-900">
                  <AnimatedNumber value={s.value} />
                </p>
                <p className="text-xs font-semibold text-ink-500">{s.label}</p>
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-400">Live counts from the SCHOLARLY demo database.</p>
      </section>

      {/* Categories */}
      <section className="container-page mt-16">
        <SectionHeading
          eyebrow="Explore by need"
          title="Find support across every stage of life"
          subtitle="From education to farming, health to skill development — browse government welfare categories."
        />
        <div className="mt-7 flex flex-wrap gap-2.5">
          {SCHEME_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/schemes?category=${encodeURIComponent(cat)}`}
              className="group inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/70 px-4 py-2.5 text-sm font-semibold text-ink-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
            >
              <Compass className="h-4 w-4 text-brand-500 transition group-hover:rotate-45" />
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured scholarships */}
      <section className="container-page mt-16 sm:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Featured" title={t('home.featured.title')} subtitle="Hand-picked sample entries to explore the platform." />
          <Link to="/scholarships" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:gap-2.5">
            {t('cta.viewAll')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [0, 1, 2].map((i) => <div key={i} className="skeleton h-72" />)
            : featured.map((s) => <ScholarshipCard key={s.id} scholarship={s} />)}
        </div>
      </section>

      {/* Popular schemes */}
      <section className="container-page mt-16 sm:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Welfare" title={t('home.schemes.title')} subtitle="Popular government benefits across central and Karnataka state." />
          <Link to="/schemes" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:gap-2.5">
            {t('cta.viewAll')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [0, 1, 2].map((i) => <div key={i} className="skeleton h-72" />)
            : schemes.map((s) => <SchemeCard key={s.id} scheme={s} />)}
        </div>
      </section>

      {/* How it works */}
      <section className="container-page mt-20">
        <SectionHeading center eyebrow="Simple process" title={t('home.how.title')} subtitle="Four clear steps from discovery to application." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
            >
              <Card className="relative h-full p-6">
                <span className="absolute right-5 top-5 font-display text-4xl font-extrabold text-brand-100">
                  0{i + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{step.text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="mt-20 bg-white/40 py-16">
        <div className="container-page">
          <SectionHeading center eyebrow="Built for trust" title={t('home.why.title')} subtitle="A premium discovery experience with transparency at its core." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Card key={f.title} hover className="p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{f.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-page mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Sample feedback" title="What users might say" subtitle="The testimonials below are clearly identified sample content, not real user reviews." />
          <Badge variant="warning"><Star className="h-3 w-3" /> Demo content</Badge>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((tm) => (
            <Card key={tm.name} className="flex h-full flex-col p-6">
              <Quote className="h-8 w-8 text-brand-200" />
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-700">“{tm.quote}”</p>
              <div className="mt-5 flex items-center gap-3 border-t border-brand-50 pt-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
                  {tm.name.split(' ').map((n) => n[0]).join('')}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">{tm.name}</p>
                  <p className="text-xs text-ink-500">{tm.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page mt-20">
        <SectionHeading center eyebrow="Questions" title={t('home.faq.title')} subtitle="Everything you need to know before you begin." />
        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {FAQS.map((faq, i) => (
            <Card key={faq.q} className="overflow-hidden p-0">
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                aria-expanded={openFaq === i}
              >
                <span className="text-sm font-bold text-ink-900">{faq.q}</span>
                <ChevronDown className={cn('h-5 w-5 shrink-0 text-brand-500 transition', openFaq === i && 'rotate-180')} />
              </button>
              <div className={cn('grid transition-all duration-300', openFaq === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-sm leading-relaxed text-ink-600">{faq.a}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page mt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-gradient px-6 py-12 text-center text-white shadow-glow sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 right-0 h-48 w-48 rounded-full bg-sky-300/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <BadgeCheck className="h-4 w-4" /> Free to explore
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Ready to discover what you qualify for?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Run a preliminary eligibility check in minutes and explore opportunities tailored to your profile.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/eligibility" className={buttonClasses('outline', 'lg')}>
                <Search className="h-5 w-5" /> {t('cta.check')}
              </Link>
              <Link to="/register" className={buttonClasses('secondary', 'lg')}>
                Create free account <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
