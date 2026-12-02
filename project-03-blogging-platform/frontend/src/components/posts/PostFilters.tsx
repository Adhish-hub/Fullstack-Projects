import { Search, SlidersHorizontal, X } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";

import type { PostSortBy } from "../../types/post";

export interface FilterValues {
  search: string;
  category: string;
  tag: string;
  sortBy: PostSortBy;
}

interface Props {
  values: FilterValues;
  onApply: (values: FilterValues) => void;
}

export default function PostFilters({ values, onApply }: Props) {
  const [form, setForm] = useState(values);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(form);
  }

  function clearFilters() {
    const empty: FilterValues = {
      search: "",
      category: "",
      tag: "",
      sortBy: "newest",
    };

    setForm(empty);
    onApply(empty);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2 font-semibold text-stone-800">
        <SlidersHorizontal size={18} />
        Find an article
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="relative">
          <span className="mb-1.5 block text-xs font-semibold text-stone-600">
            Keyword
          </span>
          <Search
            size={17}
            className="absolute left-3 top-[37px] text-stone-400"
          />
          <input
            value={form.search}
            onChange={(e) => setForm({ ...form, search: e.target.value })}
            placeholder="Search articles..."
            className="w-full rounded-lg border border-stone-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-stone-700"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-xs font-semibold text-stone-600">
            Category
          </span>
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="e.g. react"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-xs font-semibold text-stone-600">
            Tag
          </span>
          <input
            value={form.tag}
            onChange={(e) => setForm({ ...form, tag: e.target.value })}
            placeholder="e.g. hooks"
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-xs font-semibold text-stone-600">
            Sort by
          </span>
          <select
            value={form.sortBy}
            onChange={(e) =>
              setForm({
                ...form,
                sortBy: e.target.value as PostSortBy,
              })
            }
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-stone-700"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title_asc">Title: A to Z</option>
            <option value="title_desc">Title: Z to A</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700"
        >
          Apply filters
        </button>

        <button
          type="button"
          onClick={clearFilters}
          className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50"
        >
          <X size={15} />
          Clear
        </button>
      </div>
    </form>
  );
}
