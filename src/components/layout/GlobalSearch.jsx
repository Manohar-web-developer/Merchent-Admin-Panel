import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, ShoppingBag, Package, User, Tag, CornerDownLeft, LayoutGrid } from "lucide-react";
import api from "@/lib/api";
import { formatINR } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/StatusBadge";

// Pages you can jump to by typing their name
const PAGES = [
  { label: "Dashboard", to: "/" },
  { label: "Products", to: "/products" },
  { label: "Add Product", to: "/products/new" },
  { label: "Collections", to: "/products/collection" },
  { label: "Brands", to: "/products/brands" },
  { label: "Material", to: "/products/material" },
  { label: "Orders", to: "/orders" },
  { label: "Pending Orders", to: "/orders/pending" },
  { label: "Delivered Orders", to: "/orders/delivered" },
  { label: "Customers", to: "/customers" },
  { label: "Sales Report", to: "/analytics/sales-report" },
  { label: "Revenue", to: "/analytics/revenue" },
  { label: "Coupons", to: "/coupons" },
  { label: "Category", to: "/category" },
  { label: "Header Menu", to: "/navigation/header-menu" },
  { label: "Testimonials", to: "/website/testimonials" },
  { label: "Banner Slider", to: "/website/banner-slider" },
  { label: "Notifications", to: "/notifications" },
  { label: "My Profile", to: "/profile" },
  { label: "Account Settings", to: "/account-settings" },
];

const GROUPS = [
  { key: "pages", label: "Pages", icon: LayoutGrid },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "products", label: "Products", icon: Package },
  { key: "customers", label: "Customers", icon: User },
  { key: "brands", label: "Brands", icon: Tag },
];

const EMPTY = { orders: [], products: [], customers: [], brands: [] };

export default function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(EMPTY);
  const [active, setActive] = useState(0);

  // ⌘K / Ctrl+K focuses search, Esc closes
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Debounced search across modules
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults(EMPTY);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      Promise.allSettled([
        api.post("order/view", { search: term, limit: 5 }),
        api.post("products/view", { name: term, limit: 5 }),
        api.post("customer/view", { search: term, limit: 5 }),
        api.post("brand/view", { name: term, limit: 4 }),
      ])
        .then(([o, p, c, b]) => {
          const pick = (r) => (r.status === "fulfilled" ? r.value.data._data || [] : []);
          setResults({ orders: pick(o), products: pick(p), customers: pick(c), brands: pick(b) });
          setActive(0);
        })
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  // Flat list of items for keyboard navigation
  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = [];
    PAGES.filter((p) => term && p.label.toLowerCase().includes(term))
      .slice(0, 4)
      .forEach((p) => list.push({ group: "pages", key: p.to, title: p.label, to: p.to }));
    results.orders.forEach((o) =>
      list.push({
        group: "orders",
        key: o._id,
        title: `${o.orderNumber} · ${o.customer?.name || ""}`,
        sub: formatINR(o.totalAmount),
        badge: <OrderStatusBadge status={o.orderStatus} />,
        to: `/orders?order=${o._id}`,
      })
    );
    results.products.forEach((p) =>
      list.push({
        group: "products",
        key: p._id,
        title: p.name,
        sub: [p.sku, `${p.stockQuantity ?? 0} in stock`].filter(Boolean).join(" · "),
        to: `/products/edit/${p._id}`,
      })
    );
    results.customers.forEach((c) =>
      list.push({
        group: "customers",
        key: c.email,
        title: c.name,
        sub: `${c.email} · ${c.totalOrders} orders`,
        to: `/customers?email=${encodeURIComponent(c.email)}`,
      })
    );
    results.brands.forEach((b) =>
      list.push({ group: "brands", key: b._id, title: b.name, sub: b.status ? "Active" : "Inactive", to: `/products/brands/edit/${b._id}` })
    );
    return list;
  }, [q, results]);

  const go = (item) => {
    if (!item) return;
    navigate(item.to);
    setOpen(false);
    setQ("");
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showPanel = open && q.trim().length > 0;

  return (
    <div ref={boxRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search orders, products, customers…"
          className="h-9 w-full pl-9 pr-16 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#5A34FD]"
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />}
          <kbd className="hidden md:inline text-[10px] font-semibold text-gray-500 bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5">⌘K</kbd>
        </span>
      </div>

      {showPanel && (
        <div className="absolute z-50 mt-1.5 w-full sm:w-[460px] bg-white border border-gray-200 rounded-xl shadow-xl max-h-[70vh] overflow-y-auto">
          {q.trim().length < 2 ? (
            <p className="px-4 py-5 text-xs text-gray-500">Type at least 2 letters…</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-5 text-xs text-gray-500">{loading ? "Searching…" : `No results for "${q.trim()}"`}</p>
          ) : (
            GROUPS.map((g) => {
              const groupItems = items.filter((i) => i.group === g.key);
              if (!groupItems.length) return null;
              return (
                <div key={g.key} className="py-1.5">
                  <p className="px-4 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{g.label}</p>
                  {groupItems.map((item) => {
                    const idx = items.indexOf(item);
                    return (
                      <button
                        key={g.key + item.key}
                        type="button"
                        onMouseEnter={() => setActive(idx)}
                        onClick={() => go(item)}
                        className={`w-full px-4 py-2 flex items-center gap-3 text-left cursor-pointer ${idx === active ? "bg-[#F0EEFF]" : ""}`}
                      >
                        <g.icon className="w-4 h-4 text-gray-400 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-900 truncate">{item.title}</p>
                          {item.sub && <p className="text-[11px] text-gray-500 truncate">{item.sub}</p>}
                        </div>
                        {item.badge}
                        {idx === active && <CornerDownLeft className="w-3.5 h-3.5 text-[#5A34FD] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
