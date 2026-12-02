import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Tag, UserRound } from "lucide-react";

import { usePost } from "../hooks/usePosts";
import { getErrorMessage } from "../lib/api";
import CommentsSection from "../components/comments/CommentsSection";
import type { Author } from "../types/post";

export default function PostDetailsPage() {
  const { postId } = useParams();
  const { data: post, isLoading, isError, error } = usePost(postId);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-8 w-1/3 rounded bg-stone-200" />
        <div className="h-64 rounded-2xl bg-stone-200" />
        <div className="h-5 rounded bg-stone-200" />
        <div className="h-5 w-2/3 rounded bg-stone-200" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-bold text-red-800">Could not load this article</h2>
        <p className="mt-2 text-sm text-red-700">
          {isError ? getErrorMessage(error) : "Post not found."}
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold underline"
        >
          Back to articles
        </Link>
      </div>
    );
  }

  const author =
    typeof post.author === "object" ? (post.author as Author) : null;

  return (
    <article className="mx-auto max-w-4xl">
      <Link
        to="/"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-950"
      >
        <ArrowLeft size={16} />
        Back to articles
      </Link>

      <div className="mb-5">
        <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold capitalize">
          {post.category || "General"}
        </span>
      </div>

      <h1 className="text-3xl font-bold leading-tight tracking-tight text-stone-950 md:text-5xl">
        {post.title}
      </h1>

      {post.excerpt && (
        <p className="mt-5 text-lg leading-8 text-stone-600">{post.excerpt}</p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-stone-200 py-4 text-sm text-stone-500">
        {author && (
          <Link
            to={`/authors/${author._id}`}
            className="flex items-center gap-2 font-medium text-stone-800 hover:underline"
          >
            <UserRound size={16} />
            {author.name}
          </Link>
        )}

        <span className="flex items-center gap-2">
          <CalendarDays size={16} />
          {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
        </span>
      </div>

      {post.coverImageUrl && (
        <img
          src={post.coverImageUrl}
          alt={post.title}
          className="mt-8 max-h-[480px] w-full rounded-2xl object-cover"
        />
      )}

      <div className="prose prose-stone mt-9 max-w-none">
        <div className="whitespace-pre-wrap text-base leading-8 text-stone-800">
          {post.content}
        </div>
      </div>

      {post.tags?.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-5">
          <Tag size={16} className="text-stone-500" />
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <CommentsSection postId={post._id} />
    </article>
  );
}
