import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText, Pencil, RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  Dialog,
  EmptyState,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSkeleton,
  Tabs,
  Textarea,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, scanService, uploadService } from '../../services';
import type { PastPaperRecord, ScannedText, SyllabusRecord } from '../../types';
import { resolveUploadUrl } from '../../utils';

type DataTab = 'scans' | 'syllabi' | 'papers';

export function DataManagementPage() {
  const { userId } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState<DataTab>('scans');
  const [scans, setScans] = useState<ScannedText[]>([]);
  const [syllabi, setSyllabi] = useState<SyllabusRecord[]>([]);
  const [papers, setPapers] = useState<PastPaperRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<ScannedText | null>(null);
  const [draftContent, setDraftContent] = useState('');
  const [saving, setSaving] = useState(false);

  const [preview, setPreview] = useState<{ title: string; content: string; fileUrl?: string | null } | null>(null);

  const loadAll = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const [sRes, syRes, pRes] = await Promise.allSettled([
      scanService.getScannedTexts(userId),
      uploadService.getSyllabi(userId),
      uploadService.getPastPapers(userId),
    ]);

    const failed: string[] = [];
    if (sRes.status === 'fulfilled') setScans(sRes.value);
    else failed.push(`Scans: ${getApiErrorMessage(sRes.reason)}`);

    if (syRes.status === 'fulfilled') setSyllabi(syRes.value);
    else failed.push(`Syllabi: ${getApiErrorMessage(syRes.reason)}`);

    if (pRes.status === 'fulfilled') setPapers(pRes.value);
    else failed.push(`Past papers: ${getApiErrorMessage(pRes.reason)}`);

    if (failed.length > 0) {
      toast.error(failed.join(' | '), 'Partial Load Error');
    }
    setLoading(false);
  }, [userId, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function openEdit(item: ScannedText) {
    setEditing(item);
    setDraftContent(item.content);
  }

  async function handleSaveEdit() {
    if (!editing || !userId) return;
    const trimmed = draftContent.trim();
    if (!trimmed) {
      toast.warning('Scanned text cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      await scanService.editScannedText(editing.id, trimmed, userId);
      setScans((prev) =>
        prev.map((row) => (row.id === editing.id ? { ...row, content: trimmed } : row))
      );
      setEditing(null);
      toast.success('Scanned text updated.', 'Saved');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Update Failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        eyebrow="Security & Data"
        title="Data Management"
        description="Inspect uploaded syllabi, past papers, and edit camera-scanned OCR texts."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadAll}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/settings">
              <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back
              </Button>
            </Link>
          </>
        }
      />

      <Tabs<DataTab>
        value={tab}
        onChange={setTab}
        options={[
          { id: 'scans', label: 'Camera Scans', badge: scans.length },
          { id: 'syllabi', label: 'Syllabi', badge: syllabi.length },
          { id: 'papers', label: 'Past Papers', badge: papers.length },
        ]}
      />

      {loading ? (
        tab === 'scans' ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <TableSkeleton rows={4} />
        )
      ) : tab === 'scans' ? (
        scans.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No scanned texts found"
            description="Text extracted using the Syllabus Camera Scanner will appear here for editing."
            action={
              <Link to="/scan/camera">
                <Button size="sm">Open Camera Scanner</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {scans.map((item, idx) => (
              <Card key={item.id}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={idx === 0 ? 'brand' : 'neutral'}>
                      {idx === 0 ? 'Most Recent' : `Scan #${item.id}`}
                    </Badge>
                    <span className="text-xs text-ink-muted dark:text-ink-dark-muted">
                      {item.created_at}
                    </span>
                  </div>
                  <Button
                    variant="soft"
                    size="sm"
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => openEdit(item)}
                  >
                    Edit Text
                  </Button>
                </div>
                <p className="mt-3 whitespace-pre-wrap rounded-xl border border-line bg-surface-muted/50 p-4 font-mono text-xs leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/50 dark:text-ink-dark-secondary">
                  {item.content}
                </p>
              </Card>
            ))}
          </div>
        )
      ) : tab === 'syllabi' ? (
        syllabi.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No syllabus files uploaded"
            description="Upload a syllabus PDF or image from the Syllabus Scanner."
            action={
              <Link to="/scan/upload">
                <Button size="sm">Upload Syllabus</Button>
              </Link>
            }
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>File Name</TableHeaderCell>
                  <TableHeaderCell>Uploaded</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {syllabi.map((sy) => {
                  const fileUrl = resolveUploadUrl(sy.file_path);
                  return (
                    <TableRow key={sy.id}>
                      <TableCell className="font-semibold text-ink dark:text-ink-dark">
                        {sy.file_name}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                        {sy.uploaded_at}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() =>
                              setPreview({
                                title: sy.file_name,
                                content: sy.syllabus_text || 'No text saved.',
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
        )
      ) : papers.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="No past papers uploaded"
          description="Upload at least 2 past papers from the Analyze Past Papers page."
          action={
            <Link to="/analyze">
              <Button size="sm">Analyze Past Papers</Button>
            </Link>
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>File Name</TableHeaderCell>
                <TableHeaderCell>Uploaded</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {papers.map((p) => {
                const fileUrl = resolveUploadUrl(p.file_path);
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-semibold text-ink dark:text-ink-dark">
                      {p.file_name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                      {p.uploaded_at}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          variant="soft"
                          size="sm"
                          onClick={() =>
                            setPreview({
                              title: p.file_name,
                              content: p.ocr_text || 'No text stored for this attachment.',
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

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Scanned Text"
        description="Update the OCR content and save it back to the database."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} loading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        <Textarea
          aria-label="Scanned text content"
          rows={10}
          value={draftContent}
          onChange={(e) => setDraftContent(e.target.value)}
          className="font-mono text-xs"
        />
      </Dialog>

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
                  Open File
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
