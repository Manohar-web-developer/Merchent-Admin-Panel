import { Card, CardContent } from "@/components/ui/card";
import { TrendingDown, TrendingUp } from "lucide-react";

const TONES = {
  violet: "bg-[#F0EEFF] text-[#5A34FD]",
  green: "bg-[#E6F8EF] text-[#10B981]",
  red: "bg-[#FEEFEF] text-[#EF4444]",
  amber: "bg-[#FEF3C7] text-[#D97706]",
  blue: "bg-[#E0F2FE] text-[#0284C7]",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "violet", growth, loading }) {
  return (
    <Card className="bg-white rounded-xl border border-gray-200/80 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] p-3.5 sm:p-5">
      <CardContent className="p-0 flex items-center justify-between gap-3">
        <div className="space-y-0.5 sm:space-y-1 min-w-0">
          <p className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
          <h3 className="text-lg sm:text-2xl font-bold text-gray-900 tracking-tight truncate">
            {loading ? <span className="inline-block h-7 w-20 bg-gray-100 rounded animate-pulse" /> : value}
          </h3>
          {growth !== undefined && growth !== null ? (
            <p
              className={`text-[10px] sm:text-xs font-semibold inline-flex items-center gap-1 ${
                growth >= 0 ? "text-[#10B981]" : "text-[#EF4444]"
              }`}
            >
              {growth >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(growth)}% <span className="text-gray-400 font-normal">vs last 30 days</span>
            </p>
          ) : (
            hint && <p className="text-[10px] sm:text-xs text-gray-400 font-normal">{hint}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 ${TONES[tone] || TONES.violet}`}
          >
            <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
