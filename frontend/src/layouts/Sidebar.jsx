import { NavLink } from 'react-router-dom';
import {
  Bookmark, ClipboardList, Compass, GraduationCap, Landmark, Layers,
  LayoutDashboard, LifeBuoy, ShieldCheck, Sparkles, UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/LanguageContext';
import { cn } from '../components/ui';

const sections = [
  {
    titleKey: 'sidebar.discover',
    links: [
      { to: '/', labelKey: 'nav.home', icon: Compass, end: true },
      { to: '/scholarships', labelKey: 'nav.scholarships', icon: GraduationCap },
      { to: '/schemes', labelKey: 'nav.schemes', icon: Landmark },
      { to: '/eligibility', labelKey: 'nav.eligibility', icon: Sparkles },
      { to: '/compare', labelKey: 'nav.compare', icon: Layers },
    ],
  },
  {
    titleKey: 'sidebar.workspace',
    links: [
      { to: '/tracker', labelKey: 'nav.tracker', icon: ClipboardList },
      { to: '/saved', labelKey: 'nav.saved', icon: Bookmark },
      { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
      { to: '/profile', labelKey: 'nav.profile', icon: UserRound },
    ],
  },
];

export default function Sidebar() {
  const { user, isAdmin } = useAuth();
  const { t } = useI18n();

  const linkClass = ({ isActive }) =>
    cn(
      'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
      isActive
        ? 'bg-brand-gradient text-white shadow-soft'
        : 'text-ink-600 hover:bg-brand-50 hover:text-brand-700'
    );

  return (
    <aside className="sticky top-[68px] hidden h-[calc(100vh-68px)] w-[264px] shrink-0 overflow-y-auto border-r border-brand-100/80 bg-white/70 px-4 py-6 backdrop-blur-xl lg:block">
      <div className="rounded-2xl border border-brand-100 bg-white/80 p-4 shadow-soft">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-500">
          {t('sidebar.guide')}
        </p>
        <p className="mt-1.5 font-display text-sm font-bold leading-snug text-ink-900">
          {t('sidebar.headline')}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{t('sidebar.subtitle')}</p>
      </div>

      <nav className="mt-6 space-y-6" aria-label="Sidebar navigation">
        {sections.map((section) => (
          <div key={section.titleKey}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
              {t(section.titleKey)}
            </p>
            <div className="mt-2 space-y-1">
              {section.links.map(({ to, labelKey, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}>
                  <Icon className={cn('h-4 w-4', 'opacity-80')} />
                  <span>{t(labelKey)}</span>
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <ShieldCheck className="h-4 w-4 opacity-80" />
                  <span>{t('nav.admin')}</span>
                </NavLink>
              )}
              {!user && (
                <div className="px-3 pt-2 text-[11px] leading-relaxed text-ink-400">
                  {t('sidebar.signinNote')}
                </div>
              )}
            </div>
          </div>
        ))}

        <div>
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-400">
            {t('sidebar.support')}
          </p>
          <div className="mt-2 space-y-1">
            <NavLink to="/help" className={linkClass}>
              <LifeBuoy className="h-4 w-4 opacity-80" />
              <span>{t('nav.help')}</span>
            </NavLink>
          </div>
        </div>
      </nav>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" /> {t('sidebar.safe')}
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-emerald-800/75">{t('sidebar.safeText')}</p>
      </div>
    </aside>
  );
}
