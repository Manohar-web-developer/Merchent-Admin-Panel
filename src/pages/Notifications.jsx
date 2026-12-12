import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, BellOff, Loader2, MessageSquareQuote, RefreshCw, ShoppingBag } from "lucide-react";
import useNotifications from "@/lib/useNotifications";
import { formatDate, formatINR } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import OrderDetailsSheet from "@/components/orders/OrderDetailsSheet";

export default function Notifications() {
  const n = useNotifications();
  const [orderId, setOrderId] = useState(null);

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Notifications"
        subtitle="Things that need your attention right now. Refreshes every minute."
        actions={
          <button onClick={n.reload} className="h-9 px-3 rounded-xl border border-gray-200 bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      {n.loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#5A34FD]" />
        </div>
      ) : n.total === 0 ? (
        <Card className="bg-white rounded-xl border border-gray-200/80">
          <CardContent className="py-16 text-center">
            <BellOff className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-900">You're all caught up</p>
            <p className="text-xs text-gray-500 mt-1">No new orders, low stock or reviews waiting.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Section
            icon={ShoppingBag}
            tone="bg-[#FEF3C7] text-[#D97706]"
            title={`${n.pendingOrderCount} new order${n.pendingOrderCount === 1 ? "" : "s"} to confirm`}
            link="/orders/pending"
            show={n.pendingOrderCount > 0}
          >
            {n.pendingOrders.map((o) => (
              <button
                key={o._id}
                onClick={() => setOrderId(o._id)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-gray-50 text-left cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-gray-900">
                    {o.orderNumber} · {o.customer?.name}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {formatDate(o.createdAt, true)} · {o.paymentMethod}
                  </p>
                </div>
                <span className="text-xs font-semibold">{formatINR(o.totalAmount)}</span>
              </button>
            ))}
          </Section>

          <Section
            icon={AlertTriangle}
            tone="bg-[#FEE2E2] text-[#EF4444]"
            title={`${n.lowStock.length} product${n.lowStock.length === 1 ? "" : "s"} running low`}
            link="/products"
            show={n.lowStock.length > 0}
          >
            {n.lowStock.map((p) => (
              <div key={p._id} className="px-4 py-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-gray-900 truncate">{p.name}</p>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${p.stockQuantity <= 0 ? "bg-[#FEE2E2] text-[#EF4444]" : "bg-[#FEF3C7] text-[#D97706]"}`}>
                  {p.stockQuantity <= 0 ? "Out of stock" : `${p.stockQuantity} left`}
                </span>
              </div>
            ))}
          </Section>

          <Section
            icon={MessageSquareQuote}
            tone="bg-[#F0EEFF] text-[#5A34FD]"
            title={`${n.pendingReviewCount} review${n.pendingReviewCount === 1 ? "" : "s"} waiting for approval`}
            link="/website/testimonials"
            show={n.pendingReviewCount > 0}
          >
            {n.pendingReviews.map((r) => (
              <div key={r._id} className="px-4 py-3">
                <p className="text-xs font-semibold text-gray-900">
                  {r.customerName} · {"★".repeat(r.rating)}
                </p>
                <p className="text-[11px] text-gray-500 line-clamp-1">{r.reviewContent}</p>
              </div>
            ))}
          </Section>
        </>
      )}

      <OrderDetailsSheet orderId={orderId} open={Boolean(orderId)} onOpenChange={(o) => !o && setOrderId(null)} onUpdated={n.reload} />
    </div>
  );
}

function Section({ icon: Icon, tone, title, link, show, children }) {
  if (!show) return null;
  return (
    <Card className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
      <CardContent className="p-0">
        <div className="p-4 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${tone}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
          </div>
          <Link to={link} className="text-xs font-bold text-[#5A34FD]">View all</Link>
        </div>
        <div className="divide-y divide-gray-100">{children}</div>
      </CardContent>
    </Card>
  );
}
