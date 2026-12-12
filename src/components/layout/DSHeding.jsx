const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
  { value: 365, label: "1 year" },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function DSHeding({ days, onDaysChange }) {
  return (
    <div className="flex w-full flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{greeting()} 👋</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Here's what's happening with your store.</p>
      </div>
      <div className="flex items-center gap-1 bg-white border border-gray-200 p-1 rounded-lg">
        {RANGES.map((r) => (
          <button
            key={r.value}
            onClick={() => onDaysChange(r.value)}
            className={`px-3 h-7 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
              days === r.value ? "bg-[#5A34FD] text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
