import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Button, Card, PageHeader } from '../../components';
import { cn } from '../../utils';

const faqSections = [
  {
    title: 'Getting Started',
    items: [
      {
        q: 'How do I scan my syllabus?',
        a: 'Navigate to Syllabus Scanner and choose either camera scan or file upload option.',
      },
      {
        q: 'What file formats are supported?',
        a: 'Syllabus and past paper uploads support PDF, images (JPG, PNG, WebP, BMP, GIF), and plain text files (TXT, MD, CSV). Profile avatars support image files up to 5 MB.',
      },
      {
        q: 'How many papers can I analyze?',
        a: 'You need at least 2 papers to start analysis, but you can upload as many as needed.',
      },
    ],
  },
  {
    title: 'Features',
    items: [
      {
        q: 'What is Blueprint Generation?',
        a: 'It analyzes patterns from past papers and predicts important questions for your exam.',
      },
      {
        q: 'How accurate are the predictions?',
        a: 'Our analysis reviews historical patterns with high accuracy based on past trends.',
      },
      {
        q: 'Can I download my analysis?',
        a: 'Yes, you can export all analysis and blueprints as PDF from the generator and saved library.',
      },
    ],
  },
  {
    title: 'Account & Settings',
    items: [
      {
        q: 'How do I change my password?',
        a: 'Go to Settings → Security → Change Password.',
      },
      {
        q: 'How do I sign out of my account?',
        a: 'Go to Settings and click the Logout button at the bottom of the page.',
      },
    ],
  },
];

export function HelpCenterPage() {
  const [openKey, setOpenKey] = useState<string | null>('Getting Started-0');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Support"
        title="Help Center"
        description="Frequently asked questions about using Exam Blueprint."
        actions={
          <Link to="/settings">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
        }
      />

      {faqSections.map((section) => (
        <section key={section.title} className="space-y-2.5">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {section.title}
          </h2>
          <Card padding="none" className="divide-y divide-line overflow-hidden dark:divide-line-dark">
            {section.items.map((item, idx) => {
              const key = `${section.title}-${idx}`;
              const isOpen = openKey === key;
              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => setOpenKey(isOpen ? null : key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-brand-50/40 dark:text-ink-dark dark:hover:bg-brand-950/25"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
                        isOpen && 'rotate-180 text-brand-600 dark:text-brand-400'
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="animate-fade-in px-5 pb-4 text-sm leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        </section>
      ))}
    </div>
  );
}
