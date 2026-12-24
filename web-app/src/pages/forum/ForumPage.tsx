import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, MessageSquare, Plus, RefreshCw, Search } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  Input,
  PageHeader,
  Tabs,
} from '../../components';
import { useAuth, useDebounce, useToast } from '../../hooks';
import { forumService, getApiErrorMessage } from '../../services';
import type { ForumPost } from '../../types';
import { cn } from '../../utils';

type ForumSort = 'latest' | 'likes' | 'replies' | 'mine';

export function ForumPage() {
  const { userId } = useAuth();
  const toast = useToast();

  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 200);
  const [sortBy, setSortBy] = useState<ForumSort>('latest');
  const [likingId, setLikingId] = useState<number | null>(null);

  const loadForums = useCallback(async () => {
    setLoading(true);
    try {
      const data = await forumService.getForums();
      setPosts(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load discussions');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadForums();
  }, [loadForums]);

  const myCount = useMemo(
    () => posts.filter((p) => Number(p.user_id) === Number(userId)).length,
    [posts, userId]
  );

  const filteredPosts = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    let list = posts.filter((p) => {
      if (sortBy === 'mine' && Number(p.user_id) !== Number(userId)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'likes') {
      list = [...list].sort((a, b) => Number(b.like_count ?? 0) - Number(a.like_count ?? 0));
    } else if (sortBy === 'replies') {
      list = [...list].sort((a, b) => b.replies_count - a.replies_count);
    }
    return list;
  }, [posts, debouncedQuery, sortBy, userId]);

  async function handleToggleLike(post: ForumPost) {
    if (!userId) {
      toast.warning('Please log in to like discussions.');
      return;
    }
    if (likingId === post.id) return;

    const prevLiked = Boolean(post.liked);
    const prevCount = Number(post.like_count ?? 0);
    const optimisticLiked = !prevLiked;
    const optimisticCount = Math.max(0, prevCount + (optimisticLiked ? 1 : -1));

    setLikingId(post.id);
    setPosts((prev) =>
      prev.map((item) =>
        item.id === post.id
          ? { ...item, liked: optimisticLiked, like_count: optimisticCount || null }
          : item
      )
    );

    try {
      const res = await forumService.toggleForumLike(post.id);
      setPosts((prev) =>
        prev.map((item) =>
          item.id === post.id
            ? { ...item, liked: res.liked, like_count: res.likeCount || null }
            : item
        )
      );
    } catch (err) {
      setPosts((prev) =>
        prev.map((item) =>
          item.id === post.id
            ? { ...item, liked: prevLiked, like_count: prevCount || null }
            : item
        )
      );
      toast.error(getApiErrorMessage(err), 'Could not update like');
    } finally {
      setLikingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Community"
        title="Discussion Forum"
        description="Ask questions, share exam tips, and collaborate with fellow students."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={loadForums}
              disabled={loading}
            >
              Refresh
            </Button>
            <Link to="/forum/new">
              <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                New Discussion
              </Button>
            </Link>
          </>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs<ForumSort>
          value={sortBy}
          onChange={setSortBy}
          options={[
            { id: 'latest', label: 'Latest', badge: posts.length },
            { id: 'likes', label: 'Most Liked' },
            { id: 'replies', label: 'Most Replied' },
            { id: 'mine', label: 'My Posts', badge: myCount },
          ]}
        />
        <div className="w-full md:w-72">
          <Input
            placeholder="Search discussions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Search discussions"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title={query || sortBy === 'mine' ? 'No matching discussions' : 'No discussions yet'}
          description={
            query || sortBy === 'mine'
              ? 'Try clearing your filter or start a new discussion.'
              : 'Be the first student to start a conversation or ask an exam question.'
          }
          action={
            <Link to="/forum/new">
              <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                Start Discussion
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const likeCount = Number(post.like_count ?? 0);
            return (
              <Card key={post.id} className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={post.username} size="sm" />
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-xs font-bold text-ink dark:text-ink-dark">
                          {post.username}
                        </p>
                        <p className="text-[11px] text-ink-muted dark:text-ink-dark-muted">
                          {post.created_at}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link to={`/forum/${post.id}`} className="group mt-3.5 block">
                    <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-brand-600 dark:text-ink-dark dark:group-hover:text-brand-400">
                      {post.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                      {post.content}
                    </p>
                  </Link>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-3.5 dark:border-line-dark">
                  <div className="flex items-center gap-4 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post)}
                      disabled={likingId === post.id}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors',
                        post.liked
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                          : 'hover:bg-surface-muted hover:text-ink dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark'
                      )}
                      aria-label={post.liked ? 'Unlike discussion' : 'Like discussion'}
                    >
                      <Heart className={cn('h-3.5 w-3.5', post.liked && 'fill-current')} />
                      <span>{likeCount}</span>
                    </button>

                    <Link
                      to={`/forum/${post.id}`}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>{post.replies_count}</span>
                    </Link>

                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      <span>{post.view_count}</span>
                    </span>
                  </div>

                  <Link
                    to={`/forum/${post.id}`}
                    className="text-xs font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
                  >
                    Read thread &rarr;
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
