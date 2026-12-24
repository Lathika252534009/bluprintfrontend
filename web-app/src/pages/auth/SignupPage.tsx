import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Calendar, GraduationCap, Lock, Mail, Phone, User } from 'lucide-react';
import { Button, Input } from '../../components';
import { useAuth, useToast } from '../../hooks';
import { authService, getApiErrorMessage, profileService } from '../../services';
import { recordLoginDay } from '../../utils';

interface FormState {
  username: string;
  email: string;
  password: string;
  phone: string;
  institution: string;
  class_department: string;
  academic_year: string;
}

const INITIAL_FORM: FormState = {
  username: '',
  email: '',
  password: '',
  phone: '',
  institution: '',
  class_department: '',
  academic_year: '',
};

export function SignupPage() {
  const navigate = useNavigate();
  const { setSession, setProfile } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  // Exact validation rules matching Android SignupActivity.java
  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.username.trim()) next.username = 'Username is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.password || form.password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Z]/.test(form.password)) {
      next.password = 'Include at least 1 uppercase letter.';
    } else if (!/[0-9]/.test(form.password)) {
      next.password = 'Include at least 1 number.';
    } else if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(form.password)) {
      next.password = 'Include at least 1 special character.';
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      next.phone = 'Valid 10-digit phone number is required.';
    }
    if (!form.institution.trim()) next.institution = 'Institution is required.';
    if (!form.class_department.trim()) next.class_department = 'Class or Department is required.';
    if (!form.academic_year.trim()) next.academic_year = 'Academic year is required.';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) {
      toast.warning('Please check the highlighted fields.', 'Incomplete Form');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.signup({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        institution: form.institution.trim(),
        class_department: form.class_department.trim(),
        academic_year: form.academic_year.trim(),
      });

      const userId = Number(res.user_id);
      if (userId > 0) {
        setSession(userId);
        recordLoginDay(userId);
        try {
          const profile = await profileService.getProfile(userId);
          setProfile(profile);
        } catch {
          // Non-blocking fallback
        }
      }

      toast.success('Your student account has been created.', 'Sign Up Successful');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Sign Up Failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          Sign Up
        </h1>
        <p className="text-sm text-ink-muted dark:text-ink-dark-muted">
          Create your account to get started.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <Input
          label="Username"
          placeholder="Enter your username"
          value={form.username}
          onChange={(e) => updateField('username', e.target.value)}
          error={errors.username}
          leftIcon={<User className="h-4 w-4" />}
          autoComplete="name"
        />

        <Input
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Create a strong password"
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
          error={errors.password}
          helperText="8+ chars, 1 uppercase, 1 number, 1 symbol"
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="10-digit mobile number"
          value={form.phone}
          onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
          error={errors.phone}
          leftIcon={<Phone className="h-4 w-4" />}
          autoComplete="tel"
        />

        <Input
          label="Institution"
          placeholder="College or university name"
          value={form.institution}
          onChange={(e) => updateField('institution', e.target.value)}
          error={errors.institution}
          leftIcon={<Building2 className="h-4 w-4" />}
        />

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Input
            label="Class / Department"
            placeholder="e.g., MCA, CS"
            value={form.class_department}
            onChange={(e) => updateField('class_department', e.target.value)}
            error={errors.class_department}
            leftIcon={<GraduationCap className="h-4 w-4" />}
          />
          <Input
            label="Academic Year"
            placeholder="e.g., 2025-2027"
            value={form.academic_year}
            onChange={(e) => updateField('academic_year', e.target.value)}
            error={errors.academic_year}
            leftIcon={<Calendar className="h-4 w-4" />}
          />
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting} className="mt-1">
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
