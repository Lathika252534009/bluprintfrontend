import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Heart, MessageSquare, Send } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  PageHeader,
  Textarea,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { forumService, getApiErrorMessage } from '../../services';
import type { ForumPost, ForumReply } from '../../types';
import { cn } from '../../utils';

export function DiscussionDetailPage() {
  const { id } = useParams();
  const forumId = Number(id);
  const { userId } = useAuth();
  const toast = useToast();

  const [post, setPost] = useState<ForumPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [postingReply, setPostingReply] = useState(false);
  const [likingPost, setLikingPost] = useState(false);
  const [likingReplyId, setLikingReplyId] = useState<number | null>(null);

  const loadDiscussion = useCallback(async () => {
    if (!Number.isFinite(forumId) || forumId <= 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await forumService.getForumById(forumId);
      setPost(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to load discussion');
    } finally {
      setLoading(false);
    }
  }, [forumId, toast]);

  useEffect(() => {
    loadDiscussion();
  }, [loadDiscussion]);

  async function handleLikePost() {
    if (!post || !userId || likingPost) return;
    const prevLiked = Boolean(post.liked);
    const prevCount = Number(post.like_count ?? 0);
    setLikingPost(true);
    setPost({
      ...post,
      liked: !prevLiked,
      like_count: Math.max(0, prevCount + (prevLiked ? -1 : 1)) || null,
    });
    try {
      const res = await forumService.toggleForumLike(post.id);
      setPost((current) =>
        current ? { ...current, liked: res.liked, like_count: res.likeCount || null } : current
      );
    } catch (err) {
      setPost((current) =>
        current ? { ...current, liked: prevLiked, like_count: prevCount || null } : current
      );
      toast.error(getApiErrorMessage(err), 'Could not update like');
    } finally {
      setLikingPost(false);
    }
  }

  async function handleLikeReply(reply: ForumReply) {
    if (!post || !userId || likingReplyId === reply.id) return;
    const prevLiked = Boolean(reply.liked);
    const prevCount = Number(reply.likes_count ?? 0);

    setLikingReplyId(reply.id);
    setPost((current) => {
      if (!current) return current;
      return {
        ...current,
        replies: (current.replies ?? []).map((r) =>
          r.id === reply.id
            ? {
                ...r,
                liked: !prevLiked,
                likes_count: Math.max(0, prevCount + (prevLiked ? -1 : 1)) || null,
              }
            : r
        ),
      };
    });

    try {
      const res = await forumService.toggleReplyLike(reply.id);
      setPost((current) => {
        if (!current) return current;
        return {
          ...current,
          replies: (current.replies ?? []).map((r) =>
            r.id === reply.id ? { ...r, liked: res.liked, likes_count: res.likesCount || null } : r
          ),
        };
      });
    } catch (err) {
      setPost((current) => {
        if (!current) return current;
        return {
          ...current,
          replies: (current.replies ?? []).map((r) =>
            r.id === reply.id ? { ...r, liked: prevLiked, likes_count: prevCount || null } : r
          ),
        };
      });
      toast.error(getApiErrorMessage(err), 'Could not update reply like');
    } finally {
      setLikingReplyId(null);
    }
  }

  async function handlePostReply(e: FormEvent) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) {
      toast.warning('Please enter a reply message.');
      return;
    }
    setPostingReply(true);
    try {
      await forumService.addReply(forumId, trimmed);
      setReplyText('');
      toast.success('Reply posted!', 'Sent');
      await loadDiscussion();
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to post reply');
    } finally {
      setPostingReply(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<MessageSquare className="h-5 w-5" />}
          title="Discussion not found"
          description="This thread may have been removed or the ID is invalid."
          action={
            <Link to="/forum">
              <Button size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Forum
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const replies = post.replies ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Discussion Thread"
        title={post.title}
        actions={
          <Link to="/forum">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Forum
            </Button>
          </Link>
        }
      />

      {/* Main Post */}
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={post.username} size="md" />
            <div>
              <p className="text-sm font-bold text-ink dark:text-ink-dark">{post.username}</p>
              <p className="text-xs text-ink-muted dark:text-ink-dark-muted">{post.created_at}</p>
            </div>
          </div>
          <Badge variant="brand">Thread #{post.id}</Badge>
        </div>

        <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
          {post.content}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs font-semibold text-ink-muted dark:border-line-dark dark:text-ink-dark-muted">
          <button
            type="button"
            onClick={handleLikePost}
            disabled={likingPost}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors',
              post.liked
                ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                : 'hover:bg-surface-muted hover:text-ink dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark'
            )}
          >
            <Heart className={cn('h-4 w-4', post.liked && 'fill-current')} />
            <span>{Number(post.like_count ?? 0)} likes</span>
          </button>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4" />
            {replies.length} replies
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4" />
            {post.view_count} views
          </span>
        </div>
      </Card>

      {/* Replies List */}
      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Replies ({replies.length})
        </h2>

        {replies.length === 0 ? (
          <Card className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
            No replies yet. Share your thoughts below!
          </Card>
        ) : (
          <div className="space-y-3">
            {replies.map((reply) => (
              <Card key={reply.id} padding="sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={reply.username} size="sm" />
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-ink dark:text-ink-dark">
                        {reply.username}
                      </p>
                      <p className="text-[11px] text-ink-muted dark:text-ink-dark-muted">
                        {reply.created_at}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLikeReply(reply)}
                    disabled={likingReplyId === reply.id}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold transition-colors',
                      reply.liked
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                        : 'text-ink-muted hover:bg-surface-muted hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark'
                    )}
                  >
                    <Heart className={cn('h-3.5 w-3.5', reply.liked && 'fill-current')} />
                    <span>{Number(reply.likes_count ?? 0)}</span>
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap pl-10 text-sm leading-relaxed text-ink-secondary dark:text-ink-dark-secondary">
                  {reply.content}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Inline Reply Form (mirrors DiscussionDetailActivity) */}
      <Card>
        <form onSubmit={handlePostReply} className="space-y-3">
          <Textarea
            label="Add a Reply"
            rows={3}
            placeholder="Write a helpful reply..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              loading={postingReply}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Post Reply
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
