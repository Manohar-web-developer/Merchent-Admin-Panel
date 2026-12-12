import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";
import { formatINR, toISODate } from "@/lib/format";

const chartConfig = {
  revenue: { label: "Revenue", color: "#5A34FD" },
};

export default function SalesChart({ days = 30 }) {
  const [data, setData] = useState([]);
  const [totals, setTotals] = useState({ revenue: 0, orders: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const to = new Date();
    const from = new Date(Date.now() - (days - 1) * 86400000);
    setLoading(true);
    api
      .post("dashboard/sales", { dateFrom: toISODate(from), dateTo: toISODate(to) })
      .then((res) => {
        setData(res.data.data || []);
        setTotals(res.data.totals || { revenue: 0, orders: 0 });
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [days]);

  return (
    <Card className="pt-0 bg-white">
      <CardHeader className="flex items-center gap-2 border-b py-5">
        <div className="grid flex-1 gap-1">
          <CardTitle>Sales Overview</CardTitle>
          <CardDescription className="text-xs">
            {formatINR(totals.revenue)} from {totals.orders} orders · last {days} days
          </CardDescription>
        </div>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(v) => new Date(v).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={50}
              tickFormatter={(v) => "₹" + new Intl.NumberFormat("en-IN", { notation: "compact" }).format(v)}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(v) => new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  formatter={(value) => <span className="font-semibold">{formatINR(value)}</span>}
                  indicator="dot"
                />
              }
            />
            <Area dataKey="revenue" type="monotone" fill="url(#fillRevenue)" stroke="var(--color-revenue)" strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
