import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Input } from '../../components';
import { useAuth, useToast } from '../../hooks';
import { authService, getApiErrorMessage, profileService } from '../../services';
import { recordLoginDay } from '../../utils';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [expiredNotice, setExpiredNotice] = useState<string | null>(null);

  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (sessionExpiredMessage) {
      setExpiredNotice(sessionExpiredMessage);
      toast.warning(sessionExpiredMessage, 'Session Expired');
      clearSessionExpiredMessage();
    }
  }, [sessionExpiredMessage, toast, clearSessionExpiredMessage]);

  function validate(): boolean {
    const next: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Valid email address is required.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await authService.login({
        email: email.trim(),
        password,
      });

      const userId = Number(res.user_id);
      if (!userId || userId <= 0) {
        throw new Error('Server did not return a valid user ID.');
      }

      // Hydrate profile from MySQL immediately to confirm account integrity
      let hydratedProfile = null;
      try {
        hydratedProfile = await profileService.getProfile(userId);
      } catch {
        // Non-blocking fallback; ProfilePage will retry
      }

      setExpiredNotice(null);
      setSession(userId, hydratedProfile);
      recordLoginDay(userId);

      toast.success('Welcome back! Signed in successfully.', 'Login Successful');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setFormError(msg);
      toast.error(msg, 'Login Failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          Login
        </h1>
        <p className="text-sm text-ink-muted dark:text-ink-dark-muted">
          Welcome back! Please login with your Blueprint account.
        </p>
      </div>

      {expiredNotice && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{expiredNotice}</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            if (formError) setFormError(null);
          }}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            if (formError) setFormError(null);
          }}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="current-password"
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Login
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
        Don&apos;t have an account?{' '}
        <Link
          to="/signup"
          className="font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
