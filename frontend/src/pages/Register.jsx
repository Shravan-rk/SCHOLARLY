import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck, UserPlus } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!/^\d{10}$/.test(form.mobile.replace(/\D/g, ''))) next.mobile = 'Enter a valid 10-digit mobile number.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    if (!consent) next.consent = 'Please accept the disclaimer to continue.';

    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await register(form);
      toast.success('Account created. Welcome to Karnataka Scheme Checker!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setMessage(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start discovering scholarships and government schemes tailored to you."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {message && <Alert variant="danger" className="mb-4">{message}</Alert>}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Input
          label="Full name"
          placeholder="e.g. Ananya Rao"
          value={form.fullName}
          onChange={update('fullName')}
          error={errors.fullName}
          autoComplete="name"
          required
        />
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
        <Input
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          placeholder="10-digit mobile number"
          value={form.mobile}
          onChange={update('mobile')}
          error={errors.mobile}
          autoComplete="tel"
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-[38px] rounded-full p-1 text-ink-400 hover:text-brand-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="relative">
            <Input
              label="Confirm password"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              error={errors.confirmPassword}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-[38px] rounded-full p-1 text-ink-400 hover:text-brand-600"
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-2xl border border-brand-100 bg-brand-50/50 p-3 text-xs text-ink-600">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
          />
          <span>
            I understand that this platform is a demonstration tool and that eligibility results are
            preliminary and not official approval.
            {errors.consent && <span className="mt-1 block font-semibold text-rose-600">{errors.consent}</span>}
          </span>
        </label>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          <UserPlus className="h-4 w-4" /> Create account
        </Button>
      </form>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
        <ShieldCheck className="h-3.5 w-3.5" /> Your details are used only to compute eligibility matches.
      </p>
    </AuthShell>
  );
}
