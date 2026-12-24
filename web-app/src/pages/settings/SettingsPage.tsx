import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Database,
  HelpCircle,
  Info,
  KeyRound,
  LogOut,
  Shield,
} from 'lucide-react';
import { Button, Card, ConfirmDialog, PageHeader } from '../../components';
import { useAuth, useToast } from '../../hooks';

const groups = [
  {
    heading: 'Preferences',
    items: [
      {
        to: '/settings/help-center',
        label: 'Help Center',
        subtitle: 'Frequently asked questions and usage tips',
        icon: HelpCircle,
      },
      {
        to: '/settings/privacy-policy',
        label: 'Privacy & Policy',
        subtitle: 'How your account and uploaded files are handled',
        icon: Shield,
      },
    ],
  },
  {
    heading: 'Security',
    items: [
      {
        to: '/settings/change-password',
        label: 'Change Password',
        subtitle: 'Update your account password securely',
        icon: KeyRound,
      },
      {
        to: '/settings/data-management',
        label: 'Data Management',
        subtitle: 'View and edit your saved OCR scanned texts',
        icon: Database,
      },
    ],
  },
  {
    heading: 'Support',
    items: [
      {
        to: '/settings/about',
        label: 'About Us',
        subtitle: 'Learn more about Exam Blueprint',
        icon: Info,
      },
    ],
  },
];

export function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmLogout, setConfirmLogout] = useState(false);

  function handleLogout() {
    logout();
    setConfirmLogout(false);
    toast.info('You have been logged out.', 'Signed Out');
    navigate('/login', { replace: true });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Account & App"
        title="Settings"
        description="Manage security, scanned data, help resources, and your session."
      />

      {groups.map((group) => (
        <section key={group.heading} className="space-y-2.5">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {group.heading}
          </h2>
          <Card padding="none" className="divide-y divide-line overflow-hidden dark:divide-line-dark">
            {group.items.map(({ to, label, subtitle, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-950/25"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink dark:text-ink-dark">{label}</p>
                  <p className="text-xs text-ink-muted dark:text-ink-dark-muted">{subtitle}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
              </Link>
            ))}
          </Card>
        </section>
      ))}

      <div className="pt-2">
        <Button
          variant="danger"
          size="lg"
          fullWidth
          leftIcon={<LogOut className="h-4 w-4" />}
          onClick={() => setConfirmLogout(true)}
        >
          Logout
        </Button>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Log out of Blueprint?"
        description="This clears your current session from this browser. You can sign back in at any time."
        confirmLabel="Logout"
        danger
      />
    </div>
  );
}
