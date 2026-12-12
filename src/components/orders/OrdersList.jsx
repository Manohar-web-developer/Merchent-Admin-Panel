import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Download, Eye, Loader2, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { downloadCSV, formatDate, formatINR, toISODate } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import SimplePagination from "@/components/common/SimplePagination";
import DateRange from "@/components/common/DateRange";
import EmptyState from "@/components/common/EmptyState";
import { OrderStatusBadge, PaymentStatusBadge } from "./StatusBadge";
import { ORDER_STATUS_STYLE, PAYMENT_METHODS, PAYMENT_STATUSES, PAYMENT_STATUS_STYLE } from "./orderConfig";
import OrderDetailsSheet from "./OrderDetailsSheet";
import CreateOrderDialog from "./CreateOrderDialog";

const select =
  "h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#5A34FD] shadow-2xs cursor-pointer";

/**
 * Reusable orders screen.
 * - statuses: restricts the list to these order statuses (null = all)
 * - tabs: status tabs shown above the table
 * - renderStats(stats): stat cards for the page
 */
export default function OrdersList({ title, subtitle, crumbs, statuses = null, tabs = [], bulkStatuses = [], renderStats, allowCreate = false }) {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [tab, setTab] = useState(tabs[0]?.value ?? "");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [range, setRange] = useState({ from: "", to: "" });
  const [sort, setSort] = useState("newest");
  const [selected, setSelected] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [detailId, setDetailIdState] = useState(searchParams.get("order"));
  // keep ?order=<id> in the URL so header search / links can open an order directly
  const setDetailId = (id) => {
    setDetailIdState(id);
    const next = new URLSearchParams(searchParams);
    if (id) next.set("order", id);
    else next.delete("order");
    setSearchParams(next, { replace: true });
  };
  useEffect(() => {
    const id = searchParams.get("order");
    if (id) setDetailIdState(id);
  }, [searchParams]);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const filters = useCallback(() => {
    const tabStatuses = tabs.find((t) => t.value === tab)?.statuses;
    return {
      search: debounced,
      orderStatus: tabStatuses || statuses || undefined,
      paymentStatus: paymentStatus || undefined,
      paymentMethod: paymentMethod || undefined,
      dateFrom: range.from || undefined,
      dateTo: range.to || undefined,
      sort,
    };
  }, [debounced, tab, tabs, statuses, paymentStatus, paymentMethod, range, sort]);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    api
      .post("order/view", { ...filters(), page, limit: 10 })
      .then((res) => {
        setRows(res.data._data || []);
        setStats(res.data.stats || null);
        setPagination(res.data.pagination || {});
        setSelected([]);
      })
      .catch((err) => toast.error(apiError(err, "Failed to load orders")))
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Reset to first page when filters change
  useEffect(() => {
    setPage(1);
  }, [debounced, tab, paymentStatus, paymentMethod, range, sort]);

  const bulkStatus = (orderStatus) => {
    if (!selected.length) return toast.error("Select at least one order");
    api
      .post("order/status", { ids: selected, orderStatus })
      .then((res) => {
        toast.success(res.data.message);
        fetchOrders();
      })
      .catch((err) => toast.error(apiError(err, "Failed to update status")));
  };

  const deleteOrders = (ids) => {
    if (!ids.length) return toast.error("Select at least one order");
    if (!window.confirm(`Delete ${ids.length} order(s)? This hides them from all reports.`)) return;
    api
      .put("order/delete", { ids })
      .then((res) => {
        toast.success(res.data.message);
        fetchOrders();
      })
      .catch((err) => toast.error(apiError(err, "Failed to delete")));
  };

  const exportCSV = async () => {
    try {
      const res = await api.post("order/view", { ...filters(), page: 1, limit: 5000 });
      const data = res.data._data || [];
      if (!data.length) return toast.error("Nothing to export");
      downloadCSV(
        `orders-${toISODate(new Date())}.csv`,
        ["Order", "Date", "Customer", "Email", "Phone", "Items", "Total", "Payment Method", "Payment Status", "Order Status"],
        data.map((o) => [
          o.orderNumber,
          formatDate(o.createdAt, true),
          o.customer?.name,
          o.customer?.email,
          o.customer?.phone,
          o.items?.reduce((s, i) => s + i.quantity, 0),
          o.totalAmount,
          o.paymentMethod,
          o.paymentStatus,
          o.orderStatus,
        ])
      );
    } catch (err) {
      toast.error(apiError(err, "Export failed"));
    }
  };

  const hasFilters = search || paymentStatus || paymentMethod || range.from || range.to;
  const clearFilters = () => {
    setSearch("");
    setPaymentStatus("");
    setPaymentMethod("");
    setRange({ from: "", to: "" });
  };

  const allChecked = rows.length > 0 && selected.length === rows.length;

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title={title}
        subtitle={subtitle}
        crumbs={crumbs}
        actions={
          <>
            <Button variant="outline" onClick={exportCSV} className="h-9 text-xs font-semibold rounded-xl cursor-pointer bg-white">
              <Download className="w-4 h-4" /> Export
            </Button>
            {allowCreate && (
              <Button
                onClick={() => setCreateOpen(true)}
                className="h-9 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white text-xs sm:text-sm font-medium rounded-xl cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" /> Create Order
              </Button>
            )}
          </>
        }
      />

      {renderStats && renderStats(stats, loading && !stats)}

      <Card className="bg-white rounded-xl border border-gray-200/80 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
        <CardContent className="p-0">
          {/* Status tabs */}
          {tabs.length > 0 && (
            <div className="flex items-center gap-1 px-3 sm:px-5 pt-3 border-b border-gray-100 overflow-x-auto scrollbar-none">
              {tabs.map((t) => {
                const count = stats
                  ? t.statuses
                    ? t.statuses.reduce((s, st) => s + (stats[st] || 0), 0)
                    : stats.all
                  : null;
                return (
                  <button
                    key={t.value}
                    onClick={() => setTab(t.value)}
                    className={`px-3 pb-2.5 pt-1 text-xs font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                      tab === t.value ? "border-[#5A34FD] text-[#5A34FD]" : "border-transparent text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {t.label}
                    {count !== null && (
                      <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] ${tab === t.value ? "bg-[#F0EEFF]" : "bg-gray-100"}`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Filters */}
          <div className="p-3 sm:p-5 border-b border-gray-100 space-y-2.5">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order #, customer name, email or phone…"
                  className="h-9 w-full pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#5A34FD]"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                <select className={select} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                  <option value="">All payments</option>
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>{PAYMENT_STATUS_STYLE[s].label}</option>
                  ))}
                </select>
                <select className={select} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="">All methods</option>
                  {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
                <select className={select} value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="amount_high">Amount: high → low</option>
                  <option value="amount_low">Amount: low → high</option>
                </select>
                <DateRange from={range.from} to={range.to} onChange={setRange} />
                {hasFilters && (
                  <button onClick={clearFilters} className="h-9 px-2 text-xs text-gray-500 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap">
                    <X className="w-3.5 h-3.5" /> Clear
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-700">{selected.length} selected</span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      disabled={!selected.length}
                      className="bg-[#F0EEFF] text-[#5A34FD] border border-[#E0DCFF] hover:bg-[#E4E0FF] px-3 h-8 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    />
                  }
                >
                  <span>Bulk Actions</span>
                  <ChevronDown className="w-3 h-3 stroke-[2.5]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {bulkStatuses.length > 0 && (
                    <>
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Mark as</DropdownMenuLabel>
                        {bulkStatuses.map((s) => (
                          <DropdownMenuItem key={s} className="cursor-pointer" onClick={() => bulkStatus(s)}>
                            <span className={`w-2 h-2 rounded-full mr-2 ${ORDER_STATUS_STYLE[s].dot}`} />
                            {ORDER_STATUS_STYLE[s].label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem className="cursor-pointer text-[#EF4444]" onClick={() => deleteOrders(selected)}>
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto w-full">
            <Table className="w-full min-w-[860px]">
              <TableHeader className="bg-[#FAFBFD]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="py-3 px-3 sm:px-5 w-10">
                    <Checkbox
                      className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                      checked={allChecked}
                      onCheckedChange={(c) => setSelected(c ? rows.map((r) => r._id) : [])}
                    />
                  </TableHead>
                  {["Order", "Date", "Customer", "Items", "Total", "Payment", "Status", ""].map((h) => (
                    <TableHead key={h} className="py-3 px-3 text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {!loading && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9}>
                      <EmptyState
                        icon={ShoppingBag}
                        title="No orders found"
                        text={hasFilters ? "Try changing or clearing the filters." : "Orders will show up here once customers start buying."}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((o) => (
                    <TableRow key={o._id} className="hover:bg-gray-50/70 cursor-pointer" onClick={() => setDetailId(o._id)}>
                      <TableCell className="py-3 px-3 sm:px-5" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                          checked={selected.includes(o._id)}
                          onCheckedChange={(c) =>
                            setSelected((prev) => (c ? [...prev, o._id] : prev.filter((id) => id !== o._id)))
                          }
                        />
                      </TableCell>
                      <TableCell className="py-3 px-3 text-xs font-semibold text-[#5A34FD]">{o.orderNumber}</TableCell>
                      <TableCell className="py-3 px-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(o.createdAt, true)}</TableCell>
                      <TableCell className="py-3 px-3">
                        <p className="text-xs font-semibold text-gray-900">{o.customer?.name}</p>
                        <p className="text-[11px] text-gray-500">{o.customer?.phone || o.customer?.email}</p>
                      </TableCell>
                      <TableCell className="py-3 px-3 text-xs text-gray-600">
                        {o.items?.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </TableCell>
                      <TableCell className="py-3 px-3 text-xs font-semibold text-gray-900">{formatINR(o.totalAmount)}</TableCell>
                      <TableCell className="py-3 px-3">
                        <div className="flex flex-col items-start gap-1">
                          <PaymentStatusBadge status={o.paymentStatus} />
                          <span className="text-[10px] text-gray-400">{o.paymentMethod}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 px-3">
                        <OrderStatusBadge status={o.orderStatus} />
                      </TableCell>
                      <TableCell className="py-3 px-3 text-right">
                        <Button variant="outline" size="icon" className="w-7 h-7 rounded-lg cursor-pointer" onClick={(e) => { e.stopPropagation(); setDetailId(o._id); }}>
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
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
            label="orders"
          />
        </CardContent>
      </Card>

      <OrderDetailsSheet
        orderId={detailId}
        open={Boolean(detailId)}
        onOpenChange={(o) => !o && setDetailId(null)}
        onUpdated={fetchOrders}
      />
      {allowCreate && <CreateOrderDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={fetchOrders} />}
    </div>
  );
}
