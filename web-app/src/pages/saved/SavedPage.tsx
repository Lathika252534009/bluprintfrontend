import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Input,
  PageHeader,
  Tabs,
} from '../../components';
import { useAuth, useDebounce, useToast } from '../../hooks';
import { getApiErrorMessage, savedService, uploadService } from '../../services';
import type { PastPaperRecord, SavedItemRecord } from '../../types';
import { resolveUploadUrl } from '../../utils';

type TypeFilter = 'all' | 'pdf' | 'blueprint' | 'paper';

function typeBadgeVariant(type: string) {
  switch (type.toLowerCase()) {
    case 'pdf':
      return 'accent' as const;
    case 'blueprint':
      return 'brand' as const;
    default:
      return 'neutral' as const;
  }
}

export function SavedPage() {
  const { userId } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [items, setItems] = useState<SavedItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);
  const [deleteTarget, setDeleteTarget] = useState<SavedItemRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Real past paper preview modal (uses existing GET /api/past_papers.php)
  const [paperPreview, setPaperPreview] = useState<PastPaperRecord | null>(null);

  const loadSaved = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await savedService.getSavedItems(userId);
      setItems(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load saved items');
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const counts = useMemo(() => {
    const c = { all: items.length, pdf: 0, blueprint: 0, paper: 0 };
    items.forEach((it) => {
      const k = (it.item_type || '').toLowerCase();
      if (k === 'pdf') c.pdf += 1;
      else if (k === 'blueprint') c.blueprint += 1;
      else if (k === 'paper') c.paper += 1;
    });
    return c;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return items.filter((item) => {
      const kind = (item.item_type || '').toLowerCase();
      if (filter !== 'all' && kind !== filter) return false;
      if (!q) return true;
      return (
        (item.item_title || '').toLowerCase().includes(q) ||
        kind.includes(q) ||
        (item.saved_at || '').toLowerCase().includes(q)
      );
    });
  }, [items, filter, debouncedQuery]);

  async function handleOpenItem(item: SavedItemRecord) {
    const kind = (item.item_type || '').toLowerCase();
    if (kind === 'blueprint') {
      navigate(`/blueprint/${item.item_id}`);
      return;
    }
    if (kind === 'pdf') {
      navigate(`/blueprint/pdf-${item.item_id}`, {
        state: {
          title: item.item_title || 'Generated Blueprint PDF',
          frequency: item.frequency || '',
          important: item.important || '',
          predicted: item.predicted || '',
          fileUrl: item.file_url,
          savedAt: item.saved_at,
          isPdf: true,
        },
      });
      return;
    }
    // Load real past paper details from GET /api/past_papers.php
    try {
      const papers = await uploadService.getPastPapers(userId ?? undefined);
      const match = papers.find((p) => Number(p.id) === Number(item.item_id));
      if (match) {
        setPaperPreview(match);
      } else {
        toast.warning('Past paper record could not be found.');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to open past paper');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await savedService.unsaveItem(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Removed from Saved Library.', 'Removed');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to remove item');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Library"
        title="Saved Blueprints & PDFs"
        description="Search, filter, preview, download, and manage your saved blueprints, PDFs, and past papers."
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={loadSaved}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs<TypeFilter>
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: 'All', badge: counts.all },
            { id: 'pdf', label: 'PDFs', badge: counts.pdf },
            { id: 'blueprint', label: 'Blueprints', badge: counts.blueprint },
            { id: 'paper', label: 'Papers', badge: counts.paper },
          ]}
        />
        <div className="w-full md:w-72">
          <Input
            placeholder="Search saved items..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Search saved items"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="h-5 w-5" />}
          title={query || filter !== 'all' ? 'No matching saved items' : 'No saved items yet'}
          description={
            query || filter !== 'all'
              ? 'Try changing the filter or clearing your search query.'
              : 'Generate a blueprint and save its PDF to keep it organized in your library.'
          }
          action={
            <Link to="/blueprint/generate">
              <Button size="sm">Generate Blueprint</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const kind = (item.item_type || '').toLowerCase();
            return (
              <Card key={item.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-300">
                      {kind === 'pdf' ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <Layers className="h-5 w-5" />
                      )}
                    </div>
                    <Badge variant={typeBadgeVariant(kind)}>{kind.toUpperCase()}</Badge>
                  </div>

                  <h2 className="mt-4 line-clamp-2 text-base font-bold text-ink dark:text-ink-dark">
                    {item.item_title || `Saved ${kind} #${item.item_id}`}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted dark:text-ink-dark-muted">
                    Saved on: {item.saved_at}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5 dark:border-line-dark">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="soft"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => handleOpenItem(item)}
                    >
                      Open
                    </Button>
                    {item.file_url && (
                      <a href={item.file_url} target="_blank" rel="noreferrer">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Open PDF file"
                          title="Open PDF in new tab"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Remove saved item"
                    title="Remove from Saved"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remove saved item?"
        description={`Remove "${deleteTarget?.item_title || 'this item'}" from your Saved Library?`}
        confirmLabel="Remove"
        danger
        loading={deleting}
      />

      <Dialog
        open={Boolean(paperPreview)}
        onClose={() => setPaperPreview(null)}
        title={paperPreview?.file_name}
        description={paperPreview ? `Uploaded on ${paperPreview.uploaded_at}` : undefined}
        size="lg"
        footer={
          <>
            {paperPreview?.file_path && (
              <a
                href={resolveUploadUrl(paperPreview.file_path) || '#'}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="soft" leftIcon={<ExternalLink className="h-4 w-4" />}>
                  Open Original File
                </Button>
              </a>
            )}
            <Button onClick={() => setPaperPreview(null)}>Close</Button>
          </>
        }
      >
        <pre className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-surface-muted/50 p-4 font-mono text-xs leading-relaxed text-ink-secondary dark:border-line-dark dark:bg-surface-dark-muted/50 dark:text-ink-dark-secondary">
          {paperPreview?.ocr_text || 'No extracted text stored for this past paper.'}
        </pre>
      </Dialog>
    </div>
  );
}
