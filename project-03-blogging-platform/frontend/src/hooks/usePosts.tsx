import { useQuery } from "@tanstack/react-query";

import { getPost, getPosts } from "../services/posts";
import type { PostsQuery } from "../types/post";

export function usePosts(query: PostsQuery = {}) {
  return useQuery({
    queryKey: ["posts", query],
    queryFn: () => getPosts(query),
  });
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: ["post", id],
    queryFn: () => getPost(id!),
    enabled: Boolean(id),
  });
}
