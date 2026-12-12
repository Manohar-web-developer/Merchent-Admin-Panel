export const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];
export const PAYMENT_METHODS = ["COD", "Razorpay", "UPI", "Card", "NetBanking", "Wallet"];

// Keep in sync with backend Order.controllers.js
export const ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "processing", "shipped", "delivered", "cancelled"],
  confirmed: ["processing", "shipped", "delivered", "cancelled"],
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "returned", "cancelled"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export const ORDER_STATUS_STYLE = {
  pending: { label: "Pending", cls: "bg-[#FEF3C7] text-[#D97706]", dot: "bg-[#D97706]", color: "#f59e0b" },
  confirmed: { label: "Confirmed", cls: "bg-[#E0F2FE] text-[#0284C7]", dot: "bg-[#0284C7]", color: "#0ea5e9" },
  processing: { label: "Processing", cls: "bg-[#F0EEFF] text-[#5A34FD]", dot: "bg-[#5A34FD]", color: "#5A34FD" },
  shipped: { label: "Shipped", cls: "bg-[#E0E7FF] text-[#4338CA]", dot: "bg-[#4338CA]", color: "#6366f1" },
  delivered: { label: "Delivered", cls: "bg-[#E6F8EF] text-[#10B981]", dot: "bg-[#10B981]", color: "#22c55e" },
  cancelled: { label: "Cancelled", cls: "bg-[#FEE2E2] text-[#EF4444]", dot: "bg-[#EF4444]", color: "#ef4444" },
  returned: { label: "Returned", cls: "bg-gray-100 text-gray-600", dot: "bg-gray-500", color: "#64748b" },
};

export const PAYMENT_STATUS_STYLE = {
  pending: { label: "Unpaid", cls: "bg-[#FEF3C7] text-[#D97706]" },
  paid: { label: "Paid", cls: "bg-[#E6F8EF] text-[#10B981]" },
  failed: { label: "Failed", cls: "bg-[#FEE2E2] text-[#EF4444]" },
  refunded: { label: "Refunded", cls: "bg-gray-100 text-gray-600" },
};
