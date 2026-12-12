import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Mail, Phone, Package, Truck, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import api, { apiError, SERVER_URL } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import { OrderStatusBadge, PaymentStatusBadge } from "./StatusBadge";
import { ALLOWED_TRANSITIONS, ORDER_STATUS_STYLE, PAYMENT_STATUSES, PAYMENT_STATUS_STYLE } from "./orderConfig";

const field =
  "w-full h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#5A34FD]";

const imageSrc = (img) => (!img ? null : img.startsWith("http") ? img : `${SERVER_URL}uploads/products/${img}`);

export default function OrderDetailsSheet({ orderId, open, onOpenChange, onUpdated }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [meta, setMeta] = useState({ paymentStatus: "", courier: "", trackingNumber: "", notes: "" });

  const load = () => {
    if (!orderId) return;
    setLoading(true);
    api
      .post(`order/details/${orderId}`)
      .then((res) => {
        const o = res.data.data;
        setOrder(o);
        setNextStatus("");
        setNote("");
        setMeta({
          paymentStatus: o.paymentStatus,
          courier: o.courier || "",
          trackingNumber: o.trackingNumber || "",
          notes: o.notes || "",
        });
      })
      .catch((err) => toast.error(apiError(err, "Failed to load order")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, open]);

  const changeStatus = () => {
    if (!nextStatus) return;
    setSaving(true);
    api
      .post("order/status", { ids: [order._id], orderStatus: nextStatus, note })
      .then((res) => {
        toast.success(res.data.message);
        load();
        onUpdated?.();
      })
      .catch((err) => toast.error(apiError(err, "Failed to update status")))
      .finally(() => setSaving(false));
  };

  const saveMeta = () => {
    setSaving(true);
    api
      .put(`order/update/${order._id}`, meta)
      .then((res) => {
        toast.success(res.data.message);
        load();
        onUpdated?.();
      })
      .catch((err) => toast.error(apiError(err, "Failed to save")))
      .finally(() => setSaving(false));
  };

  const transitions = order ? ALLOWED_TRANSITIONS[order.orderStatus] || [] : [];
  const addr = order?.shippingAddress || {};

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full data-[side=right]:sm:max-w-xl p-0 gap-0 overflow-y-auto bg-[#FAFBFD]">
        {loading || !order ? (
          <div className="flex-1 flex items-center justify-center py-32">
            <SheetTitle className="sr-only">Order details</SheetTitle>
            <Loader2 className="w-6 h-6 animate-spin text-[#5A34FD]" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-5 bg-white border-b border-gray-100">
              <div className="flex items-center gap-2 flex-wrap pr-8">
                <SheetTitle className="text-lg font-bold text-gray-900">{order.orderNumber}</SheetTitle>
                <OrderStatusBadge status={order.orderStatus} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              <SheetDescription className="text-xs text-gray-500 mt-1">
                Placed on {formatDate(order.createdAt, true)} · {order.paymentMethod}
              </SheetDescription>
            </div>

            <div className="p-5 space-y-4">
              {/* Customer */}
              <section className="bg-white rounded-xl border border-gray-200/80 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</h3>
                <p className="text-sm font-semibold text-gray-900">{order.customer?.name}</p>
                <p className="text-xs text-gray-600 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> {order.customer?.email}
                </p>
                {order.customer?.phone && (
                  <p className="text-xs text-gray-600 flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5" /> {order.customer.phone}
                  </p>
                )}
                {(addr.line1 || addr.city) && (
                  <p className="text-xs text-gray-600 flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      {[addr.line1, addr.line2, addr.city, addr.state, addr.pincode, addr.country].filter(Boolean).join(", ")}
                    </span>
                  </p>
                )}
              </section>

              {/* Items */}
              <section className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider p-4 pb-2">
                  Items ({order.items.length})
                </h3>
                <div className="divide-y divide-gray-100">
                  {order.items.map((item, i) => (
                    <div key={i} className="px-4 py-3 flex items-center gap-3">
                      <div className="w-11 h-11 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                        {imageSrc(item.image) ? (
                          <img src={imageSrc(item.image)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-gray-500">
                          {item.sku && `SKU: ${item.sku} · `}
                          {formatINR(item.price)} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-gray-900">{formatINR(item.total)}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-gray-50/60 border-t border-gray-100 space-y-1.5 text-xs">
                  <Row label="Subtotal" value={formatINR(order.subtotal)} />
                  {order.discount > 0 && (
                    <Row
                      label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`}
                      value={`− ${formatINR(order.discount)}`}
                      valueCls="text-[#10B981]"
                    />
                  )}
                  <Row label="Shipping" value={order.shippingCharge ? formatINR(order.shippingCharge) : "Free"} />
                  {order.tax > 0 && <Row label="Tax" value={formatINR(order.tax)} />}
                  <div className="pt-1.5 border-t border-gray-200">
                    <Row label="Total" value={formatINR(order.totalAmount)} bold />
                  </div>
                </div>
              </section>

              {/* Update status */}
              <section className="bg-white rounded-xl border border-gray-200/80 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Update Status</h3>
                {transitions.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    This order is <b>{ORDER_STATUS_STYLE[order.orderStatus]?.label}</b> — no further status changes.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {transitions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setNextStatus(s)}
                          className={`px-3 h-8 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            nextStatus === s
                              ? "bg-[#5A34FD] text-white border-[#5A34FD]"
                              : "bg-white text-gray-700 border-gray-200 hover:border-[#5A34FD]/50"
                          }`}
                        >
                          {ORDER_STATUS_STYLE[s].label}
                        </button>
                      ))}
                    </div>
                    {nextStatus && (
                      <>
                        <Input
                          placeholder="Note (optional) — e.g. handed to courier"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          className="h-9 text-xs"
                        />
                        {(nextStatus === "cancelled" || nextStatus === "returned") && (
                          <p className="text-[11px] text-[#D97706]">
                            Stock will be added back. Paid orders will be marked as refunded.
                          </p>
                        )}
                        <Button
                          onClick={changeStatus}
                          disabled={saving}
                          className="h-9 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          Mark as {ORDER_STATUS_STYLE[nextStatus].label}
                        </Button>
                      </>
                    )}
                  </>
                )}
              </section>

              {/* Shipping & payment */}
              <section className="bg-white rounded-xl border border-gray-200/80 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> Shipping & Payment
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-gray-600">Courier</span>
                    <input
                      className={field}
                      value={meta.courier}
                      onChange={(e) => setMeta({ ...meta, courier: e.target.value })}
                      placeholder="Delhivery, Blue Dart…"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-gray-600">Tracking number</span>
                    <input
                      className={field}
                      value={meta.trackingNumber}
                      onChange={(e) => setMeta({ ...meta, trackingNumber: e.target.value })}
                    />
                  </label>
                  <label className="space-y-1 col-span-2">
                    <span className="text-[11px] font-medium text-gray-600">Payment status</span>
                    <select
                      className={field}
                      value={meta.paymentStatus}
                      onChange={(e) => setMeta({ ...meta, paymentStatus: e.target.value })}
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {PAYMENT_STATUS_STYLE[s].label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 col-span-2">
                    <span className="text-[11px] font-medium text-gray-600">Internal notes</span>
                    <Textarea
                      rows={2}
                      value={meta.notes}
                      onChange={(e) => setMeta({ ...meta, notes: e.target.value })}
                      className="text-xs resize-none"
                    />
                  </label>
                </div>
                {order.payment?.razorpayOrderId && (
                  <div className="rounded-lg bg-gray-50 border border-gray-100 p-3 text-[11px] text-gray-600 space-y-0.5">
                    <p className="font-semibold text-gray-800">Razorpay</p>
                    <p>Order ID: <span className="font-mono">{order.payment.razorpayOrderId}</span></p>
                    <p>
                      Payment ID:{" "}
                      <span className="font-mono">{order.payment.razorpayPaymentId || "— not paid —"}</span>
                    </p>
                    {order.payment.paidAt && <p>Paid on {formatDate(order.payment.paidAt, true)}</p>}
                  </div>
                )}
                <Button
                  variant="outline"
                  onClick={saveMeta}
                  disabled={saving}
                  className="h-9 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save changes
                </Button>
              </section>

              {/* Timeline */}
              <section className="bg-white rounded-xl border border-gray-200/80 p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Timeline</h3>
                <ol className="space-y-3">
                  {[...(order.statusHistory || [])].reverse().map((h, i) => (
                    <li key={i} className="flex gap-3">
                      <CheckCircle2
                        className="w-4 h-4 mt-0.5 shrink-0"
                        style={{ color: ORDER_STATUS_STYLE[h.status]?.color }}
                      />
                      <div>
                        <p className="text-xs font-semibold text-gray-900">{ORDER_STATUS_STYLE[h.status]?.label}</p>
                        {h.note && <p className="text-[11px] text-gray-600">{h.note}</p>}
                        <p className="text-[11px] text-gray-400">{formatDate(h.date, true)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value, bold, valueCls = "" }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "text-sm font-bold text-gray-900" : "text-gray-600"}`}>
      <span>{label}</span>
      <span className={valueCls}>{value}</span>
    </div>
  );
}
