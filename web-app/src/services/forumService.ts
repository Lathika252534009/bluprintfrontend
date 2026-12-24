import type { ApiResponse, ForumPost } from '../types';
import { apiClient, requireSessionUserId } from './apiClient';
import { ENDPOINTS } from './endpoints';

/**
 * GET /api/forums.php
 * User-Id header is optional for listing (used to compute `liked` flag per post).
 * Backend ignores Android's placeholder Authorization header so we do not send a fake token.
 */
export async function getForums(): Promise<ForumPost[]> {
  const { data } = await apiClient.get<ApiResponse<ForumPost[]>>(ENDPOINTS.FORUMS);
  return data.data ?? [];
}

/** GET /api/forums.php?id=<id> — fetches single post + replies and increments view_count */
export async function getForumById(forumId: number): Promise<ForumPost> {
  const { data } = await apiClient.get<ApiResponse<ForumPost>>(ENDPOINTS.FORUMS, {
    params: { id: forumId },
  });
  if (!data.data) {
    throw new Error(data.message || 'Discussion not found.');
  }
  return data.data;
}

/** POST /api/forums.php — creates discussion (requires User-Id header) */
export async function createForum(payload: {
  title: string;
  content: string;
}): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.FORUMS, payload);
  return data;
}

/** POST /api/forums.php?id=<id> — toggles like/unlike on a forum post */
export async function toggleForumLike(
  forumId: number
): Promise<{ forumId: number; liked: boolean; likeCount: number }> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.FORUMS, null, {
    params: { id: forumId },
  });
  return {
    forumId: Number(data.forum_id ?? forumId),
    liked: Boolean(data.liked),
    likeCount: Number(data.like_count ?? 0),
  };
}

/** POST /api/replies.php?forum_id=<id> — adds a reply to a forum post */
export async function addReply(forumId: number, content: string): Promise<ApiResponse> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(
    ENDPOINTS.REPLIES,
    { content },
    { params: { forum_id: forumId } }
  );
  return data;
}

/** POST /api/replies.php?id=<id> — toggles like/unlike on a reply */
export async function toggleReplyLike(
  replyId: number
): Promise<{ replyId: number; liked: boolean; likesCount: number }> {
  requireSessionUserId();
  const { data } = await apiClient.post<ApiResponse>(ENDPOINTS.REPLIES, null, {
    params: { id: replyId },
  });
  return {
    replyId,
    liked: Boolean(data.liked),
    likesCount: Number(data.likes_count ?? 0),
  };
}
