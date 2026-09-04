import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Mail, Phone, Clock, User, Trash, Eye, X, Calendar, Loader, FolderOpen } from "lucide-react";

const Bookings = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog, setConfirmDialog } = useNotification();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState("ALL"); // 'ALL', 'PENDING', 'CONTACTED', 'COMPLETED', 'REJECTED'

  // View details Modal State
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get("/consultations");
      setBookings(response.data.data || []);
    } catch (err) {
      console.error("Failed to load consultation bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/consultations/${id}`, { status: newStatus });
      fetchBookings();
      if (selectedBooking && selectedBooking.id === id) {
        setSelectedBooking((prev) => ({ ...prev, status: newStatus }));
      }
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    }
  };

  const deleteBooking = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/consultations/${id}`);
          setSelectedBooking(null);
          fetchBookings();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        }
      },
      null,
      t("common.delete"),
      t("common.cancel")
    );
  };

  const filteredBookings = bookings.filter((bk) => {
    if (activeFilter === "ALL") return true;
    return bk.status === activeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("bookings.title")}
        </h2>
      </div>

      {/* Filters buttons */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-px gap-2 overflow-x-auto scrollbar-none">
        {["ALL", "PENDING", "CONTACTED", "COMPLETED", "REJECTED"].map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 border-b-2 text-xs font-bold whitespace-nowrap transition-all uppercase ${
              activeFilter === filter
                ? "border-primary-700 text-primary-700 dark:border-emerald-400 dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
            }`}
          >
            {filter === "ALL" ? t("common.all") : t(`bookings.status.${filter}`)}
          </button>
        ))}
      </div>

      {loading && bookings.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
            <FolderOpen size={40} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        /* Bookings List Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden transition-colors shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
                  <th className="pb-3 pr-4">{t("bookings.clientName")}</th>
                  <th className="pb-3">{t("bookings.phone")}</th>
                  <th className="pb-3">{t("bookings.preferredTime")}</th>
                  <th className="pb-3">{t("bookings.service")}</th>
                  <th className="pb-3">{t("common.status")}</th>
                  <th className="pb-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBookings.map((bk) => (
                  <tr key={bk.id} className="text-xs">
                    <td className="py-4 pr-4 font-semibold text-slate-800 dark:text-white">
                      <div>
                        <div>{bk.fullName}</div>
                        {bk.companyName && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">{bk.companyName}</div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 text-slate-600 dark:text-slate-400 select-all font-mono" dir="ltr">{bk.phone}</td>
                    <td className="py-4 text-slate-500 dark:text-slate-500">{bk.preferredTime || "—"}</td>
                    <td className="py-4 font-mono font-semibold text-emerald-600 dark:text-emerald-400" dir="ltr">{bk.serviceSlug}</td>
                    <td className="py-4">
                      {/* Status Dropdown Selector */}
                      <select
                        value={bk.status}
                        onChange={(e) => handleStatusChange(bk.id, e.target.value)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold outline-none border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 cursor-pointer ${
                          bk.status === "PENDING"
                            ? "text-amber-600 bg-amber-50 dark:bg-amber-950/20"
                            : bk.status === "CONTACTED"
                            ? "text-blue-600 bg-blue-50 dark:bg-blue-950/20"
                            : bk.status === "COMPLETED"
                            ? "text-emerald-650 bg-emerald-50 dark:bg-emerald-950/20"
                            : "text-red-650 bg-red-50 dark:bg-red-950/20"
                        }`}
                      >
                        {["PENDING", "CONTACTED", "COMPLETED", "REJECTED"].map((st) => (
                          <option key={st} value={st} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">
                            {t(`bookings.status.${st}`)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 text-left">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedBooking(bk)}
                          className="p-1.5 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => deleteBooking(bk.id)}
                          className="p-1.5 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                          title="Delete Booking"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
      />

      {/* Booking Details Dialog Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base">
                  {t("bookings.title")}
                </h3>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">
                  ID: #{selectedBooking.id}
                </span>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-slate-650"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.clientName")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200">{selectedBooking.fullName}</span>
                </div>
                {selectedBooking.companyName && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.company")}</span>
                    <span className="font-semibold text-slate-850 dark:text-slate-200">{selectedBooking.companyName}</span>
                  </div>
                )}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.email")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200 select-all">{selectedBooking.email}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.phone")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200 select-all" dir="ltr">{selectedBooking.phone}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.preferredTime")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200">{selectedBooking.preferredTime || "—"}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.contactMethod")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200">{selectedBooking.contactMethod || "—"}</span>
                </div>
                <div className="space-y-1 col-span-2">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.service")}</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400" dir="ltr">{selectedBooking.serviceSlug}</span>
                </div>
                {selectedBooking.note && (
                  <div className="space-y-1 col-span-2">
                    <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.notes")}</span>
                    <p className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-700 dark:text-slate-350 border dark:border-slate-850">
                      {selectedBooking.note}
                    </p>
                  </div>
                )}
              </div>

              {/* Status Manager */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-t pt-4 dark:border-slate-800">
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteBooking(selectedBooking.id)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-red-500 hover:bg-red-50 text-xs font-semibold"
                  >
                    {t("common.delete")}
                  </button>
                </div>

                <div className="flex gap-1.5 items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{t("common.status")}:</span>
                  <select
                    value={selectedBooking.status}
                    onChange={(e) => handleStatusChange(selectedBooking.id, e.target.value)}
                    className={`px-3 py-1.5 rounded-full font-bold outline-none border dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer ${
                      selectedBooking.status === "PENDING"
                        ? "text-amber-600 border-amber-200"
                        : selectedBooking.status === "CONTACTED"
                        ? "text-blue-600 border-blue-200"
                        : selectedBooking.status === "COMPLETED"
                        ? "text-emerald-650 border-emerald-200"
                        : "text-red-650 border-red-200"
                    }`}
                  >
                    {["PENDING", "CONTACTED", "COMPLETED", "REJECTED"].map((st) => (
                      <option key={st} value={st} className="text-slate-850">
                        {t(`bookings.status.${st}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
