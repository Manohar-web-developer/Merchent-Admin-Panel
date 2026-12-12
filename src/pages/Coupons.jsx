import { useCallback, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CalendarX, ChevronDown, Copy, Loader2, Pencil, Plus, Search, Ticket, TicketCheck, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import api, { apiError } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import SimplePagination from "@/components/common/SimplePagination";
import EmptyState from "@/components/common/EmptyState";
import CouponFormDialog from "@/components/coupons/CouponFormDialog";

const couponState = (c) => {
  const now = new Date();
  if (c.endDate && new Date(c.endDate) < now) return { label: "Expired", cls: "bg-gray-100 text-gray-600" };
  if (!c.status) return { label: "Inactive", cls: "bg-[#FEE2E2] text-[#EF4444]" };
  if (c.startDate && new Date(c.startDate) > now) return { label: "Scheduled", cls: "bg-[#E0F2FE] text-[#0284C7]" };
  if (c.usageLimit > 0 && c.usedCount >= c.usageLimit) return { label: "Used up", cls: "bg-[#FEF3C7] text-[#D97706]" };
  return { label: "Active", cls: "bg-[#E6F8EF] text-[#10B981]" };
};

export default function Coupons() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => setPage(1), [debounced, status]);

  const fetchCoupons = useCallback(() => {
    setLoading(true);
    api
      .post("coupon/view", { page, limit: 10, search: debounced, status })
      .then((res) => {
        setRows(res.data._data || []);
        setStats(res.data.stats);
        setPagination(res.data.pagination || {});
        setSelected([]);
      })
      .catch((err) => toast.error(apiError(err, "Failed to load coupons")))
      .finally(() => setLoading(false));
  }, [page, debounced, status]);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const changeStatus = (ids, value) => {
    if (!ids.length) return;
    api
      .post("coupon/status", { ids, status: value })
      .then((res) => {
        toast.success(res.data.message);
        fetchCoupons();
      })
      .catch((err) => toast.error(apiError(err)));
  };

  const remove = (ids) => {
    if (!ids.length) return;
    if (!window.confirm(`Delete ${ids.length} coupon(s)?`)) return;
    api
      .put("coupon/delete", { ids })
      .then((res) => {
        toast.success(res.data.message);
        fetchCoupons();
      })
      .catch((err) => toast.error(apiError(err)));
  };

  const openForm = (c = null) => {
    setEditing(c);
    setFormOpen(true);
  };

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Coupons"
        subtitle="Create discount codes and track how often they're used."
        actions={
          <Button onClick={() => openForm()} className="h-9 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white text-xs sm:text-sm font-medium rounded-xl cursor-pointer">
            <Plus className="w-4 h-4 stroke-[2.5]" /> Create Coupon
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard label="Total Coupons" value={stats?.total ?? 0} hint="All codes" icon={Ticket} loading={!stats} />
        <StatCard label="Active" value={stats?.active ?? 0} hint="Usable right now" icon={TicketCheck} tone="green" loading={!stats} />
        <StatCard label="Expired" value={stats?.expired ?? 0} hint="Past end date" icon={CalendarX} tone="red" loading={!stats} />
        <StatCard label="Times Used" value={stats?.totalUsed ?? 0} hint="Across all coupons" icon={Users} tone="blue" loading={!stats} />
      </div>

      <Card className="bg-white rounded-xl border border-gray-200/80 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
        <CardContent className="p-0">
          <div className="p-3 sm:p-5 border-b border-gray-100 space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search coupon code…"
                  className="h-9 w-full pl-9 pr-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#5A34FD]"
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="expired">Expired</option>
              </select>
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
                  <DropdownMenuItem className="cursor-pointer text-[#10B981]" onClick={() => changeStatus(selected, true)}>Activate</DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer text-[#D97706]" onClick={() => changeStatus(selected, false)}>Deactivate</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-[#EF4444]" onClick={() => remove(selected)}>
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table className="w-full min-w-[820px]">
              <TableHeader className="bg-[#FAFBFD]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="py-3 px-3 sm:px-5 w-10">
                    <Checkbox
                      className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                      checked={rows.length > 0 && selected.length === rows.length}
                      onCheckedChange={(c) => setSelected(c ? rows.map((r) => r._id) : [])}
                    />
                  </TableHead>
                  {["Code", "Discount", "Min. Order", "Usage", "Validity", "Status", "Active", ""].map((h) => (
                    <TableHead key={h} className="py-3 px-3 text-gray-500 font-semibold uppercase tracking-wider text-[11px]">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {!loading && rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9}>
                      <EmptyState
                        icon={Ticket}
                        title="No coupons yet"
                        text="Create your first discount code to run an offer."
                        action={
                          <Button onClick={() => openForm()} className="h-9 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white text-xs cursor-pointer">
                            <Plus className="w-4 h-4" /> Create Coupon
                          </Button>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((c) => {
                    const st = couponState(c);
                    const pct = c.usageLimit > 0 ? Math.min(100, (c.usedCount / c.usageLimit) * 100) : 0;
                    return (
                      <TableRow key={c._id} className="hover:bg-gray-50/70">
                        <TableCell className="py-3 px-3 sm:px-5">
                          <Checkbox
                            className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                            checked={selected.includes(c._id)}
                            onCheckedChange={(v) => setSelected((p) => (v ? [...p, c._id] : p.filter((id) => id !== c._id)))}
                          />
                        </TableCell>
                        <TableCell className="py-3 px-3">
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(c.code);
                              toast.success(`${c.code} copied`);
                            }}
                            className="font-mono text-xs font-bold text-[#5A34FD] bg-[#F0EEFF] border border-dashed border-[#C4B8FF] px-2 py-1 rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {c.code} <Copy className="w-3 h-3" />
                          </button>
                          {c.description && <p className="text-[11px] text-gray-500 mt-1 max-w-[200px] truncate">{c.description}</p>}
                        </TableCell>
                        <TableCell className="py-3 px-3 text-xs font-semibold text-gray-900">
                          {c.discountType === "percentage" ? `${c.discountValue}% off` : `${formatINR(c.discountValue)} off`}
                          {c.discountType === "percentage" && c.maxDiscount > 0 && (
                            <p className="text-[11px] font-normal text-gray-500">up to {formatINR(c.maxDiscount)}</p>
                          )}
                        </TableCell>
                        <TableCell className="py-3 px-3 text-xs text-gray-600">{c.minOrderAmount ? formatINR(c.minOrderAmount) : "—"}</TableCell>
                        <TableCell className="py-3 px-3 text-xs text-gray-700 min-w-[110px]">
                          {c.usedCount} / {c.usageLimit || "∞"}
                          {c.usageLimit > 0 && (
                            <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-[#5A34FD]" style={{ width: `${pct}%` }} />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-3 px-3 text-[11px] text-gray-500 whitespace-nowrap">
                          {formatDate(c.startDate)} → {c.endDate ? formatDate(c.endDate) : "No expiry"}
                        </TableCell>
                        <TableCell className="py-3 px-3">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${st.cls}`}>{st.label}</span>
                        </TableCell>
                        <TableCell className="py-3 px-3">
                          <button
                            role="switch"
                            aria-checked={c.status}
                            onClick={() => changeStatus([c._id], !c.status)}
                            className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer ${c.status ? "bg-[#5A34FD]" : "bg-gray-300"}`}
                          >
                            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${c.status ? "left-[18px]" : "left-0.5"}`} />
                          </button>
                        </TableCell>
                        <TableCell className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button variant="outline" size="icon" className="w-7 h-7 rounded-lg cursor-pointer" onClick={() => openForm(c)}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="outline" size="icon" className="w-7 h-7 rounded-lg cursor-pointer hover:text-red-600" onClick={() => remove([c._id])}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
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
            label="coupons"
          />
        </CardContent>
      </Card>

      <CouponFormDialog open={formOpen} onOpenChange={setFormOpen} coupon={editing} onSaved={fetchCoupons} />
    </div>
  );
}
