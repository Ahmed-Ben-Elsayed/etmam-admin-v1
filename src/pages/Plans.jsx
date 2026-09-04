import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Plus, Edit, Trash, X, Award, CheckCircle, Loader, FolderOpen } from "lucide-react";

const Plans = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals States
  const [planModal, setPlanModal] = useState({ open: false, mode: "create", id: null });
  const [featureModal, setFeatureModal] = useState({ open: false, id: null, planId: null });

  // Forms States
  const [planForm, setPlanForm] = useState({
    monthlyprice: "", yearlyprice: "", descAr: "", descEn: "", tagAr: "", tagEn: ""
  });
  const [featureForm, setFeatureForm] = useState({ titleAr: "", titleEn: "" });

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const response = await api.get("/plans");
      setPlans(response.data.data || []);
    } catch (err) {
      console.error("Failed to load plans:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // --- Plan CRUD ---
  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        monthlyprice: Number(planForm.monthlyprice),
        yearlyprice: Number(planForm.yearlyprice),
        descAr: planForm.descAr,
        descEn: planForm.descEn,
        tagAr: planForm.tagAr || "",
        tagEn: planForm.tagEn || ""
      };

      if (planModal.mode === "create") {
        await api.post("/plans", payload);
      } else {
        await api.put(`/plans/${planModal.id}`, payload);
      }
      setPlanModal({ open: false, mode: "create", id: null });
      fetchPlans();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deletePlan = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          await api.delete(`/plans/${id}`);
          fetchPlans();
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

  // --- Feature CRUD ---
  const handleFeatureSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        titleAr: featureForm.titleAr,
        titleEn: featureForm.titleEn,
        plansId: Number(featureModal.planId)
      };

      await api.post("/plans/features", payload);
      setFeatureModal({ open: false, planId: null });
      fetchPlans();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteFeature = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          await api.delete(`/plans/features/${id}`);
          fetchPlans();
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
            {t("plans.title")}
          </h2>
        </div>
        <button
          onClick={() => {
            setPlanForm({ monthlyprice: "", yearlyprice: "", descAr: "", descEn: "", tagAr: "", tagEn: "" });
            setPlanModal({ open: true, mode: "create", id: null });
          }}
          className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2"
        >
          <Plus size={18} />
          {t("plans.addPlan")}
        </button>
      </div>

      {loading && plans.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
            <FolderOpen size={40} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        /* Plans grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between relative group hover:border-[#063B26] dark:hover:border-emerald-400 transition-all shadow-sm"
            >
              {/* Badge/Tag */}
              {(plan.tagAr || plan.tagEn) && (
                <span className="absolute top-4 left-4 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Award size={12} />
                  {language === "ar" ? plan.tagAr : plan.tagEn}
                </span>
              )}

              <div className="space-y-6">
                {/* Price Display */}
                <div className="pt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-800 dark:text-white">{plan.monthlyprice}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">SAR / month</span>
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    Or {plan.yearlyprice} SAR / year
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === "ar" ? plan.descAr : plan.descEn}
                </p>

                {/* Plan Features */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center border-b pb-2 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">{t("plans.features")}</span>
                    <button
                      onClick={() => {
                        setFeatureForm({ titleAr: "", titleEn: "" });
                        setFeatureModal({ open: true, planId: plan.id });
                      }}
                      className="text-[10px] font-bold text-primary-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                    >
                      <Plus size={10} />
                      {t("plans.addFeature")}
                    </button>
                  </div>

                  <ul className="space-y-2">
                    {(plan.features || []).map((feat) => (
                      <li key={feat.id} className="flex justify-between items-center group/feat text-xs">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                          <span>{language === "ar" ? feat.titleAr : feat.titleEn}</span>
                        </div>
                        <button
                          onClick={() => deleteFeature(feat.id)}
                          className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950 p-1 rounded opacity-0 group-hover/feat:opacity-100 transition-opacity"
                        >
                          <Trash size={10} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-2 justify-end border-t pt-4 mt-6 border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setPlanForm({
                      monthlyprice: plan.monthlyprice,
                      yearlyprice: plan.yearlyprice,
                      descAr: plan.descAr,
                      descEn: plan.descEn,
                      tagAr: plan.tagAr || "",
                      tagEn: plan.tagEn || ""
                    });
                    setPlanModal({ open: true, mode: "edit", id: plan.id });
                  }}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <Edit size={12} />
                  {t("common.edit")}
                </button>
                <button
                  onClick={() => deletePlan(plan.id)}
                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <Trash size={12} />
                  {t("common.delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- Modals --- */}

      {/* 1. Plan Form Modal */}
      {planModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {planModal.mode === "create" ? t("plans.addPlan") : t("plans.editPlan")}
              </h3>
              <button onClick={() => setPlanModal({ open: false })} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handlePlanSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("plans.monthlyPrice")}</label>
                  <input
                    type="number" step="any" required
                    value={planForm.monthlyprice} onChange={(e) => setPlanForm({ ...planForm, monthlyprice: e.target.value })}
                    placeholder={t("plans.monthlyPrice")}
                    className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("plans.yearlyPrice")}</label>
                  <input
                    type="number" step="any" required
                    value={planForm.yearlyprice} onChange={(e) => setPlanForm({ ...planForm, yearlyprice: e.target.value })}
                    placeholder={t("plans.yearlyPrice")}
                    className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("plans.descAr")}</label>
                <textarea
                  required value={planForm.descAr} onChange={(e) => setPlanForm({ ...planForm, descAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={2}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("plans.descEn")}</label>
                <textarea
                  required value={planForm.descEn} onChange={(e) => setPlanForm({ ...planForm, descEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none" rows={2}
                  dir="ltr"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("plans.tagAr")}</label>
                  <input
                    type="text"
                    value={planForm.tagAr} onChange={(e) => setPlanForm({ ...planForm, tagAr: e.target.value })}
                    placeholder={t("plans.tagAr")}
                    className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">{t("plans.tagEn")}</label>
                  <input
                    type="text"
                    value={planForm.tagEn} onChange={(e) => setPlanForm({ ...planForm, tagEn: e.target.value })}
                    placeholder={t("plans.tagEn")}
                    className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setPlanModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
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

      {/* 2. Feature Form Modal */}
      {featureModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">{t("plans.addFeature")}</h3>
              <button onClick={() => setFeatureModal({ open: false })} className="text-slate-400 hover:text-slate-650"><X size={20} /></button>
            </div>
            <form onSubmit={handleFeatureSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("plans.featureAr")}</label>
                <input
                  type="text" required
                  value={featureForm.titleAr} onChange={(e) => setFeatureForm({ ...featureForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("plans.featureEn")}</label>
                <input
                  type="text" required
                  value={featureForm.titleEn} onChange={(e) => setFeatureForm({ ...featureForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setFeatureModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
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

export default Plans;
