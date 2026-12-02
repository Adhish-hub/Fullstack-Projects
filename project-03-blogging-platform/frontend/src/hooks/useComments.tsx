import { useQuery } from "@tanstack/react-query";

import { getComments, getReplies } from "../services/comments";

export function useComments(postId: string | undefined) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId!),
    enabled: Boolean(postId),
  });
}

export function useReplies(commentId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["replies", commentId],
    queryFn: () => getReplies(commentId),
    enabled,
  });
}
