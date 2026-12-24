import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Loader2,
  RefreshCw,
} from 'lucide-react';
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
import { useAuth, useToast } from '../../hooks';
import { blueprintService, getApiErrorMessage } from '../../services';
import { incrementLocalStat } from '../../utils';
import { createBlueprintPdf } from '../../utils/pdf';

type BlueprintTab = 'frequency' | 'important' | 'predicted';

export function GenerateBlueprintPage() {
  const { userId } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<BlueprintTab>('frequency');
  const [generating, setGenerating] = useState(false);
  const [savingPdf, setSavingPdf] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pastPapersUsed, setPastPapersUsed] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [frequency, setFrequency] = useState('');
  const [important, setImportant] = useState('');
  const [predicted, setPredicted] = useState('');
  const [hasGenerated, setHasGenerated] = useState(false);
  const didAutoRunRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const runGeneration = useCallback(async () => {
    if (!userId) return;
    setGenerating(true);
    setErrorMsg(null);
    try {
      const result = await blueprintService.generateBlueprint(userId);
      setFrequency(result.data.frequency || 'No frequency data.');
      setImportant(result.data.important || 'No important topics.');
      setPredicted(result.data.predicted || 'No predicted questions.');
      setPastPapersUsed(result.pastPapersUsed);
      setHasGenerated(true);
      incrementLocalStat(userId, 'blueprintCount');
      toast.success('Blueprint generated and saved.', 'Ready');
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setErrorMsg(msg);
      toast.error(msg, 'Generation Failed');
    } finally {
      setGenerating(false);
    }
  }, [userId, toast]);

  useEffect(() => {
    // Prevent React StrictMode double-mount from inserting duplicate blueprint rows in MySQL
    if (didAutoRunRef.current || !userId) return;
    didAutoRunRef.current = true;
    void runGeneration();
  }, [userId, runGeneration]);

  const currentContent =
    activeTab === 'frequency' ? frequency : activeTab === 'important' ? important : predicted;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(currentContent);
      setCopied(true);
      toast.success('Section copied to clipboard.');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.warning('Could not copy automatically.');
    }
  }

  async function handleExportAndSavePdf() {
    if (!userId || !hasGenerated) return;
    setSavingPdf(true);
    try {
      const { blob, fileName, doc } = await createBlueprintPdf({
        title: 'Generated Blueprint PDF',
        frequency,
        important,
        predicted,
      });

      doc.save(fileName);

      await blueprintService.uploadGeneratedPdf(
        {
          title: 'Generated Blueprint PDF',
          frequency,
          important,
          predicted,
          file: blob,
          fileName,
        },
        userId,
        (percent) => setUploadProgress(percent)
      );

      toast.success('PDF downloaded and saved to your Library.', 'Saved');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'PDF Upload Failed');
    } finally {
      setSavingPdf(false);
      setUploadProgress(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Step 3 • Predict"
        title="Exam Blueprint Generator"
        description="Structured frequency, important, and predicted question analysis generated from your latest syllabus and past papers."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={runGeneration}
              loading={generating}
            >
              Regenerate
            </Button>
            <Button
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleExportAndSavePdf}
              disabled={!hasGenerated || generating}
              loading={savingPdf}
            >
              {savingPdf && uploadProgress !== null
                ? `Saving (${uploadProgress}%)`
                : 'Export & Save PDF'}
            </Button>
          </>
        }
      />

      {generating ? (
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-brand-600 dark:text-brand-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing your syllabus and past papers…</span>
          </div>
          <Skeleton className="h-10 w-72 max-w-full" />
          <div className="space-y-2.5 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </Card>
      ) : errorMsg && !hasGenerated ? (
        <EmptyState
          icon={<AlertCircle className="h-5 w-5" />}
          title="Could not generate blueprint"
          description={errorMsg}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link to="/scan">
                <Button variant="secondary" size="sm">
                  Upload Syllabus
                </Button>
              </Link>
              <Link to="/analyze">
                <Button size="sm">Analyze Past Papers</Button>
              </Link>
            </div>
          }
        />
      ) : (
        <Card padding="lg">
          <CardHeader className="flex-col sm:flex-row sm:items-center">
            <Tabs<BlueprintTab>
              value={activeTab}
              onChange={(next) => {
                setActiveTab(next);
                setCopied(false);
              }}
              options={[
                { id: 'frequency', label: 'Frequency Analysis' },
                { id: 'important', label: 'Important' },
                { id: 'predicted', label: 'Predicted' },
              ]}
            />
            <div className="flex flex-wrap items-center gap-2">
              {pastPapersUsed !== null && (
                <Badge variant="success" dot>
                  {pastPapersUsed} paper set analyzed
                </Badge>
              )}
              <Button
                variant="secondary"
                size="sm"
                leftIcon={copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                onClick={handleCopy}
              >
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Link to="/saved">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<BookmarkCheck className="h-4 w-4" />}
                >
                  Library
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent>
            <pre className="max-h-[62vh] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-muted/45 p-5 font-sans text-sm leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/45 dark:text-ink-dark-secondary">
              {currentContent}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
