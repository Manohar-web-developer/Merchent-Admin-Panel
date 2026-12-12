import { useEffect, useState } from "react";
import { Label, Pie, PieChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import api from "@/lib/api";
import { toISODate } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_STYLE } from "@/components/orders/orderConfig";

const chartConfig = Object.fromEntries(
  ORDER_STATUSES.map((s) => [ORDER_STATUS_STYLE[s].label, { label: ORDER_STATUS_STYLE[s].label, color: ORDER_STATUS_STYLE[s].color }])
);

export default function OrderChart({ days = 30 }) {
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const from = new Date(Date.now() - (days - 1) * 86400000);
    api
      .post("dashboard/order-status", { dateFrom: toISODate(from), dateTo: toISODate(new Date()) })
      .then((res) => {
        setCounts(res.data.data || {});
        setTotal(res.data.total || 0);
      })
      .catch(() => setCounts({}));
  }, [days]);

  const pieData = ORDER_STATUSES.map((s) => ({
    status: ORDER_STATUS_STYLE[s].label,
    value: counts[s] || 0,
    fill: ORDER_STATUS_STYLE[s].color,
  }));
  const visible = pieData.filter((d) => d.value > 0);

  return (
    <Card className="flex flex-col bg-white">
      <CardHeader className="pb-0">
        <CardTitle>Order Status</CardTitle>
        <CardDescription className="text-xs">Last {days} days</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col sm:flex-row items-center gap-4 pb-4">
        <ChartContainer config={chartConfig} className="mx-auto aspect-square w-full max-h-[230px] max-w-[230px]">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={visible.length ? visible : [{ status: "No orders", value: 1, fill: "#e5e7eb" }]}
              dataKey="value"
              nameKey="status"
              innerRadius={60}
              strokeWidth={4}
            >
              <Label
                content={({ viewBox }) =>
                  viewBox && "cx" in viewBox ? (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                        {total.toLocaleString("en-IN")}
                      </tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 22} className="fill-muted-foreground text-xs">
                        Orders
                      </tspan>
                    </text>
                  ) : null
                }
              />
            </Pie>
          </PieChart>
        </ChartContainer>

        <div className="flex flex-col justify-center gap-2 w-full sm:w-auto sm:min-w-[170px]">
          {pieData.map((item) => (
            <div key={item.status} className="flex items-center gap-2.5 text-xs">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
              <span className="flex-1 text-gray-600">{item.status}</span>
              <span className="font-semibold text-gray-900">{item.value}</span>
              <span className="text-gray-400 w-9 text-right">{total ? Math.round((item.value / total) * 100) : 0}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
