import { api } from "../lib/api";

import type {
  Comment,
  CommentsResponse,
  CommentAuthorPayload,
  CreateCommentPayload,
  UpdateCommentPayload,
} from "../types/comment";

export async function getComments(
  postId: string,
  page = 1,
  limit = 10,
): Promise<CommentsResponse> {
  const response = await api.get<CommentsResponse>(
    `/posts/${postId}/comments`,
    {
      params: { page, limit },
    },
  );

  return response.data;
}

export async function getReplies(
  commentId: string,
  page = 1,
  limit = 10,
): Promise<CommentsResponse> {
  const response = await api.get<CommentsResponse>(
    `/comments/${commentId}/replies`,
    {
      params: { page, limit },
    },
  );

  return response.data;
}

export async function createComment(
  postId: string,
  payload: CreateCommentPayload,
): Promise<Comment> {
  const response = await api.post<Comment>(
    `/posts/${postId}/comments`,
    payload,
  );

  return response.data;
}

export async function updateComment(
  commentId: string,
  payload: UpdateCommentPayload,
): Promise<Comment> {
  const response = await api.patch<Comment>(`/comments/${commentId}`, payload);

  return response.data;
}

export async function deleteComment(
  commentId: string,
  payload: CommentAuthorPayload,
): Promise<unknown> {
  const response = await api.delete(`/comments/${commentId}`, {
    data: payload,
  });

  return response.data;
}

export async function likeComment(
  commentId: string,
  payload: CommentAuthorPayload,
): Promise<unknown> {
  const response = await api.post(`/comments/${commentId}/likes`, payload);

  return response.data;
}

export async function unlikeComment(
  commentId: string,
  payload: CommentAuthorPayload,
): Promise<unknown> {
  const response = await api.delete(`/comments/${commentId}/likes`, {
    data: payload,
  });

  return response.data;
}
