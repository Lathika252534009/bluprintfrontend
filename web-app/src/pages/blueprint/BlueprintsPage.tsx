import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Eye,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Input,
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
import { useAuth, useDebounce, useToast } from '../../hooks';
import { blueprintService, getApiErrorMessage, savedService } from '../../services';
import type { BlueprintRecord } from '../../types';

type ScopeFilter = 'mine' | 'all';

export function BlueprintsPage() {
  const { userId } = useAuth();
  const toast = useToast();

  const [rows, setRows] = useState<BlueprintRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<ScopeFilter>('mine');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BlueprintRecord | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<BlueprintRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [bookmarkingId, setBookmarkingId] = useState<number | null>(null);

  const loadBlueprints = useCallback(async () => {
    setLoading(true);
    try {
      // Load full list once (PHP backend does not accept user_id filter on GET)
      const data = await blueprintService.getBlueprints();
      setRows(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load blueprints');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBlueprints();
  }, [loadBlueprints]);

  const myCount = useMemo(
    () => rows.filter((r) => Number(r.user_id) === Number(userId)).length,
    [rows, userId]
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (scope === 'mine' && Number(r.user_id) !== Number(userId)) return false;
      if (!q) return true;
      return (
        (r.title || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
      );
    });
  }, [rows, scope, debouncedQuery, userId]);

  function openCreate() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setFormOpen(true);
  }

  function openEdit(bp: BlueprintRecord) {
    setEditing(bp);
    setTitle(bp.title || '');
    setDescription(bp.description || '');
    setFormOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.warning('Blueprint title is required.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await blueprintService.updateBlueprint(editing.id, {
          title: title.trim(),
          description: description.trim(),
        });
        toast.success('Blueprint updated.', 'Saved');
      } else {
        await blueprintService.createBlueprint({
          title: title.trim(),
          description: description.trim(),
        });
        toast.success('Blueprint created.', 'Created');
      }
      setFormOpen(false);
      await loadBlueprints();
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Save Failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await blueprintService.deleteBlueprint(deleteTarget.id);
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success('Blueprint deleted.', 'Deleted');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Delete Failed');
    } finally {
      setDeleting(false);
    }
  }

  async function handleBookmark(bp: BlueprintRecord) {
    setBookmarkingId(bp.id);
    try {
      await savedService.saveItem('blueprint', bp.id);
      toast.success(`"${bp.title}" added to Saved Library.`, 'Saved');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to bookmark');
    } finally {
      setBookmarkingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Blueprints Manager"
        title="My Blueprints"
        description="Create, edit, bookmark, and organize your exam blueprints."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadBlueprints}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/blueprint/generate">
              <Button variant="soft" size="sm" leftIcon={<Sparkles className="h-4 w-4" />}>
                Auto-Generate
              </Button>
            </Link>
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
              New Blueprint
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs<ScopeFilter>
          value={scope}
          onChange={setScope}
          options={[
            { id: 'mine', label: 'My Blueprints', badge: myCount },
            { id: 'all', label: 'All Records', badge: rows.length },
          ]}
        />
        <div className="w-full md:w-72">
          <Input
            placeholder="Search blueprints..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Search blueprints"
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title="No blueprints found"
          description={
            query
              ? 'No blueprints match your search query.'
              : 'Create a blueprint manually or auto-generate one from your uploaded syllabus and past papers.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button size="sm" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                Create Blueprint
              </Button>
              <Link to="/blueprint/generate">
                <Button variant="secondary" size="sm" leftIcon={<Sparkles className="h-4 w-4" />}>
                  Auto-Generate
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <tr>
                <TableHeaderCell>Title</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
                <TableHeaderCell>Created</TableHeaderCell>
                <TableHeaderCell>Type</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {filtered.slice(0, 100).map((bp) => {
                const isGenerated = Boolean(bp.frequency || bp.important || bp.predicted);
                return (
                  <TableRow key={bp.id}>
                    <TableCell className="max-w-[220px] truncate font-semibold text-ink dark:text-ink-dark">
                      {bp.title}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-xs text-ink-muted dark:text-ink-dark-muted">
                      {bp.description || '—'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                      {bp.created_at}
                    </TableCell>
                    <TableCell>
                      <Badge variant={isGenerated ? 'brand' : 'neutral'}>
                        {isGenerated ? 'Generated' : 'Manual'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link to={`/blueprint/${bp.id}`}>
                          <Button variant="ghost" size="icon" title="View" aria-label="View blueprint">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Save to Library"
                          aria-label="Save blueprint"
                          disabled={bookmarkingId === bp.id}
                          onClick={() => handleBookmark(bp)}
                        >
                          <Bookmark className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit"
                          aria-label="Edit blueprint"
                          onClick={() => openEdit(bp)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          title="Delete"
                          aria-label="Delete blueprint"
                          onClick={() => setDeleteTarget(bp)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {filtered.length > 100 && (
            <div className="border-t border-line px-4 py-2.5 text-xs text-ink-muted dark:border-line-dark dark:text-ink-dark-muted">
              Showing first 100 of {filtered.length} records. Use search to narrow down.
            </div>
          )}
        </TableContainer>
      )}

      <Dialog
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editing ? 'Edit Blueprint' : 'Create Blueprint'}
        description="Changes are saved directly to your account."
        footer={
          <>
            <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="blueprint-crud-form" loading={saving}>
              {editing ? 'Save Changes' : 'Create Blueprint'}
            </Button>
          </>
        }
      >
        <form id="blueprint-crud-form" onSubmit={handleSave} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g., Data Structures Mid-Sem Blueprint"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            label="Description"
            rows={4}
            placeholder="Optional summary or notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete blueprint?"
        description={`Permanently delete "${deleteTarget?.title || 'this blueprint'}" from the database?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
      />
    </div>
  );
}
