import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bot,
  History,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  PageHeader,
  Tabs,
  Textarea,
} from '../../components';
import { useToast } from '../../hooks';
import { getApiErrorMessage, mlService } from '../../services';

type MlMode = 'predict' | 'frequent' | 'important';

interface HistoryEntry {
  id: string;
  mode: MlMode;
  query: string;
  timestamp: string;
  status: 'success' | 'error';
  responseText: string;
}

const HISTORY_KEY = 'blueprint_ml_bridge_history';

function readHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeHistory(entries: HistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 20)));
}

function formatMlResponse(payload: unknown): string {
  if (typeof payload === 'string') return payload;
  if (!payload || typeof payload !== 'object') return String(payload);

  const obj = payload as Record<string, unknown>;
  if (typeof obj.prediction === 'string') {
    return `Predicted Topic / Class:\n${obj.prediction}`;
  }
  return JSON.stringify(payload, null, 2);
}

const modeLabels: Record<MlMode, { label: string; endpoint: string; placeholder: string }> = {
  predict: {
    label: 'Predict Question',
    endpoint: 'GET /api/predict.php?question=',
    placeholder: 'e.g., Explain normalization and BCNF in DBMS with an example.',
  },
  frequent: {
    label: 'Frequent Questions',
    endpoint: 'GET /api/frequent_questions.php?subject=',
    placeholder: 'e.g., Data Structures, DBMS, Operating Systems',
  },
  important: {
    label: 'Important Questions',
    endpoint: 'GET /api/important_questions.php?subject=',
    placeholder: 'e.g., Computer Networks, Software Engineering',
  },
};

export function MlInsightsPage() {
  const toast = useToast();
  const [mode, setMode] = useState<MlMode>('predict');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => readHistory());

  async function executeQuery(targetMode: MlMode, targetQuery: string) {
    const trimmed = targetQuery.trim();
    if (!trimmed) {
      toast.warning(
        targetMode === 'predict' ? 'Please enter a question.' : 'Please enter a subject name.'
      );
      return;
    }

    setLoading(true);
    setLastError(null);
    setLastResult(null);

    try {
      const data =
        targetMode === 'predict'
          ? await mlService.predictQuestion(trimmed)
          : targetMode === 'frequent'
            ? await mlService.getFrequentQuestions(trimmed)
            : await mlService.getImportantQuestions(trimmed);

      const formatted = formatMlResponse(data);
      setLastResult(formatted);

      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        mode: targetMode,
        query: trimmed,
        timestamp: new Date().toLocaleString(),
        status: 'success',
        responseText: formatted,
      };
      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 20);
        writeHistory(updated);
        return updated;
      });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setLastError(msg);
      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        mode: targetMode,
        query: trimmed,
        timestamp: new Date().toLocaleString(),
        status: 'error',
        responseText: msg,
      };
      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 20);
        writeHistory(updated);
        return updated;
      });
      toast.error(msg, 'ML Bridge Error');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void executeQuery(mode, query);
  }

  function clearHistory() {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
    toast.info('Local query history cleared.');
  }

  const activeMeta = modeLabels[mode];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="ML Service"
        title="Question Insights"
        description="Submit a question or subject to query the configured ML prediction and question-analysis service."
      />

      {/* Honest Service Status Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-bold">External ML Service Status</p>
          <p>
            This workspace queries the configured prediction service on port{' '}
            <code className="font-mono">8000</code>. Conversational chat and RAG are not configured
            on the server; start the ML API service to receive live predictions and topic rankings.
          </p>
        </div>
      </div>

      {/* Query Panel */}
      <Card padding="lg">
        <CardHeader className="flex-col sm:flex-row sm:items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              Query Existing ML Bridge
            </CardTitle>
            <CardDescription className="font-mono text-[11px]">{activeMeta.endpoint}</CardDescription>
          </div>
          <Tabs<MlMode>
            value={mode}
            onChange={(next) => {
              setMode(next);
              setLastError(null);
              setLastResult(null);
            }}
            options={[
              { id: 'predict', label: 'Predict' },
              { id: 'frequent', label: 'Frequent' },
              { id: 'important', label: 'Important' },
            ]}
          />
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'predict' ? (
              <Textarea
                label="Exam Question"
                rows={3}
                placeholder={activeMeta.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            ) : (
              <Input
                label="Subject Name"
                placeholder={activeMeta.placeholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {lastError && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<RefreshCw className="h-4 w-4" />}
                  onClick={() => executeQuery(mode, query)}
                  disabled={loading}
                >
                  Retry
                </Button>
              )}
              <Button type="submit" loading={loading} leftIcon={<Send className="h-4 w-4" />}>
                Submit Query
              </Button>
            </div>
          </form>

          {lastError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <p className="font-bold">Endpoint Error</p>
              <p className="mt-1 font-mono">{lastError}</p>
            </div>
          )}

          {lastResult && (
            <div className="mt-5 space-y-2">
              <Badge variant="success" dot>
                Response received from PHP backend
              </Badge>
              <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-surface-muted/60 p-4 font-mono text-xs text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/60 dark:text-ink-dark-secondary">
                {lastResult}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Client-side Query History */}
      <Card padding="lg">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Local Query History ({history.length})
            </CardTitle>
            <CardDescription>
              Stored in your browser only — no conversation history table exists in MySQL.
            </CardDescription>
          </div>
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={clearHistory}
            >
              Clear
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {history.length === 0 ? (
            <p className="text-center text-xs text-ink-muted dark:text-ink-dark-muted">
              No queries submitted yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-line bg-surface-muted/40 p-3.5 dark:border-line-dark dark:bg-surface-dark-muted/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={item.status === 'success' ? 'success' : 'danger'}>
                        {item.mode.toUpperCase()}
                      </Badge>
                      <span className="text-xs font-bold text-ink dark:text-ink-dark">
                        {item.query}
                      </span>
                    </div>
                    <span className="text-[11px] text-ink-muted dark:text-ink-dark-muted">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-ink-secondary dark:text-ink-dark-secondary">
                    {item.responseText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
