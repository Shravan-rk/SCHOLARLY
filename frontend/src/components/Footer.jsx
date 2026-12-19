import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin } from 'lucide-react';
import Logo from './Logo';
import DeveloperCredit from './DeveloperCredit';
import { useI18n } from '../context/LanguageContext';

const platformLinks = [
  { to: '/', labelKey: 'nav.home' },
  { to: '/scholarships', labelKey: 'nav.scholarships' },
  { to: '/schemes', labelKey: 'nav.schemes' },
  { to: '/eligibility', labelKey: 'nav.eligibility' },
  { to: '/tracker', labelKey: 'nav.tracker' },
  { to: '/compare', labelKey: 'nav.compare' },
];

const accountLinks = [
  { to: '/dashboard', labelKey: 'nav.dashboard' },
  { to: '/saved', labelKey: 'nav.saved' },
  { to: '/profile', labelKey: 'nav.profile' },
  { to: '/register', labelKey: 'nav.register' },
  { to: '/help', labelKey: 'footer.contact' },
];

const officialLinks = [
  { href: 'https://scholarships.gov.in', label: 'National Scholarship Portal' },
  { href: 'https://ssp.karnataka.gov.in/', label: 'Karnataka SSP' },
  { href: 'https://sevasindhu.karnataka.gov.in/', label: 'Seva Sindhu' },
  { href: 'https://pmfby.gov.in/', label: 'PM Fasal Bima Yojana' },
  { href: 'https://dwcd.karnataka.gov.in/41/gruhalakshmi-scheme/en', label: 'Gruha Lakshmi' },
  { href: 'https://pmjay.gov.in', label: 'Ayushman Bharat PM-JAY' },
];

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="relative mt-20 overflow-hidden bg-ink-900 text-white">
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-brand-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="container-page relative py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              {t('app.fullName')} helps students and citizens discover scholarships and welfare schemes that
              match their profile — transparently and simply.
            </p>
            <div className="mt-5 space-y-2 text-sm text-white/60">
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-300" /> Karnataka, India</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-300" /> hello@scholarly.in</p>
            </div>
          </div>

          <FooterColumn title={t('footer.platform')} links={platformLinks} />
          <FooterColumn title={t('footer.account')} links={accountLinks} />

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white/90">{t('footer.official')}</h4>
            <ul className="mt-4 space-y-2.5">
              {officialLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-white"
                  >
                    {l.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-xs leading-relaxed text-amber-100/80">
          <strong className="font-semibold text-amber-200">Disclaimer:</strong> {t('footer.disclaimer')}
        </div>

        <DeveloperCredit className="mt-8 border-t border-white/10 pt-6" />
        <p className="mt-3 text-center text-xs text-white/40">
          Built as a demonstration project. Not affiliated with any government body.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  const { t } = useI18n();

  return (
    <div>
      <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white/90">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-sm text-white/65 transition hover:text-white">
              {t(l.labelKey)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
