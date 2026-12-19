import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellPlus } from 'lucide-react';
import { Button, Input } from './ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

function defaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export default function ReminderForm({ type, entityId }) {
  const { user } = useAuth();
  const toast = useToast();
  const [remindOn, setRemindOn] = useState(defaultDate);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <p className="text-xs text-ink-500">
        <Link to="/login" className="font-bold text-brand-700 hover:underline">Log in</Link> to set a personal
        reminder for this {type}.
      </p>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/reminders', { type, entityId, remindOn, note });
      toast.success('Reminder created. View it on your dashboard.');
      setNote('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Input
        label="Remind me on"
        type="date"
        value={remindOn}
        onChange={(e) => setRemindOn(e.target.value)}
        required
      />
      <Input
        label="Note (optional)"
        placeholder="e.g. Collect income certificate"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button type="submit" variant="secondary" size="sm" loading={loading} className="w-full">
        <BellPlus className="h-4 w-4" /> Set reminder
      </Button>
    </form>
  );
}
