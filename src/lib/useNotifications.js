import { useCallback, useEffect, useState } from "react";
import api from "./api";

// Pulls things that need the admin's attention from existing APIs.
export default function useNotifications() {
  const [data, setData] = useState({ pendingOrders: [], pendingOrderCount: 0, lowStock: [], pendingReviews: [], pendingReviewCount: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    Promise.allSettled([
      api.post("order/view", { orderStatus: ["pending"], limit: 10, sort: "newest" }),
      api.post("dashboard/stats"),
      api.post("testimonial/view", { status: "pending", limit: 5, sortNumber: -2 }),
    ])
      .then(([orders, stats, reviews]) => {
        const o = orders.status === "fulfilled" ? orders.value.data : {};
        const s = stats.status === "fulfilled" ? stats.value.data.data : {};
        const r = reviews.status === "fulfilled" ? reviews.value.data : {};
        setData({
          pendingOrders: o._data || [],
          pendingOrderCount: o.pagination?.totalRecords || 0,
          lowStock: s?.lowStock || [],
          pendingReviews: r._data || [],
          pendingReviewCount: r.pagination?.totalRecords || 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000); // refresh every minute
    return () => clearInterval(t);
  }, [load]);

  const total = data.pendingOrderCount + data.lowStock.length + data.pendingReviewCount;
  return { ...data, total, loading, reload: load };
}
