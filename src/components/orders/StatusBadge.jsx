import { ORDER_STATUS_STYLE, PAYMENT_STATUS_STYLE } from "./orderConfig";

export function OrderStatusBadge({ status }) {
  const s = ORDER_STATUS_STYLE[status] || ORDER_STATUS_STYLE.pending;
  return (
    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap ${s.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const s = PAYMENT_STATUS_STYLE[status] || PAYMENT_STATUS_STYLE.pending;
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap ${s.cls}`}>{s.label}</span>
  );
}
