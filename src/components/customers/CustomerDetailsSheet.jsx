import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { formatDate, formatINR, initials } from "@/lib/format";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/StatusBadge";
import OrderDetailsSheet from "@/components/orders/OrderDetailsSheet";

export default function CustomerDetailsSheet({ email, open, onOpenChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const load = () => {
    if (!email) return;
    setLoading(true);
    api
      .post("customer/details", { email })
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(apiError(err, "Failed to load customer")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, open]);

  const addr = data?.address || {};

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full data-[side=right]:sm:max-w-lg p-0 gap-0 overflow-y-auto bg-[#FAFBFD]">
          {loading || !data ? (
            <div className="flex-1 flex items-center justify-center py-32">
              <SheetTitle className="sr-only">Customer details</SheetTitle>
              <Loader2 className="w-6 h-6 animate-spin text-[#5A34FD]" />
            </div>
          ) : (
            <>
              <div className="p-5 bg-white border-b border-gray-100 flex items-center gap-3 pr-12">
                <div className="w-12 h-12 rounded-full bg-[#F0EEFF] text-[#5A34FD] flex items-center justify-center font-bold">
                  {initials(data.name)}
                </div>
                <div className="min-w-0">
                  <SheetTitle className="text-lg font-bold text-gray-900 truncate">{data.name}</SheetTitle>
                  <SheetDescription className="text-xs text-gray-500">
                    {data.registered ? "Registered customer" : "Guest customer"} · since {formatDate(data.joinedAt)}
                  </SheetDescription>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    ["Orders", data.totalOrders],
                    ["Total spent", formatINR(data.totalSpent)],
                    ["Avg. order", formatINR(data.avgOrderValue)],
                  ].map(([l, v]) => (
                    <div key={l} className="bg-white rounded-xl border border-gray-200/80 p-3">
                      <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{l}</p>
                      <p className="text-sm font-bold text-gray-900 mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>

                <section className="bg-white rounded-xl border border-gray-200/80 p-4 space-y-2">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</h3>
                  <p className="text-xs text-gray-700 flex items-center gap-2"><Mail className="w-3.5 h-3.5" /> {data.email}</p>
                  {data.phone && <p className="text-xs text-gray-700 flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> {data.phone}</p>}
                  {(addr.line1 || addr.city) && (
                    <p className="text-xs text-gray-700 flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      {[addr.line1, addr.line2, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                    </p>
                  )}
                </section>

                <section className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider p-4 pb-2">Order history</h3>
                  {data.orders.length === 0 ? (
                    <p className="px-4 pb-4 text-xs text-gray-500">No orders yet.</p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {data.orders.map((o) => (
                        <button
                          key={o._id}
                          onClick={() => setOrderId(o._id)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-gray-50 text-left cursor-pointer"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#5A34FD]">{o.orderNumber}</p>
                            <p className="text-[11px] text-gray-500">{formatDate(o.createdAt)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <PaymentStatusBadge status={o.paymentStatus} />
                            <OrderStatusBadge status={o.orderStatus} />
                            <span className="text-xs font-semibold w-20 text-right">{formatINR(o.totalAmount)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <OrderDetailsSheet orderId={orderId} open={Boolean(orderId)} onOpenChange={(o) => !o && setOrderId(null)} onUpdated={load} />
    </>
  );
}
