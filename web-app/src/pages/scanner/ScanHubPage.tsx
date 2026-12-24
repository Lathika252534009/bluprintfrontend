import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeleton,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, scanService, uploadService } from '../../services';
import type { ScannedText, SyllabusRecord } from '../../types';
import { isSyllabusLoaded, resolveUploadUrl, setSyllabusLoaded } from '../../utils';

export function ScanHubPage() {
  const { userId } = useAuth();
  const toast = useToast();
  const [loaded, setLoaded] = useState(() => isSyllabusLoaded(userId));

  const [loading, setLoading] = useState(true);
  const [syllabi, setSyllabi] = useState<SyllabusRecord[]>([]);
  const [scans, setScans] = useState<ScannedText[]>([]);
  const [preview, setPreview] = useState<{ title: string; content: string; fileUrl?: string | null } | null>(null);

  const loadRecords = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [sylData, scanData] = await Promise.all([
        uploadService.getSyllabi(userId),
        scanService.getScannedTexts(userId),
      ]);
      setSyllabi(sylData);
      setScans(scanData);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load syllabus records');
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function handleResetState() {
    setSyllabusLoaded(false, userId);
    setLoaded(false);
    toast.info('Syllabus scanner unlocked. You can scan or upload a new syllabus.');
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Step 1 • Scan"
        title="Syllabus Scanner"
        description="Capture a printed syllabus using your webcam or upload a syllabus PDF or image for OCR text extraction."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadRecords}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/analyze">
              <Button variant="soft" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Next: Past Papers
              </Button>
            </Link>
          </>
        }
      />

      {loaded && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:flex-row sm:items-center dark:border-emerald-800/60 dark:bg-emerald-950/40">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                Syllabus Loaded
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                A syllabus has already been scanned or uploaded. Clear it to scan a new one, or
                continue to analyze past papers.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={handleResetState}
          >
            Load New Syllabus
          </Button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Card
          interactive={!loaded}
          className={loaded ? 'pointer-events-none opacity-55' : 'flex flex-col justify-between'}
          padding="lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
                <Camera className="h-6 w-6" />
              </div>
              <Badge variant="brand">Camera OCR</Badge>
            </div>
            <h2 className="mt-5 text-lg font-bold text-ink dark:text-ink-dark">Scan with Camera</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
              Frame your printed syllabus using your device webcam, capture a snapshot, review OCR
              text, and save directly to your account.
            </p>
          </div>
          <div className="mt-6">
            <Link to="/scan/camera">
              <Button fullWidth disabled={loaded} rightIcon={<ArrowRight className="h-4 w-4" />}>
                Open Camera Scanner
              </Button>
            </Link>
          </div>
        </Card>

        <Card
          interactive={!loaded}
          className={loaded ? 'pointer-events-none opacity-55' : 'flex flex-col justify-between'}
          padding="lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-pink-950/50 dark:text-pink-300">
                <Upload className="h-6 w-6" />
              </div>
              <Badge variant="accent">PDF / Image</Badge>
            </div>
            <h2 className="mt-5 text-lg font-bold text-ink dark:text-ink-dark">Upload File</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
              Upload a single syllabus PDF, JPG, PNG, or text file. We extract the text in your
              browser so you can review and edit before uploading.
            </p>
          </div>
          <div className="mt-6">
            <Link to="/scan/upload">
              <Button
                variant="secondary"
                fullWidth
                disabled={loaded}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Upload Syllabus File
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Real Uploaded Syllabi from MySQL */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Uploaded Syllabi ({syllabi.length})
          </h2>
        </div>

        {loading ? (
          <TableSkeleton rows={3} />
        ) : syllabi.length === 0 ? (
          <Card className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
            No syllabus files uploaded yet.
          </Card>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>File Name</TableHeaderCell>
                  <TableHeaderCell>Uploaded</TableHeaderCell>
                  <TableHeaderCell>Text Length</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {syllabi.map((item) => {
                  const fileUrl = resolveUploadUrl(item.file_path);
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-semibold text-ink dark:text-ink-dark">
                        <span className="inline-flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                          <span className="max-w-[260px] truncate">{item.file_name}</span>
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                        {item.uploaded_at}
                      </TableCell>
                      <TableCell className="text-xs">
                        {(item.syllabus_text || '').length} chars
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="soft"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() =>
                              setPreview({
                                title: item.file_name,
                                content: item.syllabus_text || 'No text saved.',
                                fileUrl,
                              })
                            }
                          >
                            Preview
                          </Button>
                          {fileUrl && (
                            <a href={fileUrl} target="_blank" rel="noreferrer">
                              <Button variant="ghost" size="icon" aria-label="Open file">
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            </a>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </section>

      {/* Recent Camera Scans */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Recent Camera Scans ({scans.length})
          </h2>
          <Link
            to="/settings/data-management"
            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Edit in Data Management &rarr;
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={2} />
        ) : scans.length === 0 ? (
          <Card className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
            No camera OCR scans recorded yet.
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {scans.slice(0, 4).map((sc) => (
              <Card key={sc.id} padding="sm" className="flex flex-col justify-between gap-2">
                <p className="line-clamp-3 whitespace-pre-wrap font-mono text-xs text-ink-secondary dark:text-ink-dark-secondary">
                  {sc.content}
                </p>
                <div className="flex items-center justify-between border-t border-line pt-2 text-[11px] text-ink-muted dark:border-line-dark dark:text-ink-dark-muted">
                  <span>{sc.created_at}</span>
                  <button
                    type="button"
                    className="font-bold text-brand-600 hover:underline dark:text-brand-400"
                    onClick={() =>
                      setPreview({ title: `Camera Scan #${sc.id}`, content: sc.content })
                    }
                  >
                    Read more
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.title}
        size="lg"
        footer={
          <>
            {preview?.fileUrl && (
              <a href={preview.fileUrl} target="_blank" rel="noreferrer">
                <Button variant="soft" leftIcon={<ExternalLink className="h-4 w-4" />}>
                  Open Original File
                </Button>
              </a>
            )}
            <Button onClick={() => setPreview(null)}>Close</Button>
          </>
        }
      >
        <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-surface-muted/50 p-4 font-mono text-xs leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/50 dark:text-ink-dark-secondary">
          {preview?.content}
        </pre>
      </Dialog>
    </div>
  );
}
