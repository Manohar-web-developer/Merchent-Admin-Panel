// Lightweight date range filter using native inputs
export default function DateRange({ from, to, onChange, className = "" }) {
  const input =
    "h-9 px-2.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-700 focus:outline-none focus:border-[#5A34FD] shadow-2xs cursor-pointer";
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <input
        type="date"
        className={input}
        value={from || ""}
        max={to || undefined}
        onChange={(e) => onChange({ from: e.target.value, to })}
        aria-label="From date"
      />
      <span className="text-xs text-gray-400">to</span>
      <input
        type="date"
        className={input}
        value={to || ""}
        min={from || undefined}
        onChange={(e) => onChange({ from, to: e.target.value })}
        aria-label="To date"
      />
    </div>
  );
}
