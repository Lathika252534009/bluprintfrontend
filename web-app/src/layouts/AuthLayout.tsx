import { Link, Outlet } from 'react-router-dom';
import { CheckCircle2, FileSearch, Sparkles, Camera } from 'lucide-react';
import { BrandLogo, ToastContainer } from '../components';

const highlights = [
  { icon: Camera, text: 'Scan syllabi directly from camera or file upload' },
  { icon: FileSearch, text: 'Analyze multiple past question papers together' },
  { icon: Sparkles, text: 'Generate frequency, important & predicted blueprints' },
  { icon: CheckCircle2, text: 'Save PDFs, plan study hours & join the forum' },
];

export function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-canvas dark:bg-canvas-dark">
      {/* Desktop branding panel */}
      <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden border-r border-line bg-surface p-10 lg:flex dark:border-line-dark dark:bg-surface-dark">
        <Link to="/">
          <BrandLogo />
        </Link>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800/70 dark:bg-brand-950/60 dark:text-brand-300">
            Exam Preparation Workspace
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-ink dark:text-ink-dark">
            Prepare smarter with structured exam blueprints.
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
            Built directly around your existing Blueprint workflow — scan syllabi, compare past
            papers, predict high-value topics, and keep your entire study plan in one calm
            workspace.
          </p>

          <ul className="space-y-3 pt-2">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-ink-secondary dark:text-ink-dark-secondary">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
          Blueprint &middot; Scan. Analyze. Predict.
        </p>
      </aside>

      {/* Form column */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden">
          <Link to="/">
            <BrandLogo />
          </Link>
        </div>
        <div className="animate-scale-in w-full max-w-md rounded-2xl border border-line bg-surface p-7 shadow-card sm:p-8 dark:border-line-dark dark:bg-surface-dark">
          <Outlet />
        </div>
      </main>

      <ToastContainer />
    </div>
  );
}
