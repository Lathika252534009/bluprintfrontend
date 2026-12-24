import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, ExternalLink, FileText } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  PageHeader,
  Skeleton,
  Tabs,
} from '../../components';
import { useToast } from '../../hooks';
import { blueprintService, getApiErrorMessage } from '../../services';
import { downloadBlueprintPdf } from '../../utils/pdf';

type BlueprintTab = 'frequency' | 'important' | 'predicted';

interface ViewerState {
  title?: string;
  frequency?: string;
  important?: string;
  predicted?: string;
  fileUrl?: string | null;
  savedAt?: string;
  isPdf?: boolean;
}

export function BlueprintViewerPage() {
  const { id } = useParams();
  const location = useLocation();
  const routeState = (location.state as ViewerState | null) ?? null;
  const toast = useToast();

  const [tab, setTab] = useState<BlueprintTab>('frequency');
  const [loading, setLoading] = useState(!routeState);
  const [data, setData] = useState<ViewerState | null>(routeState);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (routeState || !id || id.startsWith('pdf-')) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const bp = await blueprintService.getBlueprintById(id!);
        if (!active) return;
        setData({
          title: bp.title,
          frequency: bp.frequency ?? 'No frequency data available.',
          important: bp.important ?? 'No important topics available.',
          predicted: bp.predicted ?? 'No predicted questions available.',
          savedAt: bp.created_at,
        });
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err), 'Failed to load blueprint');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, routeState, toast]);

  const content = data
    ? tab === 'frequency'
      ? data.frequency || 'No frequency data available.'
      : tab === 'important'
        ? data.important || 'No important topics available.'
        : data.predicted || 'No predicted questions available.'
    : '';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success('Section copied to clipboard.');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.warning('Could not copy automatically.');
    }
  }

  async function handleDownload() {
    if (!data) return;
    try {
      await downloadBlueprintPdf({
        title: data.title || 'Exam Blueprint',
        frequency: data.frequency || '',
        important: data.important || '',
        predicted: data.predicted || '',
      });
      toast.success('PDF downloaded successfully.', 'Exported');
    } catch {
      toast.error('Could not generate PDF.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-10 w-64 max-w-full" />
        <Card padding="lg">
          <div className="space-y-3">
            <Skeleton className="h-10 w-72 max-w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="Blueprint not found"
          description="Open a saved PDF or blueprint from your Saved Library."
          action={
            <Link to="/saved">
              <Button size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Saved Library
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow={data.isPdf ? 'Saved Blueprint PDF' : 'Blueprint Viewer'}
        title={data.title || 'Exam Blueprint'}
        description={data.savedAt ? `Saved on ${data.savedAt}` : 'Review frequency, important, and predicted sections.'}
        actions={
          <>
            <Link to="/saved">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back
              </Button>
            </Link>
            {data.fileUrl && (
              <a href={data.fileUrl} target="_blank" rel="noreferrer">
                <Button variant="soft" size="sm" leftIcon={<ExternalLink className="h-4 w-4" />}>
                  Original PDF
                </Button>
              </a>
            )}
            <Button size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={handleDownload}>
              Download PDF
            </Button>
          </>
        }
      />

      <Card padding="lg">
        <CardHeader className="flex-col sm:flex-row sm:items-center">
          <Tabs<BlueprintTab>
            value={tab}
            onChange={(next) => {
              setTab(next);
              setCopied(false);
            }}
            options={[
              { id: 'frequency', label: 'Frequency' },
              { id: 'important', label: 'Important' },
              { id: 'predicted', label: 'Predicted' },
            ]}
          />
          <div className="flex items-center gap-2">
            <Badge variant="brand">Read-Only</Badge>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              onClick={handleCopy}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <pre className="max-h-[65vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-muted/45 p-5 font-sans text-sm leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/45 dark:text-ink-dark-secondary">
            {content}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
