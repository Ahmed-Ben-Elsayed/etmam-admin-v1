import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Plus, Edit, Trash, X, HelpCircle, FileText, ChevronDown, ChevronUp, Loader, FolderOpen } from "lucide-react";

const Terms = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Modals States
  const [sectionModal, setSectionModal] = useState({ open: false, mode: "create", id: null });
  const [itemModal, setItemModal] = useState({ open: false, mode: "create", id: null, sectionId: null });

  // Forms States
  const [sectionForm, setSectionForm] = useState({ titleAr: "", titleEn: "", order: 0 });
  const [itemForm, setItemForm] = useState({ contentAr: "", contentEn: "" });

  const fetchSections = async () => {
    setLoading(true);
    try {
      const response = await api.get("/terms/sections");
      setSections(response.data.data || []);
    } catch (err) {
      console.error("Failed to load terms sections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  // --- Section CRUD ---
  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        titleAr: sectionForm.titleAr,
        titleEn: sectionForm.titleEn,
        order: Number(sectionForm.order)
      };

      if (sectionModal.mode === "create") {
        await api.post("/terms/sections", payload);
      } else {
        await api.put(`/terms/sections/${sectionModal.id}`, payload);
      }
      setSectionModal({ open: false, mode: "create", id: null });
      fetchSections();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteSection = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          await api.delete(`/terms/sections/${id}`);
          fetchSections();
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

  // --- Item CRUD ---
  const handleItemSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        contentAr: itemForm.contentAr,
        contentEn: itemForm.contentEn,
        sectionId: Number(itemModal.sectionId)
      };

      if (itemModal.mode === "create") {
        await api.post("/terms/items", payload);
      } else {
        await api.put(`/terms/items/${itemModal.id}`, payload);
      }
      setItemModal({ open: false, mode: "create", id: null, sectionId: null });
      fetchSections();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          await api.delete(`/terms/items/${id}`);
          fetchSections();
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {t("terms.title")}
          </h2>
        </div>
        <button
          onClick={() => {
            setSectionForm({ titleAr: "", titleEn: "", order: 0 });
            setSectionModal({ open: true, mode: "create", id: null });
          }}
          className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2"
        >
          <Plus size={18} />
          {t("terms.addSection")}
        </button>
      </div>

      {loading && sections.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : sections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
            <FolderOpen size={40} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        /* Sections list accordion */
        <div className="space-y-4">
          {sections.map((sect) => {
            const isExpanded = expandedId === sect.id;
            return (
              <div
                key={sect.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-colors"
              >
                {/* Header of Section */}
                <div className="p-5 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded font-mono font-bold">
                      {t("common.order")}: {sect.order}
                    </span>
                    <h3 className="font-bold text-slate-850 dark:text-white text-base">
                      {language === "ar" ? sect.titleAr : sect.titleEn}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : sect.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-650 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <button
                      onClick={() => {
                        setSectionForm({ titleAr: sect.titleAr, titleEn: sect.titleEn, order: sect.order });
                        setSectionModal({ open: true, mode: "edit", id: sect.id });
                      }}
                      className="p-1.5 text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => deleteSection(sect.id)}
                      className="p-1.5 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </div>

                {/* Expanded items */}
                {isExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-400 uppercase">{t("terms.items")}</h4>
                      <button
                        onClick={() => {
                          setItemForm({ contentAr: "", contentEn: "" });
                          setItemModal({ open: true, mode: "create", id: null, sectionId: sect.id });
                        }}
                        className="text-xs text-primary-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                      >
                        <Plus size={12} />
                        {t("terms.addItem")}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {(sect.items || []).map((item) => (
                        <div
                          key={item.id}
                          className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl p-3 flex justify-between items-center group relative"
                        >
                          <span className="text-xs text-slate-700 dark:text-slate-300 pr-10 pl-10 leading-relaxed">
                            {language === "ar" ? item.contentAr : item.contentEn}
                          </span>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setItemForm({ contentAr: item.contentAr, contentEn: item.contentEn });
                                setItemModal({ open: true, mode: "edit", id: item.id, sectionId: sect.id });
                              }}
                              className="p-1 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                            >
                              <Edit size={12} />
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="p-1 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                            >
                              <Trash size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* --- Modals --- */}

      {/* 1. Section Form Modal */}
      {sectionModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {sectionModal.mode === "create" ? t("terms.addSection") : t("terms.editSection")}
              </h3>
              <button onClick={() => setSectionModal({ open: false })} className="text-slate-400 hover:text-slate-655"><X size={20} /></button>
            </div>
            <form onSubmit={handleSectionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("terms.sectionTitleAr")}</label>
                <input
                  type="text" required
                  value={sectionForm.titleAr} onChange={(e) => setSectionForm({ ...sectionForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("terms.sectionTitleEn")}</label>
                <input
                  type="text" required
                  value={sectionForm.titleEn} onChange={(e) => setSectionForm({ ...sectionForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("common.order")}</label>
                <input
                  type="number" required
                  value={sectionForm.order} onChange={(e) => setSectionForm({ ...sectionForm, order: e.target.value })}
                  placeholder={t("common.order")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setSectionModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
                <button
                  type="submit" disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Item Form Modal */}
      {itemModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">{t("terms.addItem")}</h3>
              <button onClick={() => setItemModal({ open: false })} className="text-slate-400 hover:text-slate-655"><X size={20} /></button>
            </div>
            <form onSubmit={handleItemSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("terms.itemContentAr")}</label>
                <textarea
                  required value={itemForm.contentAr} onChange={(e) => setItemForm({ ...itemForm, contentAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={3}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("terms.itemContentEn")}</label>
                <textarea
                  required value={itemForm.contentEn} onChange={(e) => setItemForm({ ...itemForm, contentEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={3}
                  dir="ltr"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setItemModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
                <button
                  type="submit" disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={confirmDialog.onConfirm}
        onCancel={confirmDialog.onCancel}
      />
    </div>
  );
};

export default Terms;
