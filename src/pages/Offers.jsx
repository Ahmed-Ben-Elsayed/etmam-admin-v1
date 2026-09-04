import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Plus, Edit, Trash, X, Percent, Image, Loader, FolderOpen, Heading } from "lucide-react";

const Offers = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [activeSubTab, setActiveSubTab] = useState("offers"); // 'offers' or 'header'
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal State
  const [offerModal, setOfferModal] = useState({ open: false, mode: "create", id: null });

  // Form Fields State
  const [offerForm, setOfferForm] = useState({
    titleAr: "", titleEn: "", descAr: "", descEn: "", img: null, previewImg: ""
  });

  // Header State
  const [header, setHeader] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "" });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const response = await api.get("/offers");
      setOffers(response.data.data || []);
    } catch (err) {
      console.error("Failed to load offers:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get("/offers/header");
      const d = res.data.data;
      if (d) {
        setHeader({
          titleAr: d.titleAr || "",
          titleEn: d.titleEn || "",
          descAr: d.descAr || "",
          descEn: d.descEn || ""
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setHeaderLoading(false);
    }
  };

  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      await api.post("/offers/header", {
        titleAr: header.titleAr,
        titleEn: header.titleEn,
        descAr: header.descAr,
        descEn: header.descEn
      });
      toast.success(t("common.savedSuccess"));
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally {
      setHeaderSaving(false);
    }
  };

  useEffect(() => {
    fetchOffers();
    fetchHeader();
  }, []);

  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", offerForm.titleAr);
      data.append("titleEn", offerForm.titleEn);
      data.append("descAr", offerForm.descAr);
      data.append("descEn", offerForm.descEn);
      if (offerForm.img) {
        data.append("img", offerForm.img);
      }

      if (offerModal.mode === "create") {
        await api.post("/offers", data, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.put(`/offers/${offerModal.id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
      }
      setOfferModal({ open: false, mode: "create", id: null });
      fetchOffers();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteOffer = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/offers/${id}`);
          fetchOffers();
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
            {t("offers.title")}
          </h2>
        </div>
        {activeSubTab === "offers" && (
          <button
            onClick={() => {
              setOfferForm({ titleAr: "", titleEn: "", descAr: "", descEn: "", img: null, previewImg: "" });
              setOfferModal({ open: true, mode: "create", id: null });
            }}
            className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2"
          >
            <Plus size={18} />
            {t("offers.addOffer")}
          </button>
        )}
      </div>

      {/* Sub Tabs Toggle */}
      <div className="flex bg-slate-200/60 dark:bg-slate-900 p-1 rounded-xl w-fit gap-1">
        <button
          onClick={() => setActiveSubTab("header")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "header"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <Heading size={14} className="inline-block mr-1 ml-1" />
          {t("headers.title") || "عنوان الصفحة"}
        </button>
        <button
          onClick={() => setActiveSubTab("offers")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "offers"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <Percent size={14} className="inline-block mr-1 ml-1" />
          {t("nav.offers") || "العروض"}
        </button>
      </div>

      {activeSubTab === "header" ? (
        headerLoading ? (
          <div className="py-20 flex items-center justify-center">
            <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-4xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.titleAr")}
                </label>
                <input
                  type="text"
                  required
                  value={header.titleAr}
                  onChange={(e) => setHeader({ ...header, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.titleEn")}
                </label>
                <input
                  type="text"
                  required
                  value={header.titleEn}
                  onChange={(e) => setHeader({ ...header, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all focus:ring-2 focus:ring-emerald-500/40"
                  dir="ltr"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.descAr")}
                </label>
                <textarea
                  required
                  value={header.descAr}
                  onChange={(e) => setHeader({ ...header, descAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all resize-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("headers.descEn")}
                </label>
                <textarea
                  required
                  value={header.descEn}
                  onChange={(e) => setHeader({ ...header, descEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all resize-none focus:ring-2 focus:ring-emerald-500/40"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={saveHeader}
                disabled={headerSaving}
                className="px-6 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center gap-2 transition-colors"
              >
                {headerSaving && <Loader className="animate-spin" size={15} />}
                {t("common.save")}
              </button>
            </div>
          </div>
        )
      ) : loading && offers.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : offers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
            <FolderOpen size={40} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        /* Offers grid list */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group transition-colors"
            >
              <div>
                <div className="relative">
                  <img
                    src={offer.img}
                    alt={offer.titleAr}
                    className="w-full h-44 object-cover"
                  />
                  <span className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full shadow-md">
                    <Percent size={16} />
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <h4 className="font-bold text-slate-800 dark:text-white text-base">
                    {language === "ar" ? offer.titleAr : offer.titleEn}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                    {language === "ar" ? offer.descAr : offer.descEn}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-end gap-2">
                <button
                  onClick={() => {
                    setOfferForm({
                      titleAr: offer.titleAr,
                      titleEn: offer.titleEn,
                      descAr: offer.descAr,
                      descEn: offer.descEn,
                      img: null,
                      previewImg: offer.img
                    });
                    setOfferModal({ open: true, mode: "edit", id: offer.id });
                  }}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center gap-1"
                >
                  <Edit size={12} />
                  {t("common.edit")}
                </button>
                <button
                  onClick={() => deleteOffer(offer.id)}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-red-500 hover:bg-slate-50 dark:hover:bg-slate-850 flex items-center gap-1"
                >
                  <Trash size={12} />
                  {t("common.delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Offer Form Modal */}
      {offerModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {offerModal.mode === "create" ? t("offers.addOffer") : t("offers.editOffer")}
              </h3>
              <button onClick={() => setOfferModal({ open: false })} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleOfferSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("offers.titleAr")}</label>
                <input
                  type="text" required
                  value={offerForm.titleAr} onChange={(e) => setOfferForm({ ...offerForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("offers.titleEn")}</label>
                <input
                  type="text" required
                  value={offerForm.titleEn} onChange={(e) => setOfferForm({ ...offerForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("offers.descAr")}</label>
                <textarea
                  required value={offerForm.descAr} onChange={(e) => setOfferForm({ ...offerForm, descAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={3}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("offers.descEn")}</label>
                <textarea
                  required value={offerForm.descEn} onChange={(e) => setOfferForm({ ...offerForm, descEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={3}
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("offers.image")}</label>
                <div className="flex gap-4 items-center">
                  {offerForm.previewImg && (
                    <img src={offerForm.previewImg} className="w-12 h-10 object-cover rounded border" alt="" />
                  )}
                  <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                    <Image size={14} className="text-slate-400" />
                    <span>{t("common.chooseImage")}</span>
                    <input
                      type="file" accept="image/*" required={offerModal.mode === "create"}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) setOfferForm({ ...offerForm, img: file, previewImg: URL.createObjectURL(file) });
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setOfferModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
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
    </div>
  );
};

export default Offers;
