import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";

import { createPost } from "../services/posts";
import { getErrorMessage } from "../lib/api";
import type { CreatePostPayload, PostStatus } from "../types/post";

export default function CreatePostPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: "",
    content: "",
    excerpt: "",
    authorId: "",
    category: "general",
    tags: "",
    coverImageUrl: "",
    status: "draft" as PostStatus,
  });

  const mutation = useMutation({
    mutationFn: (payload: CreatePostPayload) => createPost(payload),
    onSuccess: (post) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      navigate(`/posts/${post._id}`);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: CreatePostPayload = {
      title: form.title.trim(),
      content: form.content.trim(),
      authorId: form.authorId.trim(),
      excerpt: form.excerpt.trim() || undefined,
      category: form.category.trim() || "general",
      coverImageUrl: form.coverImageUrl.trim() || undefined,
      status: form.status,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean),
    };

    mutation.mutate(payload);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-stone-600"
      >
        <ArrowLeft size={16} />
        Back to articles
      </Link>

      <div className="mb-7">
        <p className="text-sm font-semibold uppercase tracking-wider text-stone-500">
          Creator studio
        </p>
        <h1 className="mt-2 text-3xl font-bold">Write an article</h1>
        <p className="mt-2 text-sm text-stone-600">
          Share your knowledge and ideas with the community.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Author MongoDB ID *
          </label>
          <input
            required
            value={form.authorId}
            onChange={(e) => setForm({ ...form, authorId: e.target.value })}
            placeholder="Paste your existing user _id"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          />
          <p className="mt-1 text-xs text-stone-500">
            Use the ID of an active user from your database.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Article title *
          </label>
          <input
            required
            minLength={5}
            maxLength={160}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Give your article a title"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">Excerpt</label>
          <textarea
            maxLength={300}
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            placeholder="A short summary of your article"
            className="w-full rounded-lg border border-stone-300 p-3 text-sm outline-none focus:border-stone-700"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Article content *
          </label>
          <textarea
            required
            minLength={50}
            maxLength={20000}
            rows={14}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Write your article here. At least 50 characters."
            className="w-full resize-y rounded-lg border border-stone-300 p-3 text-sm leading-6 outline-none focus:border-stone-700"
          />
          <p className="mt-1 text-right text-xs text-stone-500">
            {form.content.length}/20000
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Category
            </label>
            <input
              maxLength={50}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. javascript"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold">Tags</label>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="react, typescript, frontend"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
            />
            <p className="mt-1 text-xs text-stone-500">
              Separate tags with commas. Maximum 10 tags.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Cover image URL
          </label>
          <input
            type="url"
            value={form.coverImageUrl}
            onChange={(e) =>
              setForm({ ...form, coverImageUrl: e.target.value })
            }
            placeholder="https://example.com/image.jpg"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold">
            Publishing status
          </label>
          <select
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as PostStatus,
              })
            }
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="draft">Save as draft</option>
            <option value="published">Publish immediately</option>
          </select>
        </div>

        {mutation.isError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {getErrorMessage(mutation.error)}
          </p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 font-semibold text-white hover:bg-stone-700"
        >
          <Send size={17} />
          {mutation.isPending ? "Saving..." : "Submit article"}
        </button>
      </form>
    </div>
  );
}
