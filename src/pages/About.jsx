import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import {
  Loader,
  Trash2,
  PencilLine,
  Plus,
  X,
  Image as ImageIcon,
  BarChart3,
  Users,
  Layers,
  Hash,
  Heading,
  Eye
} from "lucide-react";
import useToast from "../hooks/useToast";
import ToastContainer from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

// ─── Reusable Field ────────────────────────────────────────────
const Field = ({ label, value, onChange, type = "input", dir, rows = 3, placeholder }) => (
  <div>
    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">{label}</label>
    {type === "textarea" ? (
      <textarea
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        dir={dir}
        className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-none"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        dir={dir}
        className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
      />
    )}
  </div>
);

// ─── Save Button ────────────────────────────────────────────────
const SaveBtn = ({ loading, onClick, label }) => (
  <button
    onClick={onClick}
    disabled={loading}
    className="px-6 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center gap-2 transition-colors"
  >
    {loading && <Loader className="animate-spin" size={15} />}
    {label}
  </button>
);

// ─── Card ────────────────────────────────────────────────────────
const Card = ({ children, className = "" }) => (
  <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm ${className}`}>
    {children}
  </div>
);

const About = () => {
  const { t, language } = useApp();
  const { toasts, toast, removeToast } = useToast();
  const [activeTab, setActiveTab] = useState("header");

  // ── Confirm Delete
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ══ Header state ═════════════════════════════════════════════
  const [header, setHeader] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "" });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  // ══ About Content state ══════════════════════════════════════
  const [content, setContent] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "", counter: "" });
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);

  // ══ Vision & Mission state ═══════════════════════════════════
  const [vision, setVision] = useState({
    visionTitleAr: "", visionTitleEn: "", visionDescAr: "", visionDescEn: "", visionImg: null, visionPreviewUrl: "",
    missionTitleAr: "", missionTitleEn: "", missionDescAr: "", missionDescEn: "", missionImg: null, missionPreviewUrl: ""
  });
  const [visionLoading, setVisionLoading] = useState(false);
  const [visionSaving, setVisionSaving] = useState(false);

  // ══ Why Choice state ═════════════════════════════════════════
  const [whyChoiceFeatures, setWhyChoiceFeatures] = useState([]);
  const [whyChoiceLoading, setWhyChoiceLoading] = useState(false);
  const [whyChoiceForm, setWhyChoiceForm] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "", icon: null, iconPreview: "", editId: null });
  const [whyChoiceSaving, setWhyChoiceSaving] = useState(false);

  // ══ Ads state ════════════════════════════════════════════════
  const [ads, setAds] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "" });
  const [adsLoading, setAdsLoading] = useState(false);
  const [adsSaving, setAdsSaving] = useState(false);

  // ══ Ads Features state ═══════════════════════════════════════
  const [adsFeatures, setAdsFeatures] = useState([]);
  const [adsFeaturesLoading, setAdsFeaturesLoading] = useState(false);
  const [adsFeatureForm, setAdsFeatureForm] = useState({ count: "", titleAr: "", titleEn: "", editId: null });
  const [adsFeatureSaving, setAdsFeatureSaving] = useState(false);

  // ═══════════════════════════════════════════════════════════════
  // Fetch Function
  // ═══════════════════════════════════════════════════════════════
  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get("/about/header");
      const d = res.data.data;
      if (d) setHeader({ titleAr: d.titleAr || "", titleEn: d.titleEn || "", descAr: d.descAr || "", descEn: d.descEn || "" });
    } catch (e) { console.error(e); }
    finally { setHeaderLoading(false); }
  };

  const fetchContent = async () => {
    setContentLoading(true);
    try {
      const res = await api.get("/about/about-about");
      const d = res.data.data;
      if (d) setContent({ titleAr: d.titleAr || "", titleEn: d.titleEn || "", descAr: d.descAr || "", descEn: d.descEn || "", counter: d.counter ?? "" });
    } catch (e) { console.error(e); }
    finally { setContentLoading(false); }
  };

  const fetchVision = async () => {
    setVisionLoading(true);
    try {
      const res = await api.get("/about/vision-mission");
      const d = res.data.data;
      if (d) setVision({
        visionTitleAr: d.visionTitleAr || "", visionTitleEn: d.visionTitleEn || "", visionDescAr: d.visionDescAr || "", visionDescEn: d.visionDescEn || "", visionImg: null, visionPreviewUrl: d.visionImg || "",
        missionTitleAr: d.missionTitleAr || "", missionTitleEn: d.missionTitleEn || "", missionDescAr: d.missionDescAr || "", missionDescEn: d.missionDescEn || "", missionImg: null, missionPreviewUrl: d.missionImg || ""
      });
    } catch (e) { console.error(e); }
    finally { setVisionLoading(false); }
  };

  const fetchWhyChoiceFeatures = async () => {
    setWhyChoiceLoading(true);
    try {
      const res = await api.get("/about/why-choice/features");
      setWhyChoiceFeatures(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setWhyChoiceLoading(false); }
  };

  const fetchAds = async () => {
    setAdsLoading(true);
    try {
      const res = await api.get("/about/ads");
      const d = res.data.data;
      if (d) setAds({ titleAr: d.titleAr || "", titleEn: d.titleEn || "", descAr: d.descAr || "", descEn: d.descEn || "" });
    } catch (e) { console.error(e); }
    finally { setAdsLoading(false); }
  };

  const fetchAdsFeatures = async () => {
    setAdsFeaturesLoading(true);
    try {
      const res = await api.get("/about/ads/features");
      setAdsFeatures(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setAdsFeaturesLoading(false); }
  };

  useEffect(() => {
    fetchHeader();
    fetchContent();
    fetchVision();
    fetchWhyChoiceFeatures();
    fetchAds();
    fetchAdsFeatures();
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // Save Handlers
  // ═══════════════════════════════════════════════════════════════
  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      await api.post("/about/header", header);
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setHeaderSaving(false); }
  };

  const saveContent = async () => {
    setContentSaving(true);
    try {
      await api.post("/about/about-about", { ...content, counter: Number(content.counter) });
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setContentSaving(false); }
  };

  const saveVision = async () => {
    setVisionSaving(true);
    try {
      const fd = new FormData();
      fd.append("visionTitleAr", vision.visionTitleAr);
      fd.append("visionTitleEn", vision.visionTitleEn);
      fd.append("visionDescAr", vision.visionDescAr);
      fd.append("visionDescEn", vision.visionDescEn);
      fd.append("missionTitleAr", vision.missionTitleAr);
      fd.append("missionTitleEn", vision.missionTitleEn);
      fd.append("missionDescAr", vision.missionDescAr);
      fd.append("missionDescEn", vision.misionDescEn);
      if (vision.visionImg) fd.append("visionImg", vision.visionImg);
      if (vision.missionImg) fd.append("missionImg", vision.missionImg);

      await api.post("/about/vision-mission", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setVisionSaving(false); }
  };

  const resetWhyChoiceForm = () => setWhyChoiceForm({ titleAr: "", titleEn: "", descAr: "", descEn: "", icon: null, iconPreview: "", editId: null });

  const saveWhyChoiceFeature = async () => {
    if (!whyChoiceForm.titleAr || !whyChoiceForm.titleEn) {
      toast.error("العنوان مطلوب");
      return;
    }
    setWhyChoiceSaving(true);
    try {
      const fd = new FormData();
      fd.append("titleAr", whyChoiceForm.titleAr);
      fd.append("titleEn", whyChoiceForm.titleEn);
      fd.append("descAr", whyChoiceForm.descAr);
      fd.append("descEn", whyChoiceForm.descEn);
      if (whyChoiceForm.icon) fd.append("img", whyChoiceForm.icon);

      if (whyChoiceForm.editId) {
        await api.put(`/about/why-choice/features/${whyChoiceForm.editId}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.savedSuccess"));
      } else {
        await api.post("/about/why-choice/features", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.addedSuccess") || "تم الإضافة");
      }
      resetWhyChoiceForm();
      fetchWhyChoiceFeatures();
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally { setWhyChoiceSaving(false); }
  };

  const startEditWhyChoice = (f) => {
    setWhyChoiceForm({ titleAr: f.titleAr, titleEn: f.titleEn, descAr: f.descAr || "", descEn: f.descEn || "", icon: null, iconPreview: f.icon || "", editId: f.id });
  };

  const saveAds = async () => {
    setAdsSaving(true);
    try {
      await api.post("/about/ads", ads);
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setAdsSaving(false); }
  };

  const resetAdsFeatureForm = () => setAdsFeatureForm({ count: "", titleAr: "", titleEn: "", editId: null });

  const saveAdsFeature = async () => {
    if (!adsFeatureForm.titleAr || !adsFeatureForm.count) {
      toast.error("العنوان والعدد مطلوبان");
      return;
    }
    setAdsFeatureSaving(true);
    try {
      const payload = { count: Number(adsFeatureForm.count), titleAr: adsFeatureForm.titleAr, titleEn: adsFeatureForm.titleEn };
      if (adsFeatureForm.editId) {
        await api.put(`/about/ads/features/${adsFeatureForm.editId}`, payload);
        toast.success(t("common.savedSuccess"));
      } else {
        await api.post("/about/ads/features", payload);
        toast.success(t("common.addedSuccess") || "تم الإضافة");
      }
      resetAdsFeatureForm();
      fetchAdsFeatures();
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally { setAdsFeatureSaving(false); }
  };

  const startEditAdsFeature = (f) => {
    setAdsFeatureForm({ count: f.count, titleAr: f.titleAr, titleEn: f.titleEn, editId: f.id });
  };

  // ═══════════════════════════════════════════════════════════════
  // Delete Handlers
  // ═══════════════════════════════════════════════════════════════
  const promptDelete = (type, id) => { setDeleteTarget({ type, id }); setConfirmOpen(true); };

  const handleDeleteConfirmed = async () => {
    setConfirmOpen(false);
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    try {
      if (type === "whyChoice") { await api.delete(`/about/why-choice/features/${id}`); fetchWhyChoiceFeatures(); }
      if (type === "adsFeature") { await api.delete(`/about/ads/features/${id}`); fetchAdsFeatures(); }
      toast.success(t("common.deletedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setDeleteTarget(null); }
  };

  // ═══════════════════════════════════════════════════════════════
  // Tab Config
  // ═══════════════════════════════════════════════════════════════
  const tabConfig = [
    { id: "header", label: "عنوان الصفحة", icon: Heading },
    { id: "content", label: "محتوى الصفحة", icon: Users },
    { id: "vision", label: "الرؤية والرسالة", icon: Layers },
    { id: "whyChoice", label: "لماذا تختارنا", icon: Layers },
    { id: "ads", label: "الإحصائيات", icon: BarChart3 }
  ];

  const LoadingBox = () => (
    <div className="py-16 flex justify-center">
      <Loader className="animate-spin text-slate-300" size={28} />
    </div>
  );

  const EmptyBox = () => (
    <div className="py-14 flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 gap-3">
      <Layers size={40} strokeWidth={1.2} />
      <p className="text-sm">{t("common.noData")}</p>
    </div>
  );

  // ─── Image Upload Field ──────────────────────────────────────
  const ImageUpload = ({ label, preview, onChange }) => (
    <div>
      <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">{label}</label>
      <div className="flex items-center gap-4">
        {preview && (
          <img src={preview} alt="preview" className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
        )}
        <label className="flex items-center gap-2 cursor-pointer px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors">
          <ImageIcon size={14} />
          {preview ? "تغيير الصورة" : "رفع صورة"}
          <input type="file" accept="image/*" className="hidden" onChange={onChange} />
        </label>
      </div>
    </div>
  );

  return (
    <>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <ConfirmDialog
        open={confirmOpen}
        title={t("common.confirmDeleteTitle")}
        message={t("common.confirmDeleteMsg")}
        confirmText={t("common.delete")}
        cancelText={t("common.cancel")}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
      />

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">إدارة صفحة من نحن</h2>
          <p className="text-xs text-slate-400 mt-0.5">تحكم في محتوى صفحة من نحن — الهيدر، الرؤية والرسالة، مزايا الاختيار، والإحصائيات</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none">
          {tabConfig.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors -mb-px ${
                activeTab === id
                  ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* ── Tab: Header ───────────────────────────────────────── */}
        {activeTab === "header" && (
          <Card>
            {headerLoading ? <LoadingBox /> : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="العنوان بالعربي" value={header.titleAr} onChange={e => setHeader({ ...header, titleAr: e.target.value })} placeholder="من نحن" />
                  <Field label="العنوان بالإنجليزي" value={header.titleEn} onChange={e => setHeader({ ...header, titleEn: e.target.value })} placeholder="About Us" dir="ltr" />
                  <Field label="الوصف بالعربي" type="textarea" value={header.descAr} onChange={e => setHeader({ ...header, descAr: e.target.value })} rows={4} />
                  <Field label="الوصف بالإنجليزي" type="textarea" value={header.descEn} onChange={e => setHeader({ ...header, descEn: e.target.value })} rows={4} dir="ltr" />
                </div>
                <SaveBtn loading={headerSaving} onClick={saveHeader} label={t("common.save")} />
              </div>
            )}
          </Card>
        )}

        {/* ── Tab: Content ──────────────────────────────────────── */}
        {activeTab === "content" && (
          <Card>
            {contentLoading ? <LoadingBox /> : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="العنوان بالعربي" value={content.titleAr} onChange={e => setContent({ ...content, titleAr: e.target.value })} placeholder="رحلتنا في تأسيس الأعمال" />
                  <Field label="العنوان بالإنجليزي" value={content.titleEn} onChange={e => setContent({ ...content, titleEn: e.target.value })} placeholder="Our Journey" dir="ltr" />
                  <Field label="الوصف بالعربي" type="textarea" value={content.descAr} onChange={e => setContent({ ...content, descAr: e.target.value })} rows={4} />
                  <Field label="الوصف بالإنجليزي" type="textarea" value={content.descEn} onChange={e => setContent({ ...content, descEn: e.target.value })} rows={4} dir="ltr" />
                  <Field label="العداد" type="number" value={content.counter} onChange={e => setContent({ ...content, counter: e.target.value })} placeholder="10" dir="ltr" />
                </div>
                <SaveBtn loading={contentSaving} onClick={saveContent} label={t("common.save")} />
              </div>
            )}
          </Card>
        )}

        {/* ── Tab: Vision & Mission ──────────────────────────────── */}
        {activeTab === "vision" && (
          <Card>
            {visionLoading ? <LoadingBox /> : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Vision Column */}
                  <div className="space-y-4 border-b md:border-b-0 md:border-l border-slate-200 dark:border-slate-800 md:pl-6 pb-6 md:pb-0">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-2">رؤيتنا (Our Vision)</h3>
                    <Field label="عنوان الرؤية بالعربي" value={vision.visionTitleAr} onChange={e => setVision({ ...vision, visionTitleAr: e.target.value })} placeholder="رؤيتنا" />
                    <Field label="عنوان الرؤية بالإنجليزي" value={vision.visionTitleEn} onChange={e => setVision({ ...vision, visionTitleEn: e.target.value })} placeholder="Our Vision" dir="ltr" />
                    <Field label="وصف الرؤية بالعربي" type="textarea" value={vision.visionDescAr} onChange={e => setVision({ ...vision, visionDescAr: e.target.value })} rows={3} />
                    <Field label="وصف الرؤية بالإنجليزي" type="textarea" value={vision.visionDescEn} onChange={e => setVision({ ...vision, visionDescEn: e.target.value })} rows={3} dir="ltr" />
                    <ImageUpload
                      label="صورة الرؤية"
                      preview={vision.visionPreviewUrl}
                      onChange={e => {
                        const f = e.target.files[0];
                        if (f) setVision({ ...vision, visionImg: f, visionPreviewUrl: URL.createObjectURL(f) });
                      }}
                    />
                  </div>

                  {/* Mission Column */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-2">رسالتنا (Our Mission)</h3>
                    <Field label="عنوان الرسالة بالعربي" value={vision.missionTitleAr} onChange={e => setVision({ ...vision, missionTitleAr: e.target.value })} placeholder="رسالتنا" />
                    <Field label="عنوان الرسالة بالإنجليزي" value={vision.missionTitleEn} onChange={e => setVision({ ...vision, missionTitleEn: e.target.value })} placeholder="Our Mission" dir="ltr" />
                    <Field label="وصف الرسالة بالعربي" type="textarea" value={vision.missionDescAr} onChange={e => setVision({ ...vision, missionDescAr: e.target.value })} rows={3} />
                    <Field label="وصف الرسالة بالإنجليزي" type="textarea" value={vision.missionDescEn} onChange={e => setVision({ ...vision, missionDescEn: e.target.value })} rows={3} dir="ltr" />
                    <ImageUpload
                      label="صورة الرسالة"
                      preview={vision.missionPreviewUrl}
                      onChange={e => {
                        const f = e.target.files[0];
                        if (f) setVision({ ...vision, missionImg: f, missionPreviewUrl: URL.createObjectURL(f) });
                      }}
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <SaveBtn loading={visionSaving} onClick={saveVision} label={t("common.save")} />
                </div>
              </div>
            )}
          </Card>
        )}

        {/* ── Tab: Why Choice ─────────────────────────────────────── */}
        {activeTab === "whyChoice" && (
          <div className="space-y-5">
            {/* Form */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
                {whyChoiceForm.editId ? "تعديل الميزة" : "إضافة ميزة جديدة"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="العنوان بالعربي" value={whyChoiceForm.titleAr} onChange={e => setWhyChoiceForm({ ...whyChoiceForm, titleAr: e.target.value })} placeholder="ميزة..." />
                <Field label="العنوان بالإنجليزي" value={whyChoiceForm.titleEn} onChange={e => setWhyChoiceForm({ ...whyChoiceForm, titleEn: e.target.value })} placeholder="Feature..." dir="ltr" />
                <Field label="الوصف بالعربي" type="textarea" value={whyChoiceForm.descAr} onChange={e => setWhyChoiceForm({ ...whyChoiceForm, descAr: e.target.value })} rows={2} />
                <Field label="الوصف بالإنجليزي" type="textarea" value={whyChoiceForm.descEn} onChange={e => setWhyChoiceForm({ ...whyChoiceForm, descEn: e.target.value })} rows={2} dir="ltr" />
                <ImageUpload
                  label="الأيقونة"
                  preview={whyChoiceForm.iconPreview}
                  onChange={e => {
                    const f = e.target.files[0];
                    if (f) setWhyChoiceForm({ ...whyChoiceForm, icon: f, iconPreview: URL.createObjectURL(f) });
                  }}
                />
              </div>
              <div className="flex gap-3 mt-4">
                <SaveBtn loading={whyChoiceSaving} onClick={saveWhyChoiceFeature} label={whyChoiceForm.editId ? t("common.save") : "إضافة"} />
                {whyChoiceForm.editId && (
                  <button onClick={resetWhyChoiceForm} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <X size={14} /> إلغاء
                  </button>
                )}
              </div>
            </Card>

            {/* List */}
            <Card>
              {whyChoiceLoading ? <LoadingBox /> : whyChoiceFeatures.length === 0 ? <EmptyBox /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {whyChoiceFeatures.map(f => (
                    <div key={f.id} className="border border-slate-100 dark:border-slate-800 rounded-xl p-4 space-y-2 hover:shadow-sm transition">
                      {f.icon && <img src={f.icon} alt="" className="w-10 h-10 object-contain rounded-lg" />}
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">{language === "ar" ? f.titleAr : f.titleEn}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{language === "ar" ? f.descAr : f.descEn}</p>
                      <div className="flex gap-2 pt-1">
                        <button onClick={() => startEditWhyChoice(f)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                          <PencilLine size={12} /> تعديل
                        </button>
                        <button onClick={() => promptDelete("whyChoice", f.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold">
                          <Trash2 size={12} /> حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* ── Tab: Ads (الإحصائيات) ───────────────────────────────── */}
        {activeTab === "ads" && (
          <div className="space-y-5">
            <Card>
              {adsLoading ? <LoadingBox /> : (
                <div className="space-y-5">
                  <p className="text-xs text-slate-400">عنوان ووصف قسم الإحصائيات في صفحة من نحن</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="العنوان بالعربي" value={ads.titleAr} onChange={e => setAds({ ...ads, titleAr: e.target.value })} placeholder="إحصائيات النجاح" />
                    <Field label="العنوان بالإنجليزي" value={ads.titleEn} onChange={e => setAds({ ...ads, titleEn: e.target.value })} placeholder="Success Statistics" dir="ltr" />
                    <Field label="الوصف بالعربي" type="textarea" value={ads.descAr} onChange={e => setAds({ ...ads, descAr: e.target.value })} />
                    <Field label="الوصف بالإنجليزي" type="textarea" value={ads.descEn} onChange={e => setAds({ ...ads, descEn: e.target.value })} dir="ltr" />
                  </div>
                  <SaveBtn loading={adsSaving} onClick={saveAds} label={t("common.save")} />
                </div>
              )}
            </Card>

            {/* Form */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
                {adsFeatureForm.editId ? "تعديل الإحصائية" : "إضافة إحصائية جديدة"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="العدد" type="number" value={adsFeatureForm.count} onChange={e => setAdsFeatureForm({ ...adsFeatureForm, count: e.target.value })} placeholder="500" dir="ltr" />
                <Field label="التسمية بالعربي" value={adsFeatureForm.titleAr} onChange={e => setAdsFeatureForm({ ...adsFeatureForm, titleAr: e.target.value })} placeholder="عميل سعيد" />
                <Field label="التسمية بالإنجليزي" value={adsFeatureForm.titleEn} onChange={e => setAdsFeatureForm({ ...adsFeatureForm, titleEn: e.target.value })} placeholder="Happy Client" dir="ltr" />
              </div>
              <div className="flex gap-3 mt-4">
                <SaveBtn loading={adsFeatureSaving} onClick={saveAdsFeature} label={adsFeatureForm.editId ? t("common.save") : "إضافة"} />
                {adsFeatureForm.editId && (
                  <button onClick={resetAdsFeatureForm} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <X size={14} /> إلغاء
                  </button>
                )}
              </div>
            </Card>

            {/* List */}
            <Card>
              {adsFeaturesLoading ? <LoadingBox /> : adsFeatures.length === 0 ? <EmptyBox /> : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {adsFeatures.map(f => (
                    <div key={f.id} className="border border-slate-100 dark:border-slate-800 rounded-xl p-4 text-center space-y-1">
                      <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{f.count.toLocaleString()}</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{language === "ar" ? f.titleAr : f.titleEn}</p>
                      <div className="flex justify-center gap-2 pt-2">
                        <button onClick={() => startEditAdsFeature(f)} className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-500">
                          <PencilLine size={13} />
                        </button>
                        <button onClick={() => promptDelete("adsFeature", f.id)} className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-500">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </>
  );
};

export default About;
