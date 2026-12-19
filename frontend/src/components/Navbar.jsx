import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark, ChevronDown, ClipboardList, Globe, Layers, LayoutDashboard,
  LogOut, Menu, ShieldCheck, User, X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/LanguageContext';
import { buttonClasses, cn } from './ui';

const navLinks = [
  { to: '/', labelKey: 'nav.home', end: true },
  { to: '/scholarships', labelKey: 'nav.scholarships' },
  { to: '/schemes', labelKey: 'nav.schemes' },
  { to: '/eligibility', labelKey: 'nav.eligibility' },
  { to: '/tracker', labelKey: 'nav.tracker' },
  { to: '/compare', labelKey: 'nav.compare' },
  { to: '/help', labelKey: 'nav.help' },
];

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || 'S';
}

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { t, lang, toggle } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    cn(
      'rounded-full px-3.5 py-2 text-sm font-semibold transition',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-brand-50/70 hover:text-brand-700'
    );

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled ? 'border-b border-white/60 bg-white/75 shadow-sm backdrop-blur-xl' : 'bg-transparent'
      )}
    >
      <nav className="container-page flex h-[68px] items-center justify-between gap-3">
        <Logo />

        <div className="hidden items-center gap-1 xl:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {t(link.labelKey)}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="hidden items-center gap-1.5 rounded-full border border-brand-200 bg-white/70 px-3 py-2 text-xs font-bold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 sm:flex"
            aria-label="Toggle language"
            title={lang === 'en' ? 'ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ' : 'Switch to English'}
          >
            <Globe className="h-4 w-4" />
            {lang === 'en' ? 'EN' : 'ಕನ'}
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 py-1.5 pl-1.5 pr-2.5 text-sm font-semibold text-ink-700 shadow-sm transition hover:border-brand-300"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                  {initials(user.fullName)}
                </span>
                <span className="hidden max-w-[110px] truncate sm:block">{user.fullName.split(' ')[0]}</span>
                <ChevronDown className={cn('h-4 w-4 text-ink-500 transition', menuOpen && 'rotate-180')} />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-brand-100 bg-white p-2 shadow-card"
                    role="menu"
                  >
                    <div className="border-b border-brand-50 px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-ink-900">{user.fullName}</p>
                      <p className="truncate text-xs text-ink-500">{user.email}</p>
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
                        <ShieldCheck className="h-3 w-3" /> {user.role}
                      </span>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <MenuItem to="/dashboard" icon={LayoutDashboard} label={t('nav.dashboard')} />
                      <MenuItem to="/tracker" icon={ClipboardList} label={t('nav.tracker')} />
                      <MenuItem to="/compare" icon={Layers} label={t('nav.compare')} />
                      <MenuItem to="/saved" icon={Bookmark} label={t('nav.saved')} />
                      <MenuItem to="/profile" icon={User} label={t('nav.profile')} />
                      {isAdmin && <MenuItem to="/admin" icon={ShieldCheck} label={t('nav.admin')} />}
                    </div>
                    <button
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" /> {t('nav.logout')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-ink-700 transition hover:text-brand-700">
                {t('nav.login')}
              </Link>
              <Link to="/register" className={buttonClasses('primary', 'sm')}>
                {t('nav.register')}
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full border border-brand-100 bg-white/80 p-2 text-ink-700 transition hover:border-brand-300 xl:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/60 bg-white/90 backdrop-blur-xl xl:hidden"
          >
            <div className="container-page space-y-1 py-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-semibold transition',
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-brand-50'
                    )
                  }
                >
                  {t(link.labelKey)}
                </NavLink>
              ))}
              {user ? (
                <>
                  <div className="my-2 h-px bg-brand-100" />
                  <MobileLink to="/dashboard" label={t('nav.dashboard')} />
                  <MobileLink to="/saved" label={t('nav.saved')} />
                  <MobileLink to="/profile" label={t('nav.profile')} />
                  {isAdmin && <MobileLink to="/admin" label={t('nav.admin')} />}
                  <button
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link to="/login" className={buttonClasses('secondary', 'md')}>
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" className={buttonClasses('primary', 'md')}>
                    {t('nav.register')}
                  </Link>
                </div>
              )}
              <button
                onClick={toggle}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 px-4 py-2.5 text-sm font-semibold text-brand-700"
              >
                <Globe className="h-4 w-4" /> {lang === 'en' ? 'ಕನ್ನಡ' : 'English'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuItem({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
      role="menuitem"
    >
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );
}

function MobileLink({ to, label }) {
  return (
    <Link to={to} className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-brand-50">
      {label}
    </Link>
  );
}
