import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Download, IndianRupee, Loader2, Package, Percent, ShoppingCart, XCircle } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { downloadCSV, formatINR, toISODate } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import DateRange from "@/components/common/DateRange";

const PRESETS = [
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
];

const lastNDays = (days) => ({
  from: toISODate(new Date(new Date().getTime() - (days - 1) * 86400000)),
  to: toISODate(new Date()),
});

const periodLabel = (p, groupBy) =>
  groupBy === "month"
    ? new Date(p + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : new Date(p).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

export default function SalesReport() {
  const [range, setRange] = useState(() => lastNDays(30));
  const [groupBy, setGroupBy] = useState("day");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!range.from || !range.to) return;
    setLoading(true);
    api
      .post("analytics/sales-report", { dateFrom: range.from, dateTo: range.to, groupBy })
      .then((res) => setReport(res.data))
      .catch((err) => toast.error(apiError(err, "Failed to load report")))
      .finally(() => setLoading(false));
  }, [range, groupBy]);

  const setPreset = (days) => setRange(lastNDays(days));

  const s = report?.summary;
  const chartData = [...(report?.rows || [])].reverse().map((r) => ({ ...r, label: periodLabel(r.period, groupBy) }));

  const exportCSV = () => {
    if (!report?.rows?.length) return toast.error("Nothing to export");
    downloadCSV(
      `sales-report-${range.from}-to-${range.to}.csv`,
      ["Period", "Orders", "Items Sold", "Gross Sales", "Discounts", "Shipping", "Tax", "Net Sales"],
      report.rows.map((r) => [r.period, r.orders, r.itemsSold, r.grossSales, r.discounts, r.shipping, r.tax, r.netSales])
    );
  };

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Sales Report"
        subtitle="Orders, items sold and net sales for any period. Cancelled & returned orders are excluded."
        crumbs={[{ label: "Analytics", to: "/analytics" }, { label: "Sales Report" }]}
        actions={
          <Button variant="outline" onClick={exportCSV} className="h-9 text-xs font-semibold rounded-xl cursor-pointer bg-white">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 bg-white border border-gray-200 p-1 rounded-lg">
          {PRESETS.map((p) => (
            <button key={p.label} onClick={() => setPreset(p.days)} className="px-3 h-7 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer">
              {p.label}
            </button>
          ))}
        </div>
        <DateRange from={range.from} to={range.to} onChange={setRange} />
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value)}
          className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 cursor-pointer"
        >
          <option value="day">Daily</option>
          <option value="month">Monthly</option>
        </select>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <StatCard label="Net Sales" value={formatINR(s?.netSales)} hint="After discounts" icon={IndianRupee} loading={!s} />
        <StatCard label="Orders" value={s?.orders ?? 0} hint={`AOV ${formatINR(s?.avgOrderValue)}`} icon={ShoppingCart} tone="blue" loading={!s} />
        <StatCard label="Items Sold" value={s?.itemsSold ?? 0} hint="Units" icon={Package} tone="amber" loading={!s} />
        <StatCard label="Discounts" value={formatINR(s?.discounts)} hint="Coupons given" icon={Percent} tone="green" loading={!s} />
        <StatCard label="Cancelled" value={s?.cancelledOrders ?? 0} hint={`${formatINR(s?.cancelledValue)} lost`} icon={XCircle} tone="red" loading={!s} />
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-sm">Net sales by {groupBy === "month" ? "month" : "day"}</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <p className="text-xs text-gray-500 py-16 text-center">No sales in this period.</p>
          ) : (
            <ChartContainer config={{ netSales: { label: "Net sales", color: "#5A34FD" } }} className="aspect-auto h-[260px] w-full">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={20} />
                <YAxis tickLine={false} axisLine={false} width={50} tickFormatter={(v) => "₹" + new Intl.NumberFormat("en-IN", { notation: "compact" }).format(v)} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(v) => <span className="font-semibold">{formatINR(v)}</span>} />} />
                <Bar dataKey="netSales" fill="var(--color-netSales)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="bg-white lg:col-span-2 overflow-hidden">
          <CardHeader>
            <CardTitle className="text-sm">Top products</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-5">Product</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead className="text-right px-5">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(report?.topProducts || []).length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-xs text-gray-500 py-8">No data</TableCell></TableRow>
                )}
                {(report?.topProducts || []).map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="px-5 text-xs font-medium">{p.name}{p.sku && <span className="text-gray-400"> · {p.sku}</span>}</TableCell>
                    <TableCell className="text-xs">{p.quantity}</TableCell>
                    <TableCell className="text-right px-5 text-xs font-semibold">{formatINR(p.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Payment methods</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(report?.paymentMethods || []).length === 0 && <p className="text-xs text-gray-500 text-center py-6">No data</p>}
            {(report?.paymentMethods || []).map((m) => {
              const pct = s?.netSales ? (m.amount / s.netSales) * 100 : 0;
              return (
                <div key={m.method}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">{m.method} <span className="text-gray-400">({m.orders})</span></span>
                    <span className="font-semibold">{formatINR(m.amount)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#5A34FD] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="text-sm">Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                {["Period", "Orders", "Items", "Gross", "Discounts", "Shipping", "Tax", "Net Sales"].map((h, i) => (
                  <TableHead key={h} className={`${i ? "text-right" : ""} ${i === 0 ? "px-5" : ""} ${i === 7 ? "px-5" : ""}`}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(report?.rows || []).map((r) => (
                <TableRow key={r.period}>
                  <TableCell className="px-5 text-xs font-medium">{periodLabel(r.period, groupBy)}</TableCell>
                  <TableCell className="text-right text-xs">{r.orders}</TableCell>
                  <TableCell className="text-right text-xs">{r.itemsSold}</TableCell>
                  <TableCell className="text-right text-xs">{formatINR(r.grossSales)}</TableCell>
                  <TableCell className="text-right text-xs text-[#10B981]">{r.discounts ? `− ${formatINR(r.discounts)}` : "—"}</TableCell>
                  <TableCell className="text-right text-xs">{formatINR(r.shipping)}</TableCell>
                  <TableCell className="text-right text-xs">{formatINR(r.tax)}</TableCell>
                  <TableCell className="text-right px-5 text-xs font-semibold">{formatINR(r.netSales)}</TableCell>
                </TableRow>
              ))}
              {(report?.rows || []).length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-xs text-gray-500 py-8">No sales in this period.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
