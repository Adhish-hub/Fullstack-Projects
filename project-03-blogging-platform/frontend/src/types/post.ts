export type PostStatus = "draft" | "published";

export interface Author {
  _id: string;
  name: string;
  email?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface Post {
  _id: string;
  title: string;
  content: string;
  excerpt?: string;
  coverImageUrl?: string;
  author: Author | string;
  category?: string;
  status: PostStatus;
  tags: string[];
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export type PostSortBy = "newest" | "oldest" | "title_asc" | "title_desc";

export interface PostsQuery {
  authorId?: string;
  status?: PostStatus;
  search?: string;
  category?: string;
  tag?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: PostSortBy;
  page?: number;
  limit?: number;
}

export interface CreatePostPayload {
  title: string;
  content: string;
  authorId: string;
  excerpt?: string;
  coverImageUrl?: string;
  category?: string;
  status?: PostStatus;
  tags?: string[];
}
