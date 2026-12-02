import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import PostCard from "../components/posts/PostCard";
import PostFilters, {
  type FilterValues,
} from "../components/posts/PostFilters";
import Pagination from "../components/posts/Pagination";
import { getErrorMessage } from "../lib/api";
import { getPosts } from "../services/posts";
import type { PostsQuery } from "../types/post";

export default function HomePage() {
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    category: "",
    tag: "",
    sortBy: "newest",
  });

  const [page, setPage] = useState(1);

  const query: PostsQuery = {
    search: filters.search || undefined,
    category: filters.category || undefined,
    tag: filters.tag || undefined,
    sortBy: filters.sortBy,
    page,
    limit: 9,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["posts", query],
    queryFn: () => getPosts(query),
  });

  function applyFilters(next: FilterValues) {
    setFilters(next);
    setPage(1);
  }

  return (
    <div>
      <section className="mb-9 rounded-3xl bg-stone-900 px-7 py-12 text-white md:px-12 md:py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-400">
          Ideas worth sharing
        </p>

        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Discover stories, knowledge, and new perspectives.
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-stone-300">
          Explore articles from developers and creators. Learn something new,
          share what you know, and join the conversation.
        </p>
      </section>

      <PostFilters values={filters} onApply={applyFilters} />

      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-medium text-stone-500">
              Explore the community
            </p>
            <h2 className="mt-1 text-2xl font-bold text-stone-900">
              Latest articles
            </h2>
          </div>

          {data && (
            <span className="text-sm text-stone-500">
              {data.meta.total} articles
            </span>
          )}
        </div>

        {isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl bg-stone-200"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-semibold text-red-800">
              Could not load articles
            </p>
            <p className="mt-2 text-sm text-red-700">
              {getErrorMessage(error)}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && data?.data.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <h3 className="text-xl font-bold">No articles found</h3>
            <p className="mt-2 text-sm text-stone-500">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {!isLoading && !isError && data && data.data.length > 0 && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
