import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MessageCircle,
  Heart,
  Send,
  Trash2,
  Pencil,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { getErrorMessage } from "../../lib/api";
import {
  createComment,
  deleteComment,
  likeComment,
  unlikeComment,
  updateComment,
} from "../../services/comments";
import { useComments, useReplies } from "../../hooks/useComments";
import type { Author } from "../../types/post";
import type { Comment } from "../../types/comment";

function authorDetails(author: Author | string) {
  return typeof author === "object" ? author : null;
}

interface ReplyListProps {
  commentId: string;
//   authorId: string;
  onReply: (parentCommentId: string) => void;
}

// function ReplyList({ commentId, authorId, onReply }: ReplyListProps) {
function ReplyList({ commentId, onReply }: ReplyListProps) {
  const [expanded, setExpanded] = useState(false);
  const { data, isLoading, isError } = useReplies(commentId, expanded);

  return (
    <div className="ml-5 mt-3 border-l-2 border-stone-200 pl-4">
      <button
        onClick={() => setExpanded((value) => !value)}
        className="flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-950"
      >
        {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {expanded ? "Hide replies" : "View replies"}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {isLoading && (
            <p className="text-xs text-stone-500">Loading replies...</p>
          )}

          {isError && (
            <p className="text-xs text-red-600">Could not load replies.</p>
          )}

          {data?.data.map((reply) => {
            const author = authorDetails(reply.author);

            return (
              <div key={reply._id} className="rounded-lg bg-stone-50 p-3">
                <p className="text-sm font-semibold text-stone-800">
                  {author?.name ?? "User"}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">
                  {reply.content}
                </p>
                <button
                  onClick={() => onReply(reply._id)}
                  className="mt-2 text-xs font-semibold text-stone-600 hover:text-stone-950"
                >
                  Reply
                </button>
              </div>
            );
          })}

          {data?.data.length === 0 && (
            <p className="text-xs text-stone-500">No replies yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  authorId: string;
  onReply: (commentId: string) => void;
  onEdit: (comment: Comment) => void;
  onDelete: (commentId: string) => void;
  onLike: (commentId: string) => void;
  onUnlike: (commentId: string) => void;
}

function CommentItem({
  comment,
  authorId,
  onReply,
  onEdit,
  onDelete,
  onLike,
  onUnlike,
}: CommentItemProps) {
  const author = authorDetails(comment.author);
  const ownsComment = author?._id === authorId;

  return (
    <article className="border-b border-stone-100 py-5 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-stone-900">
            {author?.name ?? "User"}
          </p>
          <p className="mt-0.5 text-xs text-stone-500">
            {new Date(comment.createdAt).toLocaleString()}
          </p>
        </div>

        {ownsComment && (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(comment)}
              aria-label="Edit comment"
              className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            >
              <Pencil size={15} />
            </button>

            <button
              onClick={() => onDelete(comment._id)}
              aria-label="Delete comment"
              className="rounded-md p-2 text-stone-500 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-stone-700">
        {comment.content}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        <button
          onClick={() => onLike(comment._id)}
          className="flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-red-600"
        >
          <Heart size={15} />
          Like ({comment.likesCount})
        </button>

        <button
          onClick={() => onUnlike(comment._id)}
          className="text-xs font-medium text-stone-500 hover:text-stone-900"
        >
          Unlike
        </button>

        <button
          onClick={() => onReply(comment._id)}
          className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-950"
        >
          <MessageCircle size={15} />
          Reply ({comment.repliesCount})
        </button>
      </div>

      <ReplyList
        commentId={comment._id}
        // authorId={authorId}
        onReply={onReply}
      />
    </article>
  );
}

interface Props {
  postId: string;
}

export default function CommentsSection({ postId }: Props) {
  const queryClient = useQueryClient();

  const [authorId, setAuthorId] = useState(
    () => localStorage.getItem("blogspace-author-id") ?? "",
  );
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [message, setMessage] = useState("");

  const { data, isLoading, isError, error } = useComments(postId);

  useEffect(() => {
    localStorage.setItem("blogspace-author-id", authorId);
  }, [authorId]);

  function refreshComments() {
    queryClient.invalidateQueries({
      queryKey: ["comments", postId],
    });

    queryClient.invalidateQueries({
      queryKey: ["replies"],
    });
  }

  const createMutation = useMutation({
    mutationFn: (payload: { content: string; parentCommentId?: string }) =>
      createComment(postId, {
        authorId,
        content: payload.content,
        parentCommentId: payload.parentCommentId,
      }),
    onSuccess: () => {
      setContent("");
      setReplyContent("");
      setReplyTo(null);
      setMessage("Comment submitted successfully.");
      refreshComments();
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      updateComment(editingId!, {
        authorId,
        content: editingContent,
      }),
    onSuccess: () => {
      setEditingId(null);
      setEditingContent("");
      setMessage("Comment updated successfully.");
      refreshComments();
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId, { authorId }),
    onSuccess: () => {
      setMessage("Comment deleted successfully.");
      refreshComments();
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  });

  const likeMutation = useMutation({
    mutationFn: (commentId: string) => likeComment(commentId, { authorId }),
    onSuccess: refreshComments,
    onError: (error) => setMessage(getErrorMessage(error)),
  });

  const unlikeMutation = useMutation({
    mutationFn: (commentId: string) => unlikeComment(commentId, { authorId }),
    onSuccess: refreshComments,
    onError: (error) => setMessage(getErrorMessage(error)),
  });

  function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!authorId.trim()) {
      setMessage("Enter your MongoDB user ID first.");
      return;
    }

    createMutation.mutate({ content });
  }

  function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!authorId.trim()) {
      setMessage("Enter your MongoDB user ID first.");
      return;
    }

    if (!replyTo) return;

    createMutation.mutate({
      content: replyContent,
      parentCommentId: replyTo,
    });
  }

  function startEditing(comment: Comment) {
    setEditingId(comment._id);
    setEditingContent(comment.content);
  }

  return (
    <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-5 md:p-7">
      <div className="flex items-center gap-2">
        <MessageCircle size={21} />
        <h2 className="text-xl font-bold text-stone-900">Discussion</h2>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
          {data?.meta.total ?? 0}
        </span>
      </div>

      <div className="mt-5">
        <label className="mb-1.5 block text-xs font-semibold text-stone-600">
          Acting user MongoDB ID
        </label>
        <input
          value={authorId}
          onChange={(event) => setAuthorId(event.target.value.trim())}
          placeholder="Paste your existing user _id"
          className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
        />
        <p className="mt-1 text-xs text-stone-500">
          This is a temporary development identity field. Authentication will
          replace it in a later project phase.
        </p>
      </div>

      <form onSubmit={submitComment} className="mt-5">
        <label className="mb-1.5 block text-sm font-semibold text-stone-700">
          Add a comment
        </label>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
          minLength={2}
          maxLength={2000}
          rows={3}
          placeholder="Share your thoughts..."
          className="w-full resize-y rounded-lg border border-stone-300 p-3 text-sm outline-none focus:border-stone-700"
        />
        <button
          disabled={createMutation.isPending || !content.trim()}
          className="mt-3 flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700"
        >
          <Send size={15} />
          {createMutation.isPending ? "Submitting..." : "Post comment"}
        </button>
      </form>

      {message && (
        <div className="mt-4 flex items-start justify-between gap-3 rounded-lg bg-stone-100 p-3 text-sm text-stone-700">
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="mt-6">
        {isLoading && (
          <p className="py-5 text-sm text-stone-500">Loading comments...</p>
        )}

        {isError && (
          <p className="py-5 text-sm text-red-600">{getErrorMessage(error)}</p>
        )}

        {data?.data.length === 0 && (
          <p className="py-8 text-center text-sm text-stone-500">
            No comments yet. Start the discussion!
          </p>
        )}

        {data?.data.map((comment) => (
          <div key={comment._id}>
            {editingId === comment._id ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  updateMutation.mutate();
                }}
                className="border-b border-stone-100 py-4"
              >
                <textarea
                  value={editingContent}
                  onChange={(event) => setEditingContent(event.target.value)}
                  required
                  minLength={2}
                  maxLength={2000}
                  className="w-full rounded-lg border border-stone-300 p-3 text-sm"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    disabled={updateMutation.isPending}
                    className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <CommentItem
                comment={comment}
                authorId={authorId}
                onReply={(id) => {
                  setReplyTo(id);
                  setReplyContent("");
                }}
                onEdit={startEditing}
                onDelete={(id) => {
                  if (window.confirm("Delete this comment and its replies?")) {
                    deleteMutation.mutate(id);
                  }
                }}
                onLike={(id) => likeMutation.mutate(id)}
                onUnlike={(id) => unlikeMutation.mutate(id)}
              />
            )}

            {replyTo === comment._id && (
              <form
                onSubmit={submitReply}
                className="mb-4 ml-5 border-l-2 border-stone-200 pl-4"
              >
                <textarea
                  value={replyContent}
                  onChange={(event) => setReplyContent(event.target.value)}
                  required
                  minLength={2}
                  maxLength={2000}
                  rows={2}
                  placeholder="Write a reply..."
                  className="w-full rounded-lg border border-stone-300 p-3 text-sm"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    disabled={createMutation.isPending}
                    className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Send reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="rounded-lg border px-3 py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
