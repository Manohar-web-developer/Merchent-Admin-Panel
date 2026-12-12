import { CheckCircle2, IndianRupee, RotateCcw, Wallet } from "lucide-react";
import OrdersList from "@/components/orders/OrdersList";
import StatCard from "@/components/common/StatCard";
import { formatINR } from "@/lib/format";

export default function DeliveredOrders() {
  return (
    <OrdersList
      title="Delivered Orders"
      subtitle="Completed orders. Mark returns from here when a customer sends an item back."
      crumbs={[{ label: "Orders", to: "/orders" }, { label: "Delivered" }]}
      statuses={["delivered"]}
      bulkStatuses={["returned"]}
      renderStats={(s, loading) => {
        const avg = s?.delivered ? s.deliveredValue / s.delivered : 0;
        return (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <StatCard label="Delivered" value={s?.delivered ?? 0} hint="All time" icon={CheckCircle2} tone="green" loading={loading} />
            <StatCard label="Delivered Value" value={formatINR(s?.deliveredValue, { compact: true })} hint="Revenue earned" icon={IndianRupee} loading={loading} />
            <StatCard label="Avg. Order" value={formatINR(avg)} hint="Per delivered order" icon={Wallet} tone="blue" loading={loading} />
            <StatCard label="Returned" value={s?.returned ?? 0} hint={formatINR(s?.returnedValue) + " refunded"} icon={RotateCcw} tone="red" loading={loading} />
          </div>
        );
      }}
    />
  );
}
