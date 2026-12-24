import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { Button, Card, CardContent, CardFooter, Input, PageHeader } from '../../components';
import { useAuth, useToast } from '../../hooks';
import { authService, getApiErrorMessage } from '../../services';

export function ChangePasswordPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [saving, setSaving] = useState(false);

  // Matches Android ChangePasswordActivity & PHP api/change_password.php rules
  function validate(): boolean {
    const next: typeof errors = {};
    if (!currentPassword) {
      next.currentPassword = 'Current password is required.';
    }
    if (!newPassword || newPassword.length < 6) {
      next.newPassword = 'New password must be at least 6 characters.';
    }
    if (newPassword !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId || !validate()) return;

    setSaving(true);
    try {
      await authService.changePassword({
        user_id: userId,
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      toast.success('Your password has been updated.', 'Password Changed');
      navigate('/settings');
    } catch (err) {
      // HTTP 401 from change_password.php means wrong current password (interceptor skips logout)
      toast.error(getApiErrorMessage(err), 'Update Failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader
        eyebrow="Security"
        title="Change Password"
        description="Verify your current password to set a new one."
        actions={
          <Link to="/settings">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
        }
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="mt-0 space-y-4">
            <Input
              label="Current Password"
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={errors.currentPassword}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="current-password"
            />
            <Input
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={errors.newPassword}
              helperText="Minimum 6 characters required by server."
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="new-password"
            />
          </CardContent>

          <CardFooter>
            <Link to="/settings">
              <Button variant="secondary" disabled={saving}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={saving}>
              Update Password
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
