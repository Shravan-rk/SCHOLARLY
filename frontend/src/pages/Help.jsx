import { Link } from 'react-router-dom';
import {
  CheckCircle2, ChevronDown, ExternalLink, FileText, GraduationCap,
  ListChecks, Search, ShieldAlert, Sparkles,
} from 'lucide-react';
import { Alert, Badge, Card, buttonClasses, cn } from '../components/ui';

const GUIDE = [
  {
    icon: Search,
    title: 'Search tips',
    tone: 'bg-brand-50 text-brand-600',
    points: [
      'Use the search box on the Scholarships and Schemes pages to find a name, department or keyword.',
      'Short terms such as “OBC”, “Karnataka” or “income certificate” work better than long sentences.',
      'Sort by deadline to spot what is closing soon, then open an item for the full details.',
      'Search results are a shortcut to listings — always open the official portal before applying.',
    ],
  },
  {
    icon: ListChecks,
    title: 'Eligibility checklist guidance',
    tone: 'bg-emerald-50 text-emerald-600',
    points: [
      'Fill your profile with accurate age, category, state, education and income details.',
      'Run the eligibility checker to see which conditions are met, potential or missing.',
      'Treat “Potential” as a prompt to verify a rule with the department, not as approval.',
      'Re-run the check whenever your details or the published rules change.',
    ],
  },
  {
    icon: FileText,
    title: 'Document preparation',
    tone: 'bg-sky-50 text-sky-600',
    points: [
      'Keep scanned copies of identity, address, income, category and academic certificates ready.',
      'Check file size and format limits on the official portal before uploading.',
      'Use the checklist on each detail page to tick off documents as you collect them.',
      'Apply for fresh certificates early — verification can take several weeks.',
    ],
  },
  {
    icon: GraduationCap,
    title: 'Application steps',
    tone: 'bg-amber-50 text-amber-600',
    points: [
      'Read the eligibility summary, benefits and deadline on the official portal.',
      'Register or log in on the official site and complete the application form.',
      'Upload the required documents, review every field, then submit.',
      'Save the acknowledgement number and check status on the official portal.',
    ],
  },
];

const FAQS = [
  {
    q: 'How is the data on this platform verified?',
    a: 'Listings are compiled from public information for demonstration purposes. Dates, amounts and rules change often, so confirm everything on the official government portal before relying on it.',
  },
  {
    q: 'What does “demo data” mean?',
    a: 'Some records are sample entries used to show how matching and comparison work. They are not official notifications and should never be treated as an offer of funding.',
  },
  {
    q: 'Do you guarantee eligibility or approval?',
    a: 'No. Eligibility results are automated, preliminary matches based only on the details you enter. They are not an official decision and do not guarantee approval. Only the concerned department makes the final decision.',
  },
  {
    q: 'How do I change the language?',
    a: 'Use the globe icon in the header to toggle between English and ಕನ್ನಡ. Your choice is remembered on this device.',
  },
  {
    q: 'How do I save or favourite an opportunity?',
    a: 'Open a scholarship or scheme and use the Save button. Sign in first so saved items follow your account; guests can browse but cannot save.',
  },
  {
    q: 'How does the application tracker work?',
    a: 'It is a private checklist. Reminders you set on detail pages sync to your account, and manual entries stay on this device only. Changing a status updates your checklist — it does not submit an application anywhere.',
  },
  {
    q: 'How do I compare scholarships and schemes?',
    a: 'Add up to three items from their detail pages, then open Compare to see department, category, benefits and eligibility notes side by side. Remove individual items or clear all at any time.',
  },
];

const OFFICIAL_LINKS = [
  { label: 'National Scholarship Portal', url: 'https://scholarships.gov.in', note: 'Central scholarships' },
  { label: 'Karnataka SSP', url: 'https://ssp.karnataka.gov.in/', note: 'State scholarships' },
  { label: 'Seva Sindhu', url: 'https://sevasindhu.karnataka.gov.in/', note: 'Karnataka citizen services' },
  { label: 'PM Fasal Bima Yojana', url: 'https://pmfby.gov.in/', note: 'Crop insurance' },
  { label: 'PM-KISAN', url: 'https://pmkisan.gov.in', note: 'Farmer income support' },
  { label: 'Karnataka Yuva Nidhi', url: 'https://kaushalya.karnataka.gov.in/21/yuvanidhi-scheme/en', note: 'Unemployment allowance' },
];

export default function Help() {
  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-6xl">
        <div>
          <Badge variant="brand" className="mb-3"><Sparkles className="h-3 w-3" /> Help &amp; support</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">How can we help?</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
            Practical guidance for searching, checking eligibility, preparing documents and applying on official
            portals.
          </p>
        </div>

        <Alert variant="danger" className="mt-6" title="No guarantee of approval">
          This platform is a guidance tool, not a government authority. Eligibility results are indicative, some listings
          are demonstration data, and we do not guarantee eligibility, funding or approval. Only the concerned
          department can make an official decision.
        </Alert>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-ink-900">Getting started</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {GUIDE.map((g) => (
              <Card key={g.title} className="p-5">
                <div className="flex items-start gap-3">
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', g.tone)}>
                    <g.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-base font-bold text-ink-900">{g.title}</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {g.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm leading-relaxed text-ink-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /> {point}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-ink-900">Frequently asked questions</h2>
          <Card className="mt-4 divide-y divide-brand-50 p-2 sm:p-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-2xl px-3 py-3 transition hover:bg-brand-50/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-ink-800 [&::-webkit-details-marker]:hidden">
                  <span>{faq.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-brand-500 transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 pr-6 text-sm leading-relaxed text-ink-600">{faq.a}</p>
              </details>
            ))}
          </Card>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-ink-900">Official help &amp; portals</h2>
          <p className="mt-1 text-sm text-ink-500">Verify every detail on the official website before you apply.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {OFFICIAL_LINKS.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white/70 px-4 py-3 transition hover:border-brand-300 hover:bg-brand-50/60"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink-800">{link.label}</span>
                  <span className="block text-xs text-ink-500">{link.note}</span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 text-brand-500" />
              </a>
            ))}
          </div>
        </section>

        <Card className="mt-10 flex flex-col items-start justify-between gap-4 bg-brand-gradient p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <ShieldAlert className="h-5 w-5" /> Still unsure?
            </p>
            <p className="mt-1 text-sm text-white/80">
              Check your eligibility, track applications and compare options before you apply.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/eligibility" className={buttonClasses('outline', 'sm')}>Check eligibility</Link>
            <Link to="/tracker" className={buttonClasses('outline', 'sm')}>Open tracker</Link>
            <Link to="/compare" className={buttonClasses('outline', 'sm')}>Compare</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
