import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge, Button, Card } from '../components';

export function NotFoundPage() {
  return (
    <Card padding="lg" className="mx-auto max-w-md text-center">
      <Badge variant="brand">404 Error</Badge>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink dark:text-ink-dark">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-ink-muted dark:text-ink-dark-muted">
        The route you requested does not exist in Blueprint Web.
      </p>
      <div className="mt-6">
        <Link to="/dashboard">
          <Button size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </Card>
  );
}
