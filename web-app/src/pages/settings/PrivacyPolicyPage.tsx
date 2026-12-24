import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { Button, Card, PageHeader } from '../../components';

const sections = [
  {
    title: '1. Information We Collect',
    body: 'We collect information that you provide directly to us, including your name, email address, phone number, academic information, and any documents you upload or scan through our application.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your information is used to provide and improve our services, analyze your exam patterns, generate blueprints, and send you relevant notifications about your academic progress.',
  },
  {
    title: '3. Data Security',
    body: 'Account passwords are stored as server-side hashes verified via PHP password hashing. For production deployments, serve both the web app and PHP backend over HTTPS so requests and uploads are encrypted in transit.',
  },
  {
    title: '4. Data Retention',
    body: 'We retain your information for as long as your account is active or as needed to provide you services. You can review or edit scanned data at any time through the Data Management section.',
  },
  {
    title: '5. Your Rights',
    body: 'You have the right to access, update, or delete your personal information. You can also choose what data you want to share with us.',
  },
  {
    title: '6. Cookies and Local Storage',
    body: 'We use local storage and similar technologies to remember your session, theme preference, and local study progress inside your browser.',
  },
  {
    title: '7. Changes to Policy',
    body: 'We may update this privacy policy from time to time. We will notify you of any significant changes through the app or via email.',
  },
];

export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="How Exam Blueprint collects, uses, and protects your data."
        actions={
          <Link to="/settings">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
        }
      />

      <Card padding="lg" className="space-y-6">
        <div className="flex items-center gap-3 border-b border-line pb-5 dark:border-line-dark">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink dark:text-ink-dark">Your privacy matters</h2>
            <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
              Last reviewed for Blueprint web &amp; mobile accounts.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              <h3 className="text-sm font-bold text-brand-600 dark:text-brand-400">
                {section.title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-line pt-4 dark:border-line-dark">
          <Link to="/settings">
            <Button fullWidth size="lg">
              I Understand
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
