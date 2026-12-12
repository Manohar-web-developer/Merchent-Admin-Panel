import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Download, IndianRupee, Loader2, Repeat, Search, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { downloadCSV, formatDate, formatINR, initials, toISODate } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import SimplePagination from "@/components/common/SimplePagination";
import EmptyState from "@/components/common/EmptyState";
import CustomerDetailsSheet from "@/components/customers/CustomerDetailsSheet";

const TYPES = [
  { value: "all", label: "All" },
  { value: "repeat", label: "Repeat buyers" },
  { value: "new", label: "New (30 days)" },
  { value: "inactive", label: "No orders" },
];

export default function Customers() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("recent");
  const [searchParams, setSearchParams] = useSearchParams();
  const [detailEmail, setDetailEmailState] = useState(searchParams.get("email"));
  const setDetailEmail = (email) => {
    setDetailEmailState(email);
    const next = new URLSearchParams(searchParams);
    if (email) next.set("email", email);
    else next.delete("email");
    setSearchParams(next, { replace: true });
  };
  useEffect(() => {
    const e = searchParams.get("email");
    if (e) setDetailEmailState(e);
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => setPage(1), [debounced, type, sort]);

  const fetchCustomers = useCallback(() => {
    setLoading(true);
    api
      .post("customer/view", { page, limit: 10, search: debounced, type, sort })
      .then((res) => {
        setRows(res.data._data || []);
        setStats(res.data.stats);
        setPagination(res.data.pagination || {});
      })
      .catch((err) => toast.error(apiError(err, "Failed to load customers")))
      .finally(() => setLoading(false));
  }, [page, debounced, type, sort]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const exportCSV = async () => {
    try {
      const res = await api.post("customer/view", { page: 1, limit: 10000, search: debounced, type, sort });
      downloadCSV(
        `customers-${toISODate(new Date())}.csv`,
        ["Name", "Email", "Phone", "Location", "Orders", "Total Spent", "Last Order", "Registered"],
        (res.data._data || []).map((c) => [
          c.name, c.email, c.phone, c.location, c.totalOrders, c.totalSpent, formatDate(c.lastOrderDate), c.registered ? "Yes" : "No",
        ])
      );
    } catch (err) {
      toast.error(apiError(err, "Export failed"));
    }
  };

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Customers"
        subtitle="Everyone who has ordered from your store or created an account."
        actions={
          <Button variant="outline" onClick={exportCSV} className="h-9 text-xs font-semibold rounded-xl cursor-pointer bg-white">
            <Download className="w-4 h-4" /> Export
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard label="Total Customers" value={stats?.total ?? 0} hint="Buyers + registered users" icon={Users} loading={!stats} />
        <StatCard label="Repeat Buyers" value={stats?.repeat ?? 0} hint="More than 1 order" icon={Repeat} tone="green" loading={!stats} />
        <StatCard label="New This Month" value={stats?.newThisMonth ?? 0} hint="Last 30 days" icon={UserPlus} tone="blue" loading={!stats} />
        <StatCard label="Avg. Spend" value={formatINR(stats?.avgSpend)} hint="Per paying customer" icon={IndianRupee} tone="amber" loading={!stats} />
      </div>

      <Card className="bg-white rounded-xl border border-gray-200/80 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
        <CardContent className="p-0">
          <div className="p-3 sm:p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or phone…"
                className="h-9 w-full pl-9 pr-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#5A34FD]"
              />
            </div>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg overflow-x-auto scrollbar-none">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setType(t.value)}
                  className={`px-3 h-7 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    type === t.value ? "bg-white text-[#5A34FD] shadow-2xs" : "text-gray-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="recent">Recent order</option>
              <option value="spent">Highest spend</option>
              <option value="orders">Most orders</option>
              <option value="name">Name A–Z</option>
            </select>
            {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
          </div>

          <div className="overflow-x-auto">
            <Table className="w-full min-w-[760px]">
              <TableHeader className="bg-[#FAFBFD]">
                <TableRow className="hover:bg-transparent">
                  {["Customer", "Phone", "Location", "Orders", "Total Spent", "Last Order", "Type"].map((h) => (
                    <TableHead key={h} className="py-3 px-3 sm:px-5 text-gray-500 font-semibold uppercase tracking-wider text-[11px]">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {!loading && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <EmptyState icon={Users} title="No customers found" text="Customers appear here once they place an order or sign up." />
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((c) => (
                    <TableRow key={c.email} className="hover:bg-gray-50/70 cursor-pointer" onClick={() => setDetailEmail(c.email)}>
                      <TableCell className="py-3 px-3 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#F0EEFF] text-[#5A34FD] flex items-center justify-center text-[11px] font-bold shrink-0">
                            {initials(c.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 truncate">{c.name}</p>
                            <p className="text-[11px] text-gray-500 truncate">{c.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 px-3 sm:px-5 text-xs text-gray-600">{c.phone || "—"}</TableCell>
                      <TableCell className="py-3 px-3 sm:px-5 text-xs text-gray-600">{c.location || "—"}</TableCell>
                      <TableCell className="py-3 px-3 sm:px-5 text-xs font-semibold text-gray-900">{c.totalOrders}</TableCell>
                      <TableCell className="py-3 px-3 sm:px-5 text-xs font-semibold text-gray-900">{formatINR(c.totalSpent)}</TableCell>
                      <TableCell className="py-3 px-3 sm:px-5 text-xs text-gray-500">{formatDate(c.lastOrderDate)}</TableCell>
                      <TableCell className="py-3 px-3 sm:px-5">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${c.registered ? "bg-[#F0EEFF] text-[#5A34FD]" : "bg-gray-100 text-gray-600"}`}>
                          {c.registered ? "Registered" : "Guest"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <SimplePagination
            page={pagination.currentPage || page}
            totalPages={pagination.totalPages}
            totalRecords={pagination.totalRecords}
            limit={pagination.limit}
            onChange={setPage}
            label="customers"
          />
        </CardContent>
      </Card>

      <CustomerDetailsSheet email={detailEmail} open={Boolean(detailEmail)} onOpenChange={(o) => !o && setDetailEmail(null)} />
    </div>
  );
}
