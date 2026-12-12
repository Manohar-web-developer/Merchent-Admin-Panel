import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Minus, Plus, Search, Trash2, ShoppingCart, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { PAYMENT_METHODS, PAYMENT_STATUSES, PAYMENT_STATUS_STYLE } from "./orderConfig";

const field =
  "w-full h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#5A34FD] placeholder:text-gray-400";

const EMPTY = {
  customer: { name: "", email: "", phone: "" },
  shippingAddress: { line1: "", line2: "", city: "", state: "", pincode: "", country: "India" },
  paymentMethod: "COD",
  paymentStatus: "pending",
  shippingCharge: "",
  couponCode: "",
  notes: "",
};

const priceOf = (p) => (p.salePrice > 0 ? p.salePrice : p.RegularPrice) || 0;

export default function CreateOrderDialog({ open, onOpenChange, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [items, setItems] = useState([]); // { product, name, price, stock, quantity }
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      setForm(EMPTY);
      setItems([]);
      setQuery("");
      setResults([]);
      setCoupon(null);
    }
  }, [open]);

  // Debounced product search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      setSearching(true);
      api
        .post("products/view", { name: query.trim(), limit: 6, status: "Active" })
        .then((res) => setResults(res.data._data || []))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const discount = coupon?.discount || 0;
  const shipping = Number(form.shippingCharge) || 0;
  const total = Math.max(subtotal - discount, 0) + shipping;

  // Re-validate coupon if cart changes
  useEffect(() => {
    setCoupon(null);
  }, [subtotal]);

  const set = (path, value) => {
    const [a, b] = path.split(".");
    setForm((f) => (b ? { ...f, [a]: { ...f[a], [b]: value } } : { ...f, [a]: value }));
  };

  const addProduct = (p) => {
    if (p.stockQuantity <= 0) return toast.error(`"${p.name}" is out of stock`);
    setItems((prev) => {
      const found = prev.find((i) => i.product === p._id);
      if (found)
        return prev.map((i) =>
          i.product === p._id ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) } : i
        );
      return [...prev, { product: p._id, name: p.name, price: priceOf(p), stock: p.stockQuantity, quantity: 1 }];
    });
    setQuery("");
    setResults([]);
  };

  const changeQty = (id, delta) =>
    setItems((prev) =>
      prev.map((i) => (i.product === id ? { ...i, quantity: Math.max(1, Math.min(i.stock, i.quantity + delta)) } : i))
    );

  const applyCoupon = () => {
    if (!form.couponCode.trim()) return;
    api
      .post("coupon/validate", { code: form.couponCode, orderAmount: subtotal })
      .then((res) => {
        setCoupon({ code: res.data.coupon.code, discount: res.data.discount });
        toast.success(`Coupon applied: −${formatINR(res.data.discount)}`);
      })
      .catch((err) => {
        setCoupon(null);
        toast.error(apiError(err, "Invalid coupon"));
      });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.customer.name.trim() || !form.customer.email.trim())
      return toast.error("Customer name and email are required");
    if (!items.length) return toast.error("Add at least one product");

    setSaving(true);
    api
      .post("order/create", {
        ...form,
        shippingCharge: shipping,
        couponCode: coupon?.code || "",
        items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
      })
      .then((res) => {
        toast.success(`${res.data.result.orderNumber} created`);
        onOpenChange(false);
        onCreated?.();
      })
      .catch((err) => toast.error(apiError(err, "Failed to create order")))
      .finally(() => setSaving(false));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[92vh] overflow-y-auto p-0 gap-0 bg-white">
        <div className="p-5 border-b border-gray-100">
          <DialogTitle className="text-lg font-bold text-gray-900">Create Order</DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Manual order for phone / WhatsApp / offline sales. Stock is deducted automatically.
          </DialogDescription>
        </div>

        <form onSubmit={submit} className="p-5 grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left: customer & address */}
          <div className="lg:col-span-2 space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</h4>
              <input className={field} placeholder="Full name *" value={form.customer.name} onChange={(e) => set("customer.name", e.target.value)} />
              <input className={field} type="email" placeholder="Email *" value={form.customer.email} onChange={(e) => set("customer.email", e.target.value)} />
              <input className={field} placeholder="Phone" value={form.customer.phone} onChange={(e) => set("customer.phone", e.target.value)} />
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Shipping address</h4>
              <input className={field} placeholder="Address line 1" value={form.shippingAddress.line1} onChange={(e) => set("shippingAddress.line1", e.target.value)} />
              <input className={field} placeholder="Address line 2" value={form.shippingAddress.line2} onChange={(e) => set("shippingAddress.line2", e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <input className={field} placeholder="City" value={form.shippingAddress.city} onChange={(e) => set("shippingAddress.city", e.target.value)} />
                <input className={field} placeholder="State" value={form.shippingAddress.state} onChange={(e) => set("shippingAddress.state", e.target.value)} />
                <input className={field} placeholder="Pincode" value={form.shippingAddress.pincode} onChange={(e) => set("shippingAddress.pincode", e.target.value)} />
                <input className={field} placeholder="Country" value={form.shippingAddress.country} onChange={(e) => set("shippingAddress.country", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-gray-600">Payment method</span>
                <select className={field} value={form.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)}>
                  {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-gray-600">Payment status</span>
                <select className={field} value={form.paymentStatus} onChange={(e) => set("paymentStatus", e.target.value)}>
                  {PAYMENT_STATUSES.filter((s) => s !== "refunded").map((s) => (
                    <option key={s} value={s}>{PAYMENT_STATUS_STYLE[s].label}</option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              className={`${field} h-16 py-2 resize-none`}
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>

          {/* Right: products & summary */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Products</h4>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input className={`${field} pl-9`} placeholder="Search products by name…" value={query} onChange={(e) => setQuery(e.target.value)} />
              {searching && <Loader2 className="w-4 h-4 animate-spin text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />}
              {results.length > 0 && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {results.map((p) => (
                    <button
                      type="button"
                      key={p._id}
                      onClick={() => addProduct(p)}
                      className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#F0EEFF] cursor-pointer"
                    >
                      <span className="text-xs font-medium text-gray-900 truncate">{p.name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0 ml-2">
                        {formatINR(priceOf(p))} · {p.stockQuantity} in stock
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 min-h-24">
              {items.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400 flex flex-col items-center gap-1.5">
                  <ShoppingCart className="w-5 h-5" />
                  Search and add products
                </div>
              ) : (
                items.map((i) => (
                  <div key={i.product} className="px-3 py-2.5 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 truncate">{i.name}</p>
                      <p className="text-[11px] text-gray-500">{formatINR(i.price)} each</p>
                    </div>
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button type="button" onClick={() => changeQty(i.product, -1)} className="w-7 h-7 flex items-center justify-center cursor-pointer text-gray-600">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">{i.quantity}</span>
                      <button type="button" onClick={() => changeQty(i.product, 1)} className="w-7 h-7 flex items-center justify-center cursor-pointer text-gray-600">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-semibold w-20 text-right">{formatINR(i.price * i.quantity)}</span>
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((x) => x.product !== i.product))}
                      className="text-gray-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-gray-600">Shipping charge (₹)</span>
                <input className={field} type="number" min="0" value={form.shippingCharge} onChange={(e) => set("shippingCharge", e.target.value)} placeholder="0" />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-medium text-gray-600">Coupon code</span>
                <div className="flex gap-1.5">
                  <input
                    className={`${field} uppercase`}
                    value={form.couponCode}
                    onChange={(e) => {
                      set("couponCode", e.target.value);
                      setCoupon(null);
                    }}
                    placeholder="SAVE10"
                  />
                  <Button type="button" variant="outline" onClick={applyCoupon} disabled={!items.length} className="h-9 px-2.5 cursor-pointer">
                    <TicketPercent className="w-4 h-4" />
                  </Button>
                </div>
              </label>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-[#10B981]"><span>Discount ({coupon.code})</span><span>− {formatINR(discount)}</span></div>
              )}
              <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shipping ? formatINR(shipping) : "Free"}</span></div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                <span>Total</span><span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-xs cursor-pointer">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="h-9 text-xs bg-[#5A34FD] hover:bg-[#4C2BD8] text-white cursor-pointer">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create Order
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
