import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Package, Trophy } from "lucide-react";
import StatsCard from "@/components/cards/StatsCard";
import OrderChart from "@/components/charts/OrderChart";
import SalesChart from "@/components/Data/SalesChart";
import DSHeding from "@/components/layout/DSHeding";
import RecentOrders from "@/components/tables/RecentOrders";
import OrderDetailsSheet from "@/components/orders/OrderDetailsSheet";
import api, { apiError } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderId, setOrderId] = useState(null);

  const load = () => {
    api
      .post("dashboard/stats")
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(apiError(err, "Failed to load dashboard")))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const imgUrl = (img) => (!img ? null : img.startsWith("http") ? img : `${data?.product_image_url}${img}`);

  return (
    <div className="bg-[#FAFBFD] min-h-full p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <DSHeding days={days} onDaysChange={setDays} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatsCard cards={data?.cards} loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          <SalesChart days={days} />
        </div>
        <div className="lg:col-span-2">
          <OrderChart days={days} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MiniList
          title="Top Selling Products"
          icon={Trophy}
          empty="No sales yet."
          items={(data?.topProducts || []).map((p) => ({
            key: p._id,
            img: imgUrl(p.image),
            name: p.name,
            right: formatINR(p.revenue),
            sub: `${p.quantity} sold`,
          }))}
        />
        <MiniList
          title="Low Stock"
          icon={AlertTriangle}
          link="/products"
          empty="All products are well stocked 🎉"
          items={(data?.lowStock || []).map((p) => ({
            key: p._id,
            img: imgUrl(p.images?.[0]),
            name: p.name,
            sub: p.sku ? `SKU: ${p.sku}` : "",
            right: (
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${p.stockQuantity <= 0 ? "bg-[#FEE2E2] text-[#EF4444]" : "bg-[#FEF3C7] text-[#D97706]"}`}>
                {p.stockQuantity <= 0 ? "Out of stock" : `${p.stockQuantity} left`}
              </span>
            ),
          }))}
        />
      </div>

      <RecentOrders orders={data?.recentOrders || []} loading={loading} onOpen={setOrderId} />

      <OrderDetailsSheet orderId={orderId} open={Boolean(orderId)} onOpenChange={(o) => !o && setOrderId(null)} onUpdated={load} />
    </div>
  );
}

function MiniList({ title, icon: Icon, items, empty, link }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Icon className="w-4 h-4 text-[#5A34FD]" /> {title}
        </h3>
        {link && <Link to={link} className="text-xs text-[#5A34FD] font-bold">View All</Link>}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-500 py-6 text-center">{empty}</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {items.map((it) => (
            <div key={it.key} className="flex items-center gap-3 py-2.5">
              <div className="w-9 h-9 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                {it.img ? <img src={it.img} alt="" className="w-full h-full object-cover" /> : <Package className="w-4 h-4 text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">{it.name}</p>
                {it.sub && <p className="text-[11px] text-gray-500">{it.sub}</p>}
              </div>
              <div className="text-xs font-semibold text-gray-900">{it.right}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
