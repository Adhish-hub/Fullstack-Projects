import type { Author, PaginatedResponse } from "./post";

export interface Comment {
  _id: string;
  post: string;
  author: Author | string;
  content: string;
  parentComment?: string | null;
  likesCount: number;
  repliesCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CommentsResponse = PaginatedResponse<Comment>;

export interface CreateCommentPayload {
  authorId: string;
  content: string;
  parentCommentId?: string;
}

export interface UpdateCommentPayload {
  authorId: string;
  content: string;
}

export interface CommentAuthorPayload {
  authorId: string;
}
