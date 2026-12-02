import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, GraduationCap, Landmark, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from './Logo';

const points = [
  { icon: Sparkles, text: 'Personalised eligibility matching with clear reasons' },
  { icon: Landmark, text: 'Central and Karnataka government scheme coverage' },
  { icon: ShieldCheck, text: 'Official source links and document checklists' },
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-2">
      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-ink-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-30" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-md">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-4xl font-extrabold leading-tight"
          >
            Your gateway to scholarships and government benefits.
          </motion.h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Join SCHOLARLY to discover opportunities that match your profile, save schemes and track your
            applications in one place.
          </p>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p.text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-200">
                  <p.icon className="h-4 w-4" />
                </span>
                <span className="text-sm text-white/80">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white">
            <GraduationCap className="h-6 w-6" />
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Demonstration platform
            </p>
            <p className="text-xs text-white/50">Sample data — always verify on official portals.</p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link to="/" className="rounded-full p-2 text-ink-500 hover:bg-brand-50" aria-label="Back to home">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </div>

          <div className="hidden lg:block">
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to home
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <h1 className="font-display text-3xl font-extrabold text-ink-900">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-ink-600">{subtitle}</p>}
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-ink-600">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
