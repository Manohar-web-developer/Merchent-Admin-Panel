import { Search, ChevronDown, Eye, Pencil, Trash2, Star, CheckCircle2, Clock, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import SimplePagination from "@/components/common/SimplePagination";
import { formatDate } from "@/lib/format";
import { testimonialImg } from "./testimonialImg";


const STATUS = {
  approved: { label: "Approved", cls: "bg-[#E6F8EF] text-[#10B981] border-[#A7F3D0]", Icon: CheckCircle2 },
  pending: { label: "Pending", cls: "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]", Icon: Clock },
  rejected: { label: "Rejected", cls: "bg-[#FEEFEF] text-[#EF4444] border-[#FCA5A5]", Icon: XCircle },
};

const select =
  "h-9 px-3 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 focus:outline-none focus:border-[#5A34FD] shadow-2xs cursor-pointer";

export default function TestimonialTable({
  rows,
  loading,
  pagination,
  filters,
  onFiltersChange,
  onPageChange,
  selected,
  onSelectedChange,
  onOpenEdit,
  onOpenDetail,
  onStatus,
  onDelete,
}) {
  const setF = (k, v) => onFiltersChange({ ...filters, [k]: v });

  return (
    <Card className="bg-white rounded-xl border border-gray-200/80 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] overflow-hidden">
      <CardContent className="p-0">
        <div className="p-3.5 sm:p-5 border-b border-gray-100 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 z-10" />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => setF("search", e.target.value)}
                placeholder="Search by customer name or review text..."
                className="h-9 w-full pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#5A34FD]"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <select className={select} value={filters.status} onChange={(e) => setF("status", e.target.value)}>
                <option value="">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
              <select className={select} value={filters.rating} onChange={(e) => setF("rating", e.target.value)}>
                <option value="">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars & Below</option>
              </select>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      disabled={!selected.length}
                      className="bg-[#F0EEFF] text-[#5A34FD] border border-[#E0DCFF] hover:bg-[#E4E0FF] px-3 py-1.5 h-9 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer shrink-0"
                    />
                  }
                >
                  <span>Bulk Actions</span>
                  <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-44">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Mark Status</DropdownMenuLabel>
                    <DropdownMenuItem className="cursor-pointer text-[#10B981]" onClick={() => onStatus(selected, "approved")}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Approve & Publish
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer text-[#D97706]" onClick={() => onStatus(selected, "pending")}>
                      <Clock className="w-3.5 h-3.5 mr-2" /> Move to Pending
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer text-[#EF4444]" onClick={() => onStatus(selected, "rejected")}>
                      <XCircle className="w-3.5 h-3.5 mr-2" /> Reject & Hide
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer text-rose-600" onClick={() => onDelete(selected)}>
                    <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Selected
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 pt-1 border-t border-gray-50">
            <span>
              {selected.length} of {rows.length} items selected
            </span>
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full min-w-[900px]">
            <TableHeader className="bg-gray-50/80">
              <TableRow className="border-b border-gray-100 hover:bg-transparent">
                <TableHead className="w-10 px-4 py-3 text-center">
                  <Checkbox
                    className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                    checked={rows.length > 0 && selected.length === rows.length}
                    onCheckedChange={(c) => onSelectedChange(c ? rows.map((r) => r._id) : [])}
                  />
                </TableHead>
                {["Customer Name", "Rating", "Review", "Images", "Status", "Created Date", "Actions"].map((h) => (
                  <TableHead key={h} className={`px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap ${h === "Actions" ? "text-right pr-6" : ""}`}>
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100">
              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-xs text-gray-500">
                    No testimonials found
                  </TableCell>
                </TableRow>
              )}
              {rows.map((item) => {
                const st = STATUS[item.status] || STATUS.pending;
                const imgs = item.images || [];
                return (
                  <TableRow key={item._id} className="hover:bg-gray-50/60 transition-colors group">
                    <TableCell className="px-4 py-3.5 text-center">
                      <Checkbox
                        className="rounded border-gray-300 data-checked:bg-[#5A34FD] data-checked:border-[#5A34FD]"
                        checked={selected.includes(item._id)}
                        onCheckedChange={(c) =>
                          onSelectedChange(c ? [...selected, item._id] : selected.filter((id) => id !== item._id))
                        }
                      />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-gray-900 group-hover:text-[#5A34FD]">
                      {item.customerName}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`w-3.5 h-3.5 ${s <= item.rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-300"}`} />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 max-w-md">
                      <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">"{item.reviewContent}"</p>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap">
                      {imgs.length === 0 ? (
                        <span className="text-xs text-gray-300">-</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center -space-x-2">
                            {imgs.slice(0, 2).map((url, i) => (
                              <img key={i} src={testimonialImg(url)} alt="" className="w-7 h-7 rounded-lg object-cover border-2 border-white shadow-2xs" />
                            ))}
                          </div>
                          {imgs.length > 2 && (
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-100/80 px-1.5 py-0.5 rounded-md">+{imgs.length - 2}</span>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 border ${st.cls}`}>
                        <st.Icon className="w-3 h-3" /> {st.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-500 font-medium">{formatDate(item.createdAt)}</TableCell>
                    <TableCell className="px-4 py-3.5 whitespace-nowrap text-right pr-6">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => onOpenDetail(item)} className="p-1.5 rounded-lg text-gray-500 hover:text-[#5A34FD] hover:bg-[#F0EEFF] cursor-pointer" title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => onOpenEdit(item)} className="p-1.5 rounded-lg text-gray-500 hover:text-[#5A34FD] hover:bg-[#F0EEFF] cursor-pointer" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => onDelete([item._id])} className="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <SimplePagination
          page={pagination.currentPage || 1}
          totalPages={pagination.totalPages}
          totalRecords={pagination.totalRecords}
          limit={pagination.limit}
          onChange={onPageChange}
          label="testimonials"
        />
      </CardContent>
    </Card>
  );
}
