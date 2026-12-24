import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Mail } from 'lucide-react';
import { Button, Input } from '../../components';
import { useToast } from '../../hooks';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(undefined);
    toast.info('Proceeding to reset screen (UI-only flow).');
    navigate('/reset-password', { state: { email: trimmed } });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          Forgot Password
        </h1>
        <p className="text-sm text-ink-muted dark:text-ink-dark-muted">
          Enter your registered email address to continue.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-800 dark:border-brand-800/70 dark:bg-brand-950/50 dark:text-brand-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Password reset emails are not yet connected on the server. If you know your current
          password, update it from Settings &rarr; Change Password after signing in.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(undefined);
          }}
          error={error}
          leftIcon={<Mail className="h-4 w-4" />}
        />
        <Button type="submit" fullWidth size="lg">
          Continue
        </Button>
      </form>

      <div className="text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Login
        </Link>
      </div>
    </div>
  );
}
