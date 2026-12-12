import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Shuffle } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { toISODate } from "@/lib/format";

const field =
  "w-full h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#5A34FD] placeholder:text-gray-400";

const EMPTY = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxDiscount: "",
  usageLimit: "",
  startDate: toISODate(new Date()),
  endDate: "",
  status: true,
};

const randomCode = () => "SAVE" + Math.random().toString(36).slice(2, 7).toUpperCase();

export default function CouponFormDialog({ open, onOpenChange, coupon, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(coupon);

  useEffect(() => {
    if (!open) return;
    setForm(
      coupon
        ? {
            code: coupon.code,
            description: coupon.description || "",
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minOrderAmount: coupon.minOrderAmount || "",
            maxDiscount: coupon.maxDiscount || "",
            usageLimit: coupon.usageLimit || "",
            startDate: toISODate(coupon.startDate),
            endDate: coupon.endDate ? toISODate(coupon.endDate) : "",
            status: coupon.status,
          }
        : EMPTY
    );
  }, [open, coupon]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.code.trim()) return toast.error("Coupon code is required");
    if (!(Number(form.discountValue) > 0)) return toast.error("Discount value must be greater than 0");
    if (form.discountType === "percentage" && Number(form.discountValue) > 100)
      return toast.error("Percentage cannot be more than 100");

    setSaving(true);
    const req = isEdit ? api.put(`coupon/update/${coupon._id}`, form) : api.post("coupon/create", form);
    req
      .then((res) => {
        toast.success(res.data.message);
        onOpenChange(false);
        onSaved?.();
      })
      .catch((err) => toast.error(apiError(err, "Failed to save coupon")))
      .finally(() => setSaving(false));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-white max-h-[92vh] overflow-y-auto">
        <div className="p-5 border-b border-gray-100">
          <DialogTitle className="text-lg font-bold text-gray-900">{isEdit ? "Edit Coupon" : "Create Coupon"}</DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Discount codes customers can apply at checkout.
          </DialogDescription>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5">
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-gray-700">Coupon code *</span>
            <div className="flex gap-1.5">
              <input className={`${field} uppercase font-semibold tracking-wider`} value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase().replace(/\s/g, ""))} placeholder="DIWALI20" />
              <Button type="button" variant="outline" className="h-9 px-2.5 cursor-pointer" onClick={() => set("code", randomCode())} title="Generate">
                <Shuffle className="w-4 h-4" />
              </Button>
            </div>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-semibold text-gray-700">Description</span>
            <input className={field} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="20% off on festive collection" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Discount type</span>
              <select className={field} value={form.discountType} onChange={(e) => set("discountType", e.target.value)}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed amount (₹)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">
                Value * {form.discountType === "percentage" ? "(%)" : "(₹)"}
              </span>
              <input className={field} type="number" min="0" step="0.01" value={form.discountValue} onChange={(e) => set("discountValue", e.target.value)} />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Min. order (₹)</span>
              <input className={field} type="number" min="0" value={form.minOrderAmount} onChange={(e) => set("minOrderAmount", e.target.value)} placeholder="0 = no minimum" />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Max discount (₹)</span>
              <input
                className={`${field} disabled:bg-gray-50`}
                type="number"
                min="0"
                disabled={form.discountType === "fixed"}
                value={form.discountType === "fixed" ? "" : form.maxDiscount}
                onChange={(e) => set("maxDiscount", e.target.value)}
                placeholder="0 = no cap"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Start date</span>
              <input className={field} type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">End date</span>
              <input className={field} type="date" min={form.startDate} value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Usage limit</span>
              <input className={field} type="number" min="0" value={form.usageLimit} onChange={(e) => set("usageLimit", e.target.value)} placeholder="0 = unlimited" />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-gray-700">Status</span>
              <select className={field} value={form.status ? "1" : "0"} onChange={(e) => set("status", e.target.value === "1")}>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-xs cursor-pointer">Cancel</Button>
            <Button type="submit" disabled={saving} className="h-9 text-xs bg-[#5A34FD] hover:bg-[#4C2BD8] text-white cursor-pointer">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? "Update Coupon" : "Create Coupon"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
