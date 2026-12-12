import { ChevronLeft, ChevronRight } from "lucide-react";

// Compact pagination with ellipsis: 1 … 4 5 6 … 20
const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push("…" + p);
    out.push(p);
  });
  return out;
};

export default function SimplePagination({ page, totalPages = 1, totalRecords = 0, limit = 10, onChange, label = "records" }) {
  const start = totalRecords ? (page - 1) * limit + 1 : 0;
  const end = Math.min(page * limit, totalRecords);
  const btn =
    "h-8 min-w-8 px-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="p-3 sm:p-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
      <span className="text-xs font-medium text-gray-500">
        {totalRecords ? `Showing ${start} to ${end} of ${totalRecords} ${label}` : `No ${label} found`}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1 flex-wrap justify-center">
          <button className={`${btn} text-gray-600 hover:bg-gray-100`} disabled={page <= 1} onClick={() => onChange(page - 1)}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          {pageList(page, totalPages).map((p) =>
            typeof p === "string" ? (
              <span key={p} className="px-1 text-xs text-gray-400">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => onChange(p)}
                className={`${btn} ${p === page ? "bg-[#5A34FD] text-white" : "text-gray-700 hover:bg-gray-100"}`}
              >
                {p}
              </button>
            )
          )}
          <button
            className={`${btn} text-gray-600 hover:bg-gray-100`}
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
