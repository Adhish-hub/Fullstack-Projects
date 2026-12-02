import { useParams, Link } from "react-router-dom";
import { UserRound, ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import PostCard from "../components/posts/PostCard";
import { getPosts } from "../services/posts";
import { getErrorMessage } from "../lib/api";
import type { Author } from "../types/post";

export default function AuthorPage() {
  const { authorId } = useParams();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["author-posts", authorId],
    queryFn: () =>
      getPosts({
        authorId,
        status: "published",
        limit: 50,
      }),
    enabled: Boolean(authorId),
  });

  const author = data?.data.find((post) => typeof post.author === "object")
    ?.author as Author | undefined;

  if (isLoading) {
    return <p className="text-sm text-stone-500">Loading author...</p>;
  }

  if (isError) {
    return (
      <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
        {getErrorMessage(error)}
      </p>
    );
  }

  return (
    <div>
      <Link
        to="/"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-stone-600"
      >
        <ArrowLeft size={16} />
        Back to articles
      </Link>

      <section className="rounded-2xl border border-stone-200 bg-white p-7">
        <div className="flex items-center gap-4">
          {author?.avatarUrl ? (
            <img
              src={author.avatarUrl}
              alt={author.name}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-200">
              <UserRound size={28} />
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold">{author?.name ?? "Author"}</h1>
            {author?.bio && (
              <p className="mt-1 text-sm text-stone-600">{author.bio}</p>
            )}
            <p className="mt-1 text-xs text-stone-500">
              {data?.meta.total ?? 0} published articles
            </p>
          </div>
        </div>
      </section>

      <section className="mt-9">
        <h2 className="mb-5 text-2xl font-bold">Published articles</h2>

        {!data?.data.length ? (
          <p className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            This author has no published articles yet.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
