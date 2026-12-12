import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, MessageSquareQuote } from "lucide-react";
import TestimonialSummaryCards from "@/components/testimonials/TestimonialSummaryCards";
import TestimonialTable from "@/components/testimonials/TestimonialTable";
import TestimonialFormModal from "@/components/testimonials/TestimonialFormModal";
import TestimonialDetailModal from "@/components/testimonials/TestimonialDetailModal";

export default function Testimonials() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailTestimonial, setDetailTestimonial] = useState(null);

  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", status: "", rating: "" });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const base = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search.trim()), 350);
    return () => clearTimeout(t);
  }, [filters.search]);

  useEffect(() => setPage(1), [debouncedSearch, filters.status, filters.rating]);

  const fetchTestimonials = useCallback(() => {
    setLoading(true);
    axios
      .post(`${base}testimonial/view`, {
        page,
        limit: 10,
        search: debouncedSearch,
        status: filters.status,
        rating: filters.rating,
        sortNumber: -2,
      })
      .then((res) => {
        setRows(res.data._data || []);
        setStats(res.data.stats || {});
        setPagination(res.data.pagination || {});
        setSelected([]);
      })
      .catch(() => toast.error("Failed to load testimonials"))
      .finally(() => setLoading(false));
  }, [base, page, debouncedSearch, filters.status, filters.rating]);

  useEffect(() => {
    fetchTestimonials();
  }, [fetchTestimonials]);

  const handleStatus = (ids, status) => {
    if (!ids.length) return;
    axios
      .post(`${base}testimonial/status`, { ids, status })
      .then((res) => {
        toast.success(res.data.message);
        fetchTestimonials();
      })
      .catch(() => toast.error("Failed to update status"));
  };

  const handleDelete = (ids) => {
    if (!ids.length) return;
    if (!window.confirm(`Delete ${ids.length} testimonial(s)?`)) return;
    axios
      .put(`${base}testimonial/delete`, { ids })
      .then((res) => {
        toast.success(res.data.message);
        fetchTestimonials();
      })
      .catch(() => toast.error("Failed to delete"));
  };

  const handleOpenAddForm = () => {
    setEditingTestimonial(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (item) => {
    setEditingTestimonial(item);
    setIsFormOpen(true);
  };

  const handleOpenDetailModal = (item) => {
    setDetailTestimonial(item);
    setIsDetailOpen(true);
  };

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
            Testimonials
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Manage customer feedback, review ratings, and moderate product testimonials for ShopVista.
          </p>
        </div>

        {/* Add Testimonial Button */}
        <button
          type="button"
          onClick={handleOpenAddForm}
          className="bg-[#5A34FD] hover:bg-[#4C2BD8] text-white font-medium px-4 py-2 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {/* 2. Summary Statistics Section */}
      <TestimonialSummaryCards stats={stats} />

      {/* 3. Main Testimonial Listing Table */}
      <TestimonialTable
        rows={rows}
        loading={loading}
        pagination={pagination}
        filters={filters}
        onFiltersChange={setFilters}
        onPageChange={setPage}
        selected={selected}
        onSelectedChange={setSelected}
        onOpenEdit={handleOpenEditForm}
        onOpenDetail={handleOpenDetailModal}
        onStatus={handleStatus}
        onDelete={handleDelete}
      />

      {/* 4. Reusable Add / Edit Testimonial Form UI Modal */}
      <TestimonialFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={editingTestimonial}
        onSaved={fetchTestimonials}
      />

      {/* 5. View Testimonial Detail UI Modal */}
      <TestimonialDetailModal
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        testimonial={detailTestimonial}
      />
    </div>
  );
}