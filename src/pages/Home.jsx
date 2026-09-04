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
} from "lucide-react";
import useToast from "../hooks/useToast";
import ToastContainer from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const TABS = ["about", "aboutFeatures", "ads", "servicesIntroduced"];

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

// ═══════════════════════════════════════════════════════════════
const Home = () => {
  const { t, language } = useApp();
  const { toasts, toast, removeToast } = useToast();
  const [activeTab, setActiveTab] = useState("header");

  // ── Confirm Delete
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ══ Header state ═════════════════════════════════════════════
  const [header, setHeader] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "", contentAr: "", contentEn: "", img: null, previewUrl: "" });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  // ══ About Section state ══════════════════════════════════════
  const [about, setAbout] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "", numOfSuccess: "" });
  const [aboutLoading, setAboutLoading] = useState(false);
  const [aboutSaving, setAboutSaving] = useState(false);

  // ══ About Features state ══════════════════════════════════════
  const [features, setFeatures] = useState([]);
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [featureForm, setFeatureForm] = useState({ titleAr: "", titleEn: "", descAr: "", descEn: "", icon: null, iconPreview: "", editId: null });
  const [featureSaving, setFeatureSaving] = useState(false);

  // ══ Ads state ════════════════════════════════════════════════
  const [ads, setAds] = useState({ titleAr: "", titleEn: "" });
  const [adsLoading, setAdsLoading] = useState(false);
  const [adsSaving, setAdsSaving] = useState(false);

  // ══ Ads Features state ═══════════════════════════════════════
  const [adsFeatures, setAdsFeatures] = useState([]);
  const [adsFeaturesLoading, setAdsFeaturesLoading] = useState(false);
  const [adsFeatureForm, setAdsFeatureForm] = useState({ count: "", titleAr: "", titleEn: "", editId: null });
  const [adsFeatureSaving, setAdsFeatureSaving] = useState(false);

  // ══ Services Introduced state ═════════════════════════════════
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    titleAr: "", titleEn: "", descAr: "", descEn: "",
    icon: null, iconPreview: "", img: null, imgPreview: "", editId: null
  });
  const [serviceSaving, setServiceSaving] = useState(false);
  const [homeServicesSource, setHomeServicesSource] = useState("LEGAL");
  const [homeServicesSourceLoading, setHomeServicesSourceLoading] = useState(false);

  // ═══════════════════════════════════════════════════════════════
  // Fetch
  // ═══════════════════════════════════════════════════════════════
  const fetchAbout = async () => {
    setAboutLoading(true);
    try {
      const res = await api.get("/home/about");
      const d = res.data.data;
      if (d) setAbout({ titleAr: d.titleAr || "", titleEn: d.titleEn || "", descAr: d.descAr || "", descEn: d.descEn || "", numOfSuccess: d.numOfSuccess ?? "" });
    } catch (e) { console.error(e); }
    finally { setAboutLoading(false); }
  };

  const fetchFeatures = async () => {
    setFeaturesLoading(true);
    try {
      const res = await api.get("/home/about/features");
      setFeatures(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setFeaturesLoading(false); }
  };

  const fetchAds = async () => {
    setAdsLoading(true);
    try {
      const res = await api.get("/home/ads");
      const d = res.data.data;
      if (d) setAds({ titleAr: d.titleAr || "", titleEn: d.titleEn || "" });
    } catch (e) { console.error(e); }
    finally { setAdsLoading(false); }
  };

  const fetchAdsFeatures = async () => {
    setAdsFeaturesLoading(true);
    try {
      const res = await api.get("/home/ads/features");
      setAdsFeatures(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setAdsFeaturesLoading(false); }
  };

  const fetchServices = async () => {
    setServicesLoading(true);
    try {
      const res = await api.get("/home/services-introduced");
      setServices(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setServicesLoading(false); }
  };

  const fetchHomeServicesSource = async () => {
    try {
      const res = await api.get("/home/services-display-source");
      setHomeServicesSource(res.data.data?.source || "LEGAL");
    } catch (e) { console.error(e); }
  };

  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get("/home/header");
      const d = res.data.data;
      if (d) setHeader({ titleAr: d.titleAr || "", titleEn: d.titleEn || "", descAr: d.descAr || "", descEn: d.descEn || "", contentAr: d.contentAr || "", contentEn: d.contentEn || "", img: null, previewUrl: d.img || "" });
    } catch (e) { console.error(e); }
    finally { setHeaderLoading(false); }
  };

  useEffect(() => {
    fetchHeader();
    fetchAbout();
    fetchFeatures();
    fetchAds();
    fetchAdsFeatures();
    fetchServices();
    fetchHomeServicesSource();
  }, []);

  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      const fd = new FormData();
      fd.append("titleAr", header.titleAr);
      fd.append("titleEn", header.titleEn);
      fd.append("descAr", header.descAr);
      fd.append("descEn", header.descEn);
      fd.append("contentAr", header.contentAr);
      fd.append("contentEn", header.contentEn);
      if (header.img) fd.append("img", header.img);
      await api.post("/home/header", fd, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setHeaderSaving(false); }
  };

  // ═══════════════════════════════════════════════════════════════
  // Save About
  // ═══════════════════════════════════════════════════════════════
  const saveAbout = async () => {
    setAboutSaving(true);
    try {
      await api.post("/home/about", { ...about, numOfSuccess: Number(about.numOfSuccess) });
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setAboutSaving(false); }
  };

  // ═══════════════════════════════════════════════════════════════
  // About Feature CRUD
  // ═══════════════════════════════════════════════════════════════
  const resetFeatureForm = () => setFeatureForm({ titleAr: "", titleEn: "", descAr: "", descEn: "", icon: null, iconPreview: "", editId: null });

  const saveFeature = async () => {
    if (!featureForm.titleAr || !featureForm.titleEn) {
      toast.error("العنوان مطلوب بالعربي والإنجليزي");
      return;
    }
    setFeatureSaving(true);
    try {
      const fd = new FormData();
      fd.append("titleAr", featureForm.titleAr);
      fd.append("titleEn", featureForm.titleEn);
      fd.append("descAr", featureForm.descAr);
      fd.append("descEn", featureForm.descEn);
      if (featureForm.icon) fd.append("img", featureForm.icon);

      if (featureForm.editId) {
        await api.put(`/home/about/features/${featureForm.editId}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.savedSuccess"));
      } else {
        // must have aboutHome first
        await api.post("/home/about/features", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.addedSuccess") || "تم الإضافة");
      }
      resetFeatureForm();
      fetchFeatures();
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally { setFeatureSaving(false); }
  };

  const startEditFeature = (f) => {
    setFeatureForm({ titleAr: f.titleAr, titleEn: f.titleEn, descAr: f.descAr || "", descEn: f.descEn || "", icon: null, iconPreview: f.icon || "", editId: f.id });
  };

  // ═══════════════════════════════════════════════════════════════
  // Save Ads
  // ═══════════════════════════════════════════════════════════════
  const saveAds = async () => {
    setAdsSaving(true);
    try {
      await api.post("/home/ads", ads);
      toast.success(t("common.savedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setAdsSaving(false); }
  };

  // ═══════════════════════════════════════════════════════════════
  // Ads Features CRUD
  // ═══════════════════════════════════════════════════════════════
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
        await api.put(`/home/ads/features/${adsFeatureForm.editId}`, payload);
        toast.success(t("common.savedSuccess"));
      } else {
        await api.post("/home/ads/features", payload);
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
  // Services Introduced CRUD
  // ═══════════════════════════════════════════════════════════════
  const resetServiceForm = () => setServiceForm({ titleAr: "", titleEn: "", descAr: "", descEn: "", icon: null, iconPreview: "", img: null, imgPreview: "", editId: null });

  const saveService = async () => {
    if (!serviceForm.titleAr || !serviceForm.titleEn) {
      toast.error("العنوان مطلوب");
      return;
    }
    setServiceSaving(true);
    try {
      const fd = new FormData();
      fd.append("titleAr", serviceForm.titleAr);
      fd.append("titleEn", serviceForm.titleEn);
      fd.append("descAr", serviceForm.descAr);
      fd.append("descEn", serviceForm.descEn);
      if (serviceForm.icon) fd.append("icon", serviceForm.icon);
      if (serviceForm.img) fd.append("img", serviceForm.img);

      if (serviceForm.editId) {
        await api.put(`/home/services-introduced/${serviceForm.editId}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.savedSuccess"));
      } else {
        await api.post("/home/services-introduced", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success(t("common.addedSuccess") || "تم الإضافة");
      }
      resetServiceForm();
      fetchServices();
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally { setServiceSaving(false); }
  };

  const startEditService = (s) => {
    setServiceForm({ titleAr: s.titleAr, titleEn: s.titleEn, descAr: s.descAr || "", descEn: s.descEn || "", icon: null, iconPreview: s.icon || "", img: null, imgPreview: s.img || "", editId: s.id });
  };

  const saveHomeServicesSource = async () => {
    setHomeServicesSourceLoading(true);
    try {
      await api.post("/home/services-display-source", { source: homeServicesSource });
      toast.success(t("common.savedSuccess"));
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally {
      setHomeServicesSourceLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════
  // Delete
  // ═══════════════════════════════════════════════════════════════
  const promptDelete = (type, id) => { setDeleteTarget({ type, id }); setConfirmOpen(true); };

  const handleDeleteConfirmed = async () => {
    setConfirmOpen(false);
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    try {
      if (type === "feature") { await api.delete(`/home/about/features/${id}`); fetchFeatures(); }
      if (type === "adsFeature") { await api.delete(`/home/ads/features/${id}`); fetchAdsFeatures(); }
      if (type === "service") { await api.delete(`/home/services-introduced/${id}`); fetchServices(); }
      toast.success(t("common.deletedSuccess"));
    } catch (e) { toast.error(t("common.error")); }
    finally { setDeleteTarget(null); }
  };

  // ═══════════════════════════════════════════════════════════════
  // Tab Config
  // ═══════════════════════════════════════════════════════════════
  const tabConfig = [
    { id: "header", label: "عنوان الصفحة", icon: Heading },
    { id: "about", label: "قسم من نحن", icon: Users },
    { id: "aboutFeatures", label: "مزايا من نحن", icon: Layers },
    { id: "ads", label: "الإحصائيات", icon: BarChart3 },
    { id: "servicesIntroduced", label: "الخدمات المقدمة", icon: Layers },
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

  // ═══════════════════════════════════════════════════════════════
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
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">إدارة الصفحة الرئيسية</h2>
          <p className="text-xs text-slate-400 mt-0.5">تحكم في محتوى الصفحة الرئيسية — قسم من نحن، الإحصائيات، والخدمات</p>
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
                  <Field label="العنوان بالعربي" value={header.titleAr} onChange={e => setHeader({ ...header, titleAr: e.target.value })} placeholder="الرئيسية" />
                  <Field label="العنوان بالإنجليزي" value={header.titleEn} onChange={e => setHeader({ ...header, titleEn: e.target.value })} placeholder="Home" dir="ltr" />
                  <Field label="الوصف بالعربي" type="textarea" value={header.descAr} onChange={e => setHeader({ ...header, descAr: e.target.value })} />
                  <Field label="الوصف بالإنجليزي" type="textarea" value={header.descEn} onChange={e => setHeader({ ...header, descEn: e.target.value })} dir="ltr" />
                  <Field label="المحتوى بالعربي" type="textarea" value={header.contentAr} onChange={e => setHeader({ ...header, contentAr: e.target.value })} rows={4} />
                  <Field label="المحتوى بالإنجليزي" type="textarea" value={header.contentEn} onChange={e => setHeader({ ...header, contentEn: e.target.value })} rows={4} dir="ltr" />
                  <ImageUpload
                    label="صورة الهيدر"
                    preview={header.previewUrl}
                    onChange={e => {
                      const f = e.target.files[0];
                      if (f) setHeader({ ...header, img: f, previewUrl: URL.createObjectURL(f) });
                    }}
                  />
                </div>
                <SaveBtn loading={headerSaving} onClick={saveHeader} label={t("common.save")} />
              </div>
            )}
          </Card>
        )}

        {/* ── Tab: About ─────────────────────────────────────────── */}
        {activeTab === "about" && (
          <Card>
            {aboutLoading ? <LoadingBox /> : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="العنوان بالعربي" value={about.titleAr} onChange={e => setAbout({ ...about, titleAr: e.target.value })} placeholder="من نحن" />
                  <Field label="العنوان بالإنجليزي" value={about.titleEn} onChange={e => setAbout({ ...about, titleEn: e.target.value })} placeholder="About Us" dir="ltr" />
                  <Field label="الوصف بالعربي" type="textarea" value={about.descAr} onChange={e => setAbout({ ...about, descAr: e.target.value })} placeholder="وصف بالعربية..." />
                  <Field label="الوصف بالإنجليزي" type="textarea" value={about.descEn} onChange={e => setAbout({ ...about, descEn: e.target.value })} placeholder="Description in English..." dir="ltr" />
                  <Field label="عدد قصص النجاح" type="number" value={about.numOfSuccess} onChange={e => setAbout({ ...about, numOfSuccess: e.target.value })} placeholder="500" dir="ltr" />
                </div>
                <SaveBtn loading={aboutSaving} onClick={saveAbout} label={t("common.save")} />
              </div>
            )}
          </Card>
        )}

        {/* ── Tab: About Features ────────────────────────────────── */}
        {activeTab === "aboutFeatures" && (
          <div className="space-y-5">
            {/* Form */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
                {featureForm.editId ? "تعديل الميزة" : "إضافة ميزة جديدة"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="العنوان بالعربي" value={featureForm.titleAr} onChange={e => setFeatureForm({ ...featureForm, titleAr: e.target.value })} placeholder="ميزة..." />
                <Field label="العنوان بالإنجليزي" value={featureForm.titleEn} onChange={e => setFeatureForm({ ...featureForm, titleEn: e.target.value })} placeholder="Feature..." dir="ltr" />
                <Field label="الوصف بالعربي" type="textarea" value={featureForm.descAr} onChange={e => setFeatureForm({ ...featureForm, descAr: e.target.value })} rows={2} />
                <Field label="الوصف بالإنجليزي" type="textarea" value={featureForm.descEn} onChange={e => setFeatureForm({ ...featureForm, descEn: e.target.value })} rows={2} dir="ltr" />
                <ImageUpload
                  label="الأيقونة"
                  preview={featureForm.iconPreview}
                  onChange={e => {
                    const f = e.target.files[0];
                    if (f) setFeatureForm({ ...featureForm, icon: f, iconPreview: URL.createObjectURL(f) });
                  }}
                />
              </div>
              <div className="flex gap-3 mt-4">
                <SaveBtn loading={featureSaving} onClick={saveFeature} label={featureForm.editId ? t("common.save") : "إضافة"} />
                {featureForm.editId && (
                  <button onClick={resetFeatureForm} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <X size={14} /> إلغاء
                  </button>
                )}
              </div>
            </Card>

            {/* List */}
            <Card>
              {featuresLoading ? <LoadingBox /> : features.length === 0 ? <EmptyBox /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {features.map(f => (
                    <div key={f.id} className="border border-slate-100 dark:border-slate-800 rounded-xl p-4 space-y-2 hover:shadow-sm transition">
                      {f.icon && <img src={f.icon} alt="" className="w-10 h-10 object-contain rounded-lg" />}
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">{language === "ar" ? f.titleAr : f.titleEn}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{language === "ar" ? f.descAr : f.descEn}</p>
                      <div className="flex gap-2 pt-1">
                        <button onClick={() => startEditFeature(f)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                          <PencilLine size={12} /> تعديل
                        </button>
                        <button onClick={() => promptDelete("feature", f.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold">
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
                  <p className="text-xs text-slate-400">عنوان القسم الذي يعرض الأرقام والإحصائيات في الصفحة الرئيسية</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="العنوان بالعربي" value={ads.titleAr} onChange={e => setAds({ ...ads, titleAr: e.target.value })} placeholder="أرقام تتحدث" />
                    <Field label="العنوان بالإنجليزي" value={ads.titleEn} onChange={e => setAds({ ...ads, titleEn: e.target.value })} placeholder="Numbers Speak" dir="ltr" />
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

        {/* ── Tab: Services Introduced ───────────────────────────── */}
        {activeTab === "servicesIntroduced" && (
          <div className="space-y-5">
            <Card>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    الخدمات المعروضة في قسم خدماتنا بالصفحة الرئيسية
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    اختر مصدر الخدمات التي تظهر في كروت الخدمات الرئيسية بالموقع.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setHomeServicesSource("LEGAL")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      homeServicesSource === "LEGAL"
                        ? "bg-[#063B26] text-white border-[#063B26]"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    الإقامة المميزة
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeServicesSource("CONSULTING")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      homeServicesSource === "CONSULTING"
                        ? "bg-[#063B26] text-white border-[#063B26]"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    الخدمات الاستشارية
                  </button>
                </div>
                <SaveBtn loading={homeServicesSourceLoading} onClick={saveHomeServicesSource} label={t("common.save")} />
              </div>
            </Card>

            {/* Form */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
                {serviceForm.editId ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="العنوان بالعربي" value={serviceForm.titleAr} onChange={e => setServiceForm({ ...serviceForm, titleAr: e.target.value })} placeholder="خدمة قانونية" />
                <Field label="العنوان بالإنجليزي" value={serviceForm.titleEn} onChange={e => setServiceForm({ ...serviceForm, titleEn: e.target.value })} placeholder="Legal Service" dir="ltr" />
                <Field label="الوصف بالعربي" type="textarea" value={serviceForm.descAr} onChange={e => setServiceForm({ ...serviceForm, descAr: e.target.value })} rows={2} />
                <Field label="الوصف بالإنجليزي" type="textarea" value={serviceForm.descEn} onChange={e => setServiceForm({ ...serviceForm, descEn: e.target.value })} rows={2} dir="ltr" />
                <ImageUpload
                  label="الأيقونة (icon)"
                  preview={serviceForm.iconPreview}
                  onChange={e => {
                    const f = e.target.files[0];
                    if (f) setServiceForm({ ...serviceForm, icon: f, iconPreview: URL.createObjectURL(f) });
                  }}
                />
                <ImageUpload
                  label="الصورة الرئيسية (img)"
                  preview={serviceForm.imgPreview}
                  onChange={e => {
                    const f = e.target.files[0];
                    if (f) setServiceForm({ ...serviceForm, img: f, imgPreview: URL.createObjectURL(f) });
                  }}
                />
              </div>
              <div className="flex gap-3 mt-4">
                <SaveBtn loading={serviceSaving} onClick={saveService} label={serviceForm.editId ? t("common.save") : "إضافة"} />
                {serviceForm.editId && (
                  <button onClick={resetServiceForm} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <X size={14} /> إلغاء
                  </button>
                )}
              </div>
            </Card>

            {/* List */}
            <Card>
              {servicesLoading ? <LoadingBox /> : services.length === 0 ? <EmptyBox /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map(s => (
                    <div key={s.id} className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden hover:shadow-sm transition">
                      {s.img && <img src={s.img} alt="" className="w-full h-32 object-cover" />}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2">
                          {s.icon && <img src={s.icon} alt="" className="w-7 h-7 object-contain" />}
                          <p className="text-sm font-bold text-slate-800 dark:text-white">{language === "ar" ? s.titleAr : s.titleEn}</p>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{language === "ar" ? s.descAr : s.descEn}</p>
                        <div className="flex gap-2 pt-1">
                          <button onClick={() => startEditService(s)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                            <PencilLine size={12} /> تعديل
                          </button>
                          <button onClick={() => promptDelete("service", s.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold">
                            <Trash2 size={12} /> حذف
                          </button>
                        </div>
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

export default Home;
