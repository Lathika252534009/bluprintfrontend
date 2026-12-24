import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Trash2, Upload } from 'lucide-react';
import { Button, Card, Dialog, PageHeader, Textarea } from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, uploadService } from '../../services';
import { cn, incrementLocalStat, setSyllabusLoaded } from '../../utils';
import { extractTextFromFile } from '../../utils/ocr';

export function UploadSyllabusPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [progressStatus, setProgressStatus] = useState('');
  const [progressPct, setProgressPct] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editedText, setEditedText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);

  function acceptFile(selected: File | undefined) {
    if (!selected) return;
    setFile(selected);
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 1) {
      toast.warning('Please select only one syllabus file.');
    }
    acceptFile(e.target.files?.[0]);
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 1) {
      toast.warning('Please drop only one syllabus file.');
    }
    acceptFile(e.dataTransfer.files[0]);
  }

  async function handleExtractAndPreview() {
    if (!file) {
      toast.warning('Please select a file first.');
      return;
    }
    setExtracting(true);
    setProgressPct(5);
    setProgressStatus('Preparing file...');
    try {
      const text = await extractTextFromFile(file, (status, pct) => {
        setProgressStatus(status);
        setProgressPct(pct);
      });
      setEditedText(text);
      setDialogOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to extract text.');
    } finally {
      setExtracting(false);
    }
  }

  async function handleUpload() {
    if (!file || !userId) return;
    const trimmed = editedText.trim();
    if (!trimmed) {
      toast.warning('Syllabus text cannot be empty. Please review or paste your syllabus text.');
      return;
    }

    setUploading(true);
    try {
      await uploadService.uploadSyllabus(file, trimmed, userId, (pct) => setUploadPct(pct));
      incrementLocalStat(userId, 'scanCount');
      setSyllabusLoaded(true, userId);
      setDialogOpen(false);
      toast.success('Syllabus uploaded successfully!', 'Uploaded');
      navigate('/scan');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Upload Failed');
    } finally {
      setUploading(false);
      setUploadPct(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Syllabus Scanner"
        title="Upload Syllabus File"
        description="Select a single PDF, image (JPG/PNG), or text file. We'll extract its text so you can edit before uploading."
        actions={
          <Link to="/scan">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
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
            Click to choose a file or drag &amp; drop here
          </p>
          <p className="mt-1 text-xs text-ink-muted dark:text-ink-dark-muted">
            Supports PDF, JPG, PNG, WebP, TXT (single file)
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*,.txt,.md,.csv"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        {file && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/50 px-4 py-3 dark:border-line-dark dark:bg-surface-dark-muted/50">
            <div className="flex min-w-0 items-center gap-3">
              <FileText className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">
                  {file.name}
                </p>
                <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFile(null)}
              disabled={extracting}
              aria-label="Remove file"
            >
              <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            </Button>
          </div>
        )}

        {extracting && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
              <span className="capitalize">{progressStatus}</span>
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

        <div className="flex justify-end gap-2.5">
          <Button
            size="lg"
            disabled={!file || extracting}
            loading={extracting}
            onClick={handleExtractAndPreview}
          >
            Extract Text &amp; Review
          </Button>
        </div>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={() => !uploading && setDialogOpen(false)}
        title="Edit Extracted Syllabus Text"
        description="Verify the extracted text before uploading it to your account."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={uploading}>
              {uploading && uploadPct !== null ? `Uploading (${uploadPct}%)` : 'Proceed Upload'}
            </Button>
          </>
        }
      >
        <Textarea
          rows={14}
          value={editedText}
          onChange={(e) => setEditedText(e.target.value)}
          placeholder="If OCR missed any text, paste or type your syllabus here..."
          className="font-mono text-xs"
        />
      </Dialog>
    </div>
  );
}
