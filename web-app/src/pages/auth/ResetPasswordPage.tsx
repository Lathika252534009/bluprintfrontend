import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Lock } from 'lucide-react';
import { Button, Input } from '../../components';
import { useToast } from '../../hooks';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const email = (location.state as { email?: string } | null)?.email;

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});

  // Exact Android ResetPasswordActivity validation rules
  function validate(): boolean {
    const next: { newPassword?: string; confirmPassword?: string } = {};
    if (!newPassword || newPassword.length < 8) {
      next.newPassword = 'Password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(newPassword)) {
      next.newPassword = 'Include at least 1 uppercase letter.';
    } else if (!/[0-9]/.test(newPassword)) {
      next.newPassword = 'Include at least 1 number.';
    } else if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)) {
      next.newPassword = 'Include at least 1 special character.';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (newPassword !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    toast.warning(
      'Validation passed, but no backend password reset API exists yet. Use Settings → Change Password while logged in.',
      'UI-Only Flow'
    );
    navigate('/login', { replace: true });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          Reset Password
        </h1>
        <p className="text-sm text-ink-muted dark:text-ink-dark-muted">
          {email ? `Choose a new password for ${email}.` : 'Create a strong new password.'}
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-3 text-xs text-brand-800 dark:border-brand-800/70 dark:bg-brand-950/50 dark:text-brand-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Preview screen only — password reset without your current password requires server email
          verification, which is not enabled yet.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="New Password"
          type="password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={errors.newPassword}
          helperText="8+ chars, 1 uppercase, 1 number, 1 symbol"
          leftIcon={<Lock className="h-4 w-4" />}
        />

        <Input
          label="Confirm Password"
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
        />

        <Button type="submit" fullWidth size="lg">
          Reset Password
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
