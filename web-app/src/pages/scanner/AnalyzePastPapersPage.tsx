import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  Eye,
  FileText,
  RefreshCw,
  Trash2,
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
  Textarea,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, uploadService } from '../../services';
import type { PastPaperRecord } from '../../types';
import { cn, resolveUploadUrl, setLastPastPaperText } from '../../utils';
import { extractTextFromFile, isLikelyEnglish } from '../../utils/ocr';

export function AnalyzePastPapersPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [combinedText, setCombinedText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');

  // Existing uploaded past papers from MySQL
  const [existingPapers, setExistingPapers] = useState<PastPaperRecord[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [previewPaper, setPreviewPaper] = useState<PastPaperRecord | null>(null);

  const loadExistingPapers = useCallback(async () => {
    if (!userId) return;
    setLoadingPapers(true);
    try {
      const data = await uploadService.getPastPapers(userId);
      setExistingPapers(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load past papers');
    } finally {
      setLoadingPapers(false);
    }
  }, [userId, toast]);

  useEffect(() => {
    loadExistingPapers();
  }, [loadExistingPapers]);

  function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const unique = incoming.filter((f) => !existingNames.has(`${f.name}-${f.size}`));
      return [...prev, ...unique];
    });
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    addFiles(e.target.files);
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleAnalyzePreview() {
    if (files.length < 2) {
      toast.warning('Please select at least two past papers.', 'Minimum 2 Files');
      return;
    }

    setExtracting(true);
    setProgressPct(2);

    try {
      const sections: string[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const f = files[i];
        setStatusMsg(`Extracting ${f.name} (${i + 1}/${files.length})...`);
        const text = await extractTextFromFile(f, (s, p) => {
          const base = (i / files.length) * 100;
          const scaled = Math.min(99, Math.round(base + p / files.length));
          setProgressPct(scaled);
          setStatusMsg(`${f.name}: ${s}`);
        });
        sections.push(`====== ${f.name} ======\n${text}`);
      }
      setCombinedText(sections.join('\n\n'));
      setDialogOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Text extraction failed.');
    } finally {
      setExtracting(false);
      setProgressPct(0);
      setStatusMsg('');
    }
  }

  async function handleProceedUpload() {
    if (!userId) return;
    const cleaned = combinedText.trim();
    const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

    if (cleaned.length < 50 || wordCount < 10) {
      toast.warning('Document does not contain enough text (min. 50 chars & 10 words).');
      return;
    }
    if (!isLikelyEnglish(cleaned)) {
      toast.warning('Only English documents are allowed.');
      return;
    }

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i += 1) {
        setUploadStatus(`Uploading file ${i + 1} of ${files.length}...`);
        await uploadService.uploadPastPaper(files[i], i === 0 ? combinedText : '', userId);
      }

      setLastPastPaperText(combinedText, userId);
      setDialogOpen(false);
      setFiles([]);
      await loadExistingPapers();
      toast.success('Past papers uploaded! Ready to generate your blueprint.', 'Upload Complete');
      navigate('/blueprint/generate');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Upload Failed');
    } finally {
      setUploading(false);
      setUploadStatus('');
    }
  }

  const readyToAnalyze = files.length >= 2;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Step 2 • Analyze"
        title="Analyze Past Papers"
        description="Select at least two previous question papers (PDF, JPG, or PNG) to extract and analyze recurring patterns."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadExistingPapers}
              disabled={loadingPapers}
            >
              Refresh
            </Button>
            <Link to="/blueprint/generate">
              <Button variant="soft" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Generate Blueprint
              </Button>
            </Link>
          </>
        }
      />

      <Card padding="lg" className="space-y-5">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors',
            dragging
              ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/40'
              : 'border-line-strong bg-surface-muted/40 hover:border-brand-400 hover:bg-brand-50/30 dark:border-line-dark-strong dark:bg-surface-dark-muted/40'
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm font-bold text-ink dark:text-ink-dark">
            Click to select past papers or drag &amp; drop
          </p>
          <p className="mt-1 text-xs text-ink-muted dark:text-ink-dark-muted">
            PDF, JPG, or PNG &middot; Select 2 or more files
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,image/jpeg,image/png,.txt"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Selected Files ({files.length})
            </span>
            <Badge variant={readyToAnalyze ? 'success' : 'warning'} dot>
              {readyToAnalyze ? 'Ready to analyze' : 'Need at least 2 files'}
            </Badge>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/50 px-4 py-2.5 dark:border-line-dark dark:bg-surface-dark-muted/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">
                        {f.name}
                      </p>
                      <p className="text-[11px] text-ink-muted dark:text-ink-dark-muted">
                        {(f.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(idx)}
                    disabled={extracting}
                    aria-label={`Remove ${f.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {extracting && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
              <span className="truncate pr-2">{statusMsg}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-surface-dark-muted">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-between gap-2.5">
          {files.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={() => setFiles([])} disabled={extracting}>
              Clear All
            </Button>
          ) : (
            <span />
          )}
          <Button
            size="lg"
            disabled={!readyToAnalyze || extracting}
            loading={extracting}
            onClick={handleAnalyzePreview}
          >
            Extract &amp; Review Text
          </Button>
        </div>
      </Card>

      {/* Live Uploaded Past Papers from MySQL */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Uploaded Past Papers ({existingPapers.length})
        </h2>

        {loadingPapers ? (
          <TableSkeleton rows={3} />
        ) : existingPapers.length === 0 ? (
          <Card className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
            No past papers uploaded yet.
          </Card>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>File Name</TableHeaderCell>
                  <TableHeaderCell>Uploaded</TableHeaderCell>
                  <TableHeaderCell>OCR Text</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {existingPapers.map((paper) => {
                  const fileUrl = resolveUploadUrl(paper.file_path);
                  const hasText = Boolean((paper.ocr_text || '').trim());
                  return (
                    <TableRow key={paper.id}>
                      <TableCell className="font-semibold text-ink dark:text-ink-dark">
                        <span className="inline-flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-indigo-500" />
                          <span className="max-w-[260px] truncate">{paper.file_name}</span>
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                        {paper.uploaded_at}
                      </TableCell>
                      <TableCell>
                        <Badge variant={hasText ? 'success' : 'neutral'}>
                          {hasText ? `${paper.ocr_text.length} chars` : 'Attached file'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="soft"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setPreviewPaper(paper)}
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

      <Dialog
        open={dialogOpen}
        onClose={() => !uploading && setDialogOpen(false)}
        title="Edit Extracted Past Paper Text"
        description="English-only text (min. 50 chars & 10 words). Edit as needed before uploading."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleProceedUpload} loading={uploading}>
              {uploading && uploadStatus ? uploadStatus : 'Proceed Upload'}
            </Button>
          </>
        }
      >
        <Textarea
          rows={15}
          value={combinedText}
          onChange={(e) => setCombinedText(e.target.value)}
          className="font-mono text-xs"
        />
      </Dialog>

      <Dialog
        open={Boolean(previewPaper)}
        onClose={() => setPreviewPaper(null)}
        title={previewPaper?.file_name}
        description={previewPaper ? `Uploaded on ${previewPaper.uploaded_at}` : undefined}
        size="lg"
        footer={
          <>
            {previewPaper?.file_path && (
              <a href={resolveUploadUrl(previewPaper.file_path) || '#'} target="_blank" rel="noreferrer">
                <Button variant="soft" leftIcon={<ExternalLink className="h-4 w-4" />}>
                  Open Original File
                </Button>
              </a>
            )}
            <Button onClick={() => setPreviewPaper(null)}>Close</Button>
          </>
        }
      >
        <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-surface-muted/50 p-4 font-mono text-xs leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/50 dark:text-ink-dark-secondary">
          {previewPaper?.ocr_text || 'No extracted text stored for this attachment.'}
        </pre>
      </Dialog>
    </div>
  );
}
