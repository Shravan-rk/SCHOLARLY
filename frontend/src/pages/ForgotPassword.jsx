import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck, Send } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Input } from '../components/ui';
import { api } from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const data = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter the email linked to your account and we'll guide you through recovery."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-bold text-brand-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>
      }
    >
      {message ? (
        <Alert variant="success" title="Request received">
          <p className="mt-1">{message}</p>
          <p className="mt-2 text-xs text-ink-500">
            For this demo, you can also sign in with the seeded accounts shown on the login page.
          </p>
        </Alert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && <Alert variant="danger">{error}</Alert>}
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            <Send className="h-4 w-4" /> Send recovery instructions
          </Button>
          <p className="flex items-center gap-1.5 text-center text-[11px] text-ink-400">
            <MailCheck className="h-3.5 w-3.5" /> This demo does not send real emails; an administrator can reset
            passwords.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
