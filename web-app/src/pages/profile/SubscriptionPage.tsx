import { Link, useNavigate } from 'react-router-dom';
import { Check, Crown, Info, ShieldCheck, Sparkles } from 'lucide-react';
import { Badge, Button, Card, PageHeader } from '../../components';

const perks = [
  {
    icon: ShieldCheck,
    title: 'Ad-Free Experience',
    description: 'Pure learning with zero interruptions across all workflows.',
  },
  {
    icon: Sparkles,
    title: 'Exclusive Tools',
    description: 'Planned advanced analytics and exam trend insights.',
  },
];

export function SubscriptionPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="Upgrade"
        title="BlueprintAI Premium"
        description="Unlock additional exam preparation tools designed for focused revision."
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 p-3.5 text-xs text-brand-800 dark:border-brand-800/70 dark:bg-brand-950/50 dark:text-brand-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Secure premium activation requires backend payment verification. This page starts a ₹100 Google Pay/UPI payment request.
        </span>
      </div>

      <Card padding="lg" className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
          <Crown className="h-7 w-7" />
        </div>
        <div className="mt-4 flex justify-center">
          <Badge variant="brand">PREMIUM</Badge>
        </div>
        <div className="mt-4 flex items-baseline justify-center gap-1">
          <span className="text-4xl font-extrabold tracking-tight text-ink dark:text-ink-dark">
            &#8377;100
          </span>
          <span className="text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
            / month
          </span>
        </div>
        <p className="mt-1 text-xs text-ink-muted dark:text-ink-dark-muted">Cancel anytime</p>

        <div className="mt-6 space-y-3 text-left">
          {perks.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex items-center gap-4 rounded-xl border border-line bg-surface-muted/50 p-4 dark:border-line-dark dark:bg-surface-dark-muted/50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-ink dark:text-ink-dark">{title}</p>
                <p className="text-xs text-ink-muted dark:text-ink-dark-muted">{description}</p>
              </div>
              <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-2.5">
          <Button
            size="lg"
            fullWidth
            onClick={() => navigate('/payment-methods')}
          >
            Start Premium
          </Button>
          <Link to="/profile">
            <Button variant="ghost" fullWidth>
              Maybe later
            </Button>
          </Link>
        </div>

        <p className="mt-4 text-[11px] text-ink-muted dark:text-ink-dark-muted">
          By continuing, you agree to our{' '}
          <Link to="/settings/privacy-policy" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Privacy Policy
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
