import { IndianRupee, ShoppingCart, Package, Users } from "lucide-react";
import StatCard from "@/components/common/StatCard";
import { formatINR } from "@/lib/format";

const META = {
  revenue: { icon: IndianRupee, tone: "violet" },
  orders: { icon: ShoppingCart, tone: "blue" },
  products: { icon: Package, tone: "amber" },
  customers: { icon: Users, tone: "green" },
};

export default function StatsCard({ cards, loading }) {
  const list = cards || Object.keys(META).map((key) => ({ key, title: "", value: 0 }));
  return list.map((c) => (
    <StatCard
      key={c.key}
      label={c.title || "—"}
      value={c.isCurrency ? formatINR(c.value, { compact: c.value >= 100000 }) : Number(c.value).toLocaleString("en-IN")}
      growth={loading ? undefined : c.growth}
      icon={META[c.key]?.icon}
      tone={META[c.key]?.tone}
      loading={loading}
    />
  ));
}
