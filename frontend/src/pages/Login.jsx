import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@scholarly.in', password: 'Admin@123' });
    else setForm({ email: 'student@scholarly.in', password: 'Student@123' });
    setErrors({});
    setMessage('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    const next = {};
    if (!form.email) next.email = 'Email is required.';
    if (!form.password) next.password = 'Password is required.';
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.fullName.split(' ')[0]}!`);
      const redirect = location.state?.from || (data.user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(redirect, { replace: true });
    } catch (err) {
      setMessage(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue discovering scholarships and tracking your applications."
      footer={
        <>
          New to Karnataka Scheme Checker?{' '}
          <Link to="/register" className="font-bold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {message && <Alert variant="danger" className="mb-4">{message}</Alert>}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          autoComplete="email"
          required
        />
        <div>
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-[38px] rounded-full p-1 text-ink-400 transition hover:text-brand-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <KeyRound className="h-4 w-4" /> Log in
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-600">
          <ShieldCheck className="h-3.5 w-3.5" /> Demo accounts
        </p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => fillDemo('student')}
            className="flex items-center gap-2 rounded-xl border border-brand-100 bg-white px-3 py-2 text-left text-xs transition hover:border-brand-300"
          >
            <UserRound className="h-4 w-4 text-brand-500" />
            <span>
              <span className="block font-bold text-ink-800">Student</span>
              <span className="text-ink-500">student@scholarly.in</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin')}
            className="flex items-center gap-2 rounded-xl border border-brand-100 bg-white px-3 py-2 text-left text-xs transition hover:border-brand-300"
          >
            <Sparkles className="h-4 w-4 text-brand-500" />
            <span>
              <span className="block font-bold text-ink-800">Admin</span>
              <span className="text-ink-500">admin@scholarly.in</span>
            </span>
          </button>
        </div>
        <p className="mt-2 text-[11px] text-ink-500">Click a card to autofill. Passwords: Student@123 / Admin@123.</p>
      </div>
    </AuthShell>
  );
}
