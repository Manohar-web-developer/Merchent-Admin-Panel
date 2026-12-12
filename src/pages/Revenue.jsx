import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { IndianRupee, Loader2, RotateCcw, ShoppingCart, Wallet } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { formatINR } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => thisYear - i);
const PALETTE = ["#5A34FD", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#6366f1", "#14b8a6", "#64748b"];

export default function Revenue() {
  const [year, setYear] = useState(thisYear);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .post("analytics/revenue", { year })
      .then((res) => setData(res.data))
      .catch((err) => toast.error(apiError(err, "Failed to load revenue")))
      .finally(() => setLoading(false));
  }, [year]);

  const s = data?.summary;
  const catTotal = (data?.byCategory || []).reduce((t, c) => t + c.revenue, 0);

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Revenue"
        subtitle="Month-by-month revenue compared with the previous year."
        crumbs={[{ label: "Analytics", to: "/analytics" }, { label: "Revenue" }]}
        actions={
          <div className="flex items-center gap-2">
            {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 cursor-pointer"
            >
              {YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          label={`Revenue ${year}`}
          value={formatINR(s?.totalRevenue, { compact: (s?.totalRevenue || 0) >= 100000 })}
          hint={s ? `${s.growth >= 0 ? "+" : ""}${s.growth}% vs ${year - 1}` : ""}
          icon={IndianRupee}
          loading={!s}
        />
        <StatCard label="Orders" value={s?.totalOrders ?? 0} hint={s?.bestMonth ? `Best month: ${s.bestMonth}` : "—"} icon={ShoppingCart} tone="blue" loading={!s} />
        <StatCard label="Avg. Order Value" value={formatINR(s?.avgOrderValue)} hint={`${formatINR(s?.totalDiscounts)} discounts`} icon={Wallet} tone="green" loading={!s} />
        <StatCard label="Cancelled / Returned" value={formatINR(s?.refundedAmount)} hint={`${s?.refundedOrders ?? 0} orders`} icon={RotateCcw} tone="red" loading={!s} />
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-sm">Monthly revenue</CardTitle>
          <CardDescription className="text-xs">{year} vs {year - 1}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{ revenue: { label: String(year), color: "#5A34FD" }, previous: { label: String(year - 1), color: "#C4B8FF" } }}
            className="aspect-auto h-[300px] w-full"
          >
            <BarChart data={data?.months || []}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} width={50} tickFormatter={(v) => "₹" + new Intl.NumberFormat("en-IN", { notation: "compact" }).format(v)} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(v, name) => <span><span className="text-gray-500">{name === "revenue" ? year : year - 1}: </span><b>{formatINR(v)}</b></span>} />} />
              <Legend formatter={(v) => (v === "revenue" ? year : year - 1)} />
              <Bar dataKey="previous" fill="var(--color-previous)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Breakdown
          title="By category"
          rows={(data?.byCategory || []).map((c) => ({ label: c.category, value: c.revenue, sub: `${c.quantity} units` }))}
          total={catTotal}
        />
        <Breakdown
          title="By payment method"
          rows={(data?.byPaymentMethod || []).map((m) => ({ label: m.method, value: m.revenue, sub: `${m.orders} orders` }))}
          total={s?.totalRevenue || 0}
        />
      </div>
    </div>
  );
}

function Breakdown({ title, rows, total }) {
  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-xs text-gray-500 text-center py-6">No data for this year.</p>}
        {rows.map((r, i) => {
          const pct = total ? (r.value / total) * 100 : 0;
          return (
            <div key={r.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-gray-700">
                  {r.label} <span className="text-gray-400">· {r.sub}</span>
                </span>
                <span className="font-semibold">
                  {formatINR(r.value)} <span className="text-gray-400 font-normal">({pct.toFixed(0)}%)</span>
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: PALETTE[i % PALETTE.length] }} />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
