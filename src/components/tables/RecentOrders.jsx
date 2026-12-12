import TableHeading from "./TableHeading";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatINR, initials } from "@/lib/format";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/StatusBadge";

export default function RecentOrders({ orders = [], loading, onOpen }) {
  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200/80">
      <TableHeading title="Recent Orders" link="/orders" />
      <div className="pt-4 overflow-x-auto">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-xs text-gray-500">
                  No orders yet.
                </TableCell>
              </TableRow>
            )}
            {orders.map((o) => (
              <TableRow key={o._id} className="cursor-pointer" onClick={() => onOpen?.(o._id)}>
                <TableCell className="font-semibold text-[#5A34FD] text-xs">{o.orderNumber}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#F0EEFF] text-[#5A34FD] text-[10px] font-bold flex items-center justify-center">
                      {initials(o.customer?.name)}
                    </span>
                    <span className="text-xs font-medium">{o.customer?.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-gray-500">{formatDate(o.createdAt)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <PaymentStatusBadge status={o.paymentStatus} />
                    <span className="text-[11px] text-gray-400">{o.paymentMethod}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right text-xs font-semibold">{formatINR(o.totalAmount)}</TableCell>
                <TableCell className="text-right">
                  <OrderStatusBadge status={o.orderStatus} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
