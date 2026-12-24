import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Heart } from 'lucide-react';
import { BrandLogo, Button, Card, PageHeader } from '../../components';

const features = [
  'Smart syllabus scanning with OCR technology',
  'Advanced past paper pattern analysis',
  'Automated exam question prediction',
  'Comprehensive frequency analysis',
  'Topic-wise important questions & PDF export',
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Support"
        title="About Blueprint"
        description="Your exam preparation companion — now on desktop, tablet, and mobile web."
        actions={
          <Link to="/settings">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
        }
      />

      <Card padding="lg" className="space-y-5">
        <BrandLogo />
        <p className="text-sm leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
          Exam Blueprint is your ultimate exam preparation companion. We help students analyze past
          papers, scan syllabi, and generate intelligent blueprints to predict important questions
          and focus their study efforts effectively.
        </p>
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-accent-600 dark:text-pink-400">
          <Heart className="h-4 w-4" />
          Made with care for students worldwide
        </p>
      </Card>

      <Card padding="lg">
        <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Key Features
        </h2>
        <ul className="mt-4 space-y-3">
          {features.map((feat) => (
            <li
              key={feat}
              className="flex items-center gap-3 text-sm text-ink-secondary dark:text-ink-dark-secondary"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
