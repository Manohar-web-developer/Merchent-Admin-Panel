import { Outlet, useLocation } from "react-router-dom";
import { ShoppingCart, Clock, Truck, IndianRupee } from "lucide-react";
import OrdersList from "@/components/orders/OrdersList";
import StatCard from "@/components/common/StatCard";
import { formatINR } from "@/lib/format";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending", statuses: ["pending"] },
  { value: "confirmed", label: "Confirmed", statuses: ["confirmed"] },
  { value: "processing", label: "Processing", statuses: ["processing"] },
  { value: "shipped", label: "Shipped", statuses: ["shipped"] },
  { value: "delivered", label: "Delivered", statuses: ["delivered"] },
  { value: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
  { value: "returned", label: "Returned", statuses: ["returned"] },
];

export default function Orders() {
  const { pathname } = useLocation();
  if (pathname !== "/orders") return <Outlet />;

  return (
    <OrdersList
      title="Orders"
      subtitle="Track, fulfil and manage every order in one place."
      tabs={TABS}
      allowCreate
      bulkStatuses={["confirmed", "processing", "shipped", "delivered", "cancelled"]}
      renderStats={(s, loading) => (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <StatCard label="Total Orders" value={s?.all ?? 0} hint="All time" icon={ShoppingCart} loading={loading} />
          <StatCard
            label="To Fulfil"
            value={(s?.pending || 0) + (s?.confirmed || 0) + (s?.processing || 0)}
            hint="Pending + confirmed + processing"
            icon={Clock}
            tone="amber"
            loading={loading}
          />
          <StatCard label="In Transit" value={s?.shipped ?? 0} hint="Shipped, not delivered" icon={Truck} tone="blue" loading={loading} />
          <StatCard
            label="Order Value"
            value={formatINR(s?.allValue, { compact: true })}
            hint="All orders (incl. cancelled)"
            icon={IndianRupee}
            tone="green"
            loading={loading}
          />
        </div>
      )}
    />
  );
}
