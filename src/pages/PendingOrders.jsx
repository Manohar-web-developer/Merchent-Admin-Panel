import { Clock, PackageCheck, Truck, IndianRupee } from "lucide-react";
import OrdersList from "@/components/orders/OrdersList";
import StatCard from "@/components/common/StatCard";
import { formatINR } from "@/lib/format";

const OPEN = ["pending", "confirmed", "processing", "shipped"];

const TABS = [
  { value: "open", label: "All open", statuses: OPEN },
  { value: "pending", label: "Pending", statuses: ["pending"] },
  { value: "confirmed", label: "Confirmed", statuses: ["confirmed"] },
  { value: "processing", label: "Processing", statuses: ["processing"] },
  { value: "shipped", label: "Shipped", statuses: ["shipped"] },
];

export default function PendingOrders() {
  return (
    <OrdersList
      title="Pending Orders"
      subtitle="Orders waiting for confirmation, packing or delivery."
      crumbs={[{ label: "Orders", to: "/orders" }, { label: "Pending" }]}
      statuses={OPEN}
      tabs={TABS}
      bulkStatuses={["confirmed", "processing", "shipped", "delivered", "cancelled"]}
      renderStats={(s, loading) => {
        const value = OPEN.reduce((sum, st) => sum + (s?.[`${st}Value`] || 0), 0);
        return (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <StatCard label="New" value={s?.pending ?? 0} hint="Need confirmation" icon={Clock} tone="amber" loading={loading} />
            <StatCard
              label="To Pack"
              value={(s?.confirmed || 0) + (s?.processing || 0)}
              hint="Confirmed + processing"
              icon={PackageCheck}
              loading={loading}
            />
            <StatCard label="Shipped" value={s?.shipped ?? 0} hint="On the way" icon={Truck} tone="blue" loading={loading} />
            <StatCard label="Pending Value" value={formatINR(value, { compact: true })} hint="Awaiting delivery" icon={IndianRupee} tone="green" loading={loading} />
          </div>
        );
      }}
    />
  );
}
