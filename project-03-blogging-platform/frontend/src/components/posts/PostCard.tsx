import { Link } from "react-router-dom";
import { CalendarDays, UserRound } from "lucide-react";

import type { Author, Post } from "../../types/post";

interface Props {
  post: Post;
}

function getAuthor(author: Author | string): Author | null {
  return typeof author === "object" ? author : null;
}

export default function PostCard({ post }: Props) {
  const author = getAuthor(post.author);

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      {post.coverImageUrl ? (
        <img
          src={post.coverImageUrl}
          alt={post.title}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 items-center justify-center bg-gradient-to-br from-stone-200 to-stone-100">
          <span className="text-5xl font-bold text-stone-400">
            {post.title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold capitalize text-stone-700">
            {post.category || "General"}
          </span>

          <span className="text-xs text-stone-500">
            {post.tags?.slice(0, 2).join(" · ")}
          </span>
        </div>

        <Link to={`/posts/${post._id}`}>
          <h2 className="text-xl font-bold leading-snug text-stone-900 group-hover:text-stone-600">
            {post.title}
          </h2>
        </Link>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
          {post.excerpt || post.content}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-stone-100 pt-4 text-xs text-stone-500">
          {author && (
            <Link
              to={`/authors/${author._id}`}
              className="flex items-center gap-1.5 hover:text-stone-900"
            >
              <UserRound size={14} />
              {author.name}
            </Link>
          )}

          <span className="flex items-center gap-1.5">
            <CalendarDays size={14} />
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </article>
  );
}
