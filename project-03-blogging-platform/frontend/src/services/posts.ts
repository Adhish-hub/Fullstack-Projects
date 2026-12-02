import { api } from "../lib/api";

import type {
  CreatePostPayload,
  PaginatedResponse,
  Post,
  PostsQuery,
} from "../types/post";

export async function getPosts(
  query: PostsQuery = {},
): Promise<PaginatedResponse<Post>> {
  const response = await api.get<PaginatedResponse<Post>>("/posts", {
    params: query,
  });

  return response.data;
}

export async function getPost(id: string): Promise<Post> {
  const response = await api.get<Post>(`/posts/${id}`);
  return response.data;
}

export async function createPost(payload: CreatePostPayload): Promise<Post> {
  const response = await api.post<Post>("/posts", payload);
  return response.data;
}
