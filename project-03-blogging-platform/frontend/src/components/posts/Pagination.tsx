import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="flex items-center gap-1 rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-white"
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      <span className="text-sm text-stone-600">
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
      </span>

      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="flex items-center gap-1 rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-white"
      >
        Next
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
