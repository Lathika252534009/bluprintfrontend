import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(): void {
    // Error UI is displayed to the user without leaking stack traces
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6 dark:bg-canvas-dark">
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-card dark:border-line-dark dark:bg-surface-dark">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-ink dark:text-ink-dark">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
              {this.state.message}
            </p>
            <div className="mt-6 flex justify-center gap-2.5">
              <Button
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={this.handleReload}
              >
                Reload Page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
