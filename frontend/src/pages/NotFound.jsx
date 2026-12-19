import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { buttonClasses } from '../components/ui';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-gradient text-white shadow-glow">
        <Compass className="h-10 w-10" />
      </span>
      <p className="mt-6 font-display text-6xl font-extrabold gradient-text">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-ink-900">This page could not be found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-600">
        The link may be broken or the page may have moved. Let's get you back on track.
      </p>
      <Link to="/" className={`${buttonClasses('primary', 'lg')} mt-6`}>
        <Home className="h-4 w-4" /> Back to home
      </Link>
    </div>
  );
}
