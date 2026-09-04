import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import {
  Globe,
  Edit,
  Search,
  Loader,
  FolderOpen,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Save,
  Image as ImageIcon,
  Upload
} from "lucide-react";

const Seo = () => {
  const { t, language } = useApp();
  const { toast } = useNotification();

  const [activeTab, setActiveTab] = useState("pages"); // 'pages', 'blogs', 'legal', 'consulting', 'consultingCategories', 'offers'
  const [showGlobalOnly, setShowGlobalOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    pages: [],
    blogs: [],
    legalServices: [],
    consultingServices: [],
    consultingCategories: [],
    offers: []
  });

  // Search & Pagination states
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Edit Modal State
  const [editModal, setEditModal] = useState({
    open: false,
    type: "", // 'page', 'blog', 'legal', 'consulting', 'consultingCategories', 'offer'
    item: null
  });

  // Form State
  const [form, setForm] = useState({
    titleAr: "",
    titleEn: "",
    descriptionAr: "",
    descriptionEn: "",
    keywordsAr: "",
    keywordsEn: "",
    focusKeywordAr: "",
    focusKeywordEn: "",
    canonicalUrl: "",
    ogImage: "",
    schemaMarkup: "",
    headCode: "",
    bodyCode: "",
    indexable: true
  });

  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // OG Image upload
  const [ogImageFile, setOgImageFile] = useState(null);
  const [ogImagePreview, setOgImagePreview] = useState("");
  const ogImageInputRef = useRef(null);

  const fetchSeoData = async () => {
    setLoading(true);
    try {
      const response = await api.get("/seo/admin/all");
      if (response.data?.success) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load SEO data:", err);
      console.log("Failed to load SEO data:", err.response);
      toast.error(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeoData();
  }, []);

  // Reset page when tab or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  // Open Edit Modal & Prefill Form
  const handleEditClick = (type, item) => {
    const seo = item.seo || {};
    setForm({
      titleAr: seo.titleAr || "",
      titleEn: seo.titleEn || "",
      descriptionAr: seo.descriptionAr || "",
      descriptionEn: seo.descriptionEn || "",
      keywordsAr: seo.keywordsAr || "",
      keywordsEn: seo.keywordsEn || "",
      focusKeywordAr: seo.focusKeywordAr || "",
      focusKeywordEn: seo.focusKeywordEn || "",
      canonicalUrl: seo.canonicalUrl || "",
      ogImage: seo.ogImage || "",
      schemaMarkup: seo.schemaMarkup || "",
      headCode: seo.headCode || "",
      bodyCode: seo.bodyCode || "",
      indexable: seo.indexable !== undefined ? seo.indexable : true
    });
    // Reset image upload state and show existing image as preview
    setOgImageFile(null);
    setOgImagePreview(seo.ogImage || "");
    setEditModal({ open: true, type, item });
  };

  // Generate SEO Automatically
  const handleAutoGenerate = async () => {
    setGenerating(true);
    try {
      const payload = {};
      if (editModal.type === "page") {
        payload.pageName = editModal.item.pageName;
      } else {
        payload.type = editModal.type === "consultingCategories"
          ? "consultingCategory"
          : editModal.type;
        payload.id = editModal.item.id;
      }

      const response = await api.post("/seo/admin/generate-default", payload);
      if (response.data?.success) {
        const generated = response.data.data;
        setForm(prev => ({
          ...prev,
          titleAr: generated.titleAr || "",
          titleEn: generated.titleEn || "",
          descriptionAr: generated.descriptionAr || "",
          descriptionEn: generated.descriptionEn || "",
          keywordsAr: generated.keywordsAr || "",
          keywordsEn: generated.keywordsEn || "",
          focusKeywordAr: generated.focusKeywordAr || "",
          focusKeywordEn: generated.focusKeywordEn || "",
          canonicalUrl: generated.canonicalUrl || "",
          ogImage: generated.ogImage || "",
          indexable: generated.indexable !== undefined ? generated.indexable : true
        }));
        toast.success(t("common.success"));
      }
    } catch (err) {
      console.error(err);
      toast.error(t("common.error"));
    } finally {
      setGenerating(false);
    }
  };

  // Submit SEO save
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Always use FormData so we can attach a file if selected
      const fd = new FormData();

      Object.entries(form).forEach(([key, val]) => {
        if (key !== "ogImage") fd.append(key, val);
      });

      if (ogImageFile) {
        // New file selected — upload it
        fd.append("ogImage", ogImageFile);
      } else {
        // No new file — keep the existing URL
        fd.append("ogImage", form.ogImage || "");
      }

      if (editModal.type === "page") {
        fd.append("pageName", editModal.item.pageName);
      } else if (editModal.type === "blog") {
        fd.append("blogId", editModal.item.id);
      } else if (editModal.type === "legal") {
        fd.append("legalServiceId", editModal.item.id);
      } else if (editModal.type === "consulting") {
        fd.append("consultingServiceId", editModal.item.id);
      } else if (editModal.type === "consultingCategories") {
        fd.append("consultingCategoryId", editModal.item.id);
      } else if (editModal.type === "offer") {
        fd.append("offerId", editModal.item.id);
      }

      const response = await api.post("/seo/admin/save", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      if (response.data?.success) {
        toast.success(t("common.savedSuccess"));
        setEditModal({ open: false, type: "", item: null });
        fetchSeoData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  // Get active list based on selected tab and search query
  const getActiveList = () => {
    if (activeTab === "pages") {
      const pages = showGlobalOnly
        ? data.pages.filter(page => page.pageName === "global")
        : data.pages.filter(page => page.pageName !== "global");

      return pages.filter(page => {
        const name = (language === "ar" ? page.displayNameAr : page.displayNameEn).toLowerCase();
        return name.includes(searchQuery.toLowerCase()) || page.pageName.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    let rawList = [];
    if (activeTab === "blogs") rawList = data.blogs;
    else if (activeTab === "legal") rawList = data.legalServices;
    else if (activeTab === "consulting") rawList = data.consultingServices;
    else if (activeTab === "consultingCategories") rawList = data.consultingCategories;
    else if (activeTab === "offers") rawList = data.offers;

    return rawList.filter(item => {
      const title = (language === "ar" ? item.titleAr : item.titleEn || "").toLowerCase();
      const slug = (item.slug || "").toLowerCase();
      return title.includes(searchQuery.toLowerCase()) || slug.includes(searchQuery.toLowerCase());
    });
  };

  const filteredList = getActiveList();
  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const paginatedList = filteredList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getItemPath = (item) => {
    if (activeTab === "blogs") return `/blog/${item.slug}`;
    if (activeTab === "legal") return `/legal-services/${item.slug}`;
    if (activeTab === "consulting") return `/consulting-services/${item.slug}`;
    if (activeTab === "consultingCategories") return `/consulting-services/categories/${item.slug}`;
    if (activeTab === "offers") return `/offers/${item.slug}`;
    return "";
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {t("seo.title")}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t("seo.subtitle")}
          </p>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex overflow-x-auto bg-slate-200/60 dark:bg-slate-950 p-1 rounded-xl gap-1 shrink-0">
          <button
            onClick={() => {
              setActiveTab("pages");
              setShowGlobalOnly(true);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "pages" && showGlobalOnly
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.globalSettings")}
          </button>
          <button
            onClick={() => {
              setActiveTab("pages");
              setShowGlobalOnly(false);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "pages" && !showGlobalOnly
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            <Globe size={14} className="inline-block mr-1 ml-1" />
            {t("seo.tabs.pages")}
          </button>
          <button
            onClick={() => setActiveTab("blogs")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "blogs"
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.blogs")}
          </button>
          <button
            onClick={() => setActiveTab("legal")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "legal"
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.legal")}
          </button>
          <button
            onClick={() => setActiveTab("consulting")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "consulting"
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.consulting")}
          </button>
          <button
            onClick={() => setActiveTab("consultingCategories")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "consultingCategories"
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.consultingCategories")}
          </button>
          <button
            onClick={() => setActiveTab("offers")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shrink-0 ${
              activeTab === "offers"
                ? "bg-[#063B26] text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {t("seo.tabs.offers")}
          </button>
        </div>

        {/* Search Box */}
        <div className="relative flex-1 max-w-sm">
          <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder={t("common.search")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-white focus:border-[#063B26] transition-all"
          />
        </div>
      </div>

      {/* Main Table */}
      {showGlobalOnly ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              {t("seo.tabs.globalSettings")}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              أضف الأكواد العامة التي ستُدرج داخل head و body على مستوى الموقع بالكامل.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.headCode")}</label>
              <textarea
                value={form.headCode}
                onChange={(e) => setForm({ ...form, headCode: e.target.value })}
                placeholder={t("seo.form.phHeadCode")}
                rows={8}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-y focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all font-mono"
                dir="ltr"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.bodyCode")}</label>
              <textarea
                value={form.bodyCode}
                onChange={(e) => setForm({ ...form, bodyCode: e.target.value })}
                placeholder={t("seo.form.phBodyCode")}
                rows={8}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-y focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all font-mono"
                dir="ltr"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleFormSubmit}
              disabled={saving}
              className="px-5 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md transition-colors disabled:opacity-60"
            >
              {saving ? <Loader className="animate-spin" size={12} /> : <Save size={12} />}
              {t("common.save")}
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="py-20 flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : filteredList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-600 mb-4">
            <FolderOpen size={44} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right divide-y divide-slate-100 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr className="text-xs font-bold text-slate-400 dark:text-slate-500">
                  <th className="py-3.5 px-6">{t("seo.table.pageName")}</th>
                  <th className="py-3.5 px-6">{t("seo.table.title")}</th>
                  <th className="py-3.5 px-6 text-center">{t("seo.table.indexable")}</th>
                  <th className="py-3.5 px-6 text-center">{t("seo.table.status")}</th>
                  <th className="py-3.5 px-6 text-left">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-sm">
                {paginatedList.map((item, index) => {
                  const name = activeTab === "pages"
                    ? (language === "ar" ? item.displayNameAr : item.displayNameEn)
                    : (language === "ar" ? item.titleAr : item.titleEn || item.slug);

                  const seoTitle = item.seo
                    ? (language === "ar" ? item.seo.titleAr : item.seo.titleEn)
                    : "";

                  const hasCustomSeo = item.seo && (
                    item.seo.titleAr ||
                    item.seo.titleEn ||
                    item.seo.descriptionAr ||
                    item.seo.schemaMarkup ||
                    item.seo.headCode ||
                    item.seo.bodyCode
                  );
                  const isIndexable = item.seo ? item.seo.indexable : true;

                  return (
                    <tr key={item.id || item.pageName} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-800 dark:text-white">
                        <div className="flex flex-col">
                          <span>{name}</span>
                          {activeTab !== "pages" && (
                            <span className="text-[10px] text-slate-400 font-normal">
                              {getItemPath(item)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {seoTitle || <span className="text-slate-300 dark:text-slate-700 italic">{t("seo.table.empty")}</span>}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          isIndexable
                            ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                            : "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300"
                        }`}>
                          {isIndexable ? t("common.yes") : t("common.no")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[10px] font-bold ${
                          hasCustomSeo
                            ? "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                        }`}>
                          {hasCustomSeo ? t("seo.table.configured") : t("seo.table.auto")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-left">
                        <button
                          onClick={() => handleEditClick(
                            activeTab === "pages"
                              ? "page"
                              : activeTab === "offers"
                                ? "offer"
                                : activeTab,
                            item
                          )}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-primary-700 dark:text-emerald-400 rounded-xl inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Edit size={12} />
                          {t("common.edit")}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex justify-between items-center">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* --- Edit SEO Modal --- */}
      {editModal.open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-lg">
                  {t("seo.form.editTitle").replace("{name}", editModal.type === "page"
                    ? (language === "ar" ? editModal.item.displayNameAr : editModal.item.displayNameEn)
                    : (language === "ar" ? editModal.item.titleAr : editModal.item.titleEn || editModal.item.slug)
                  )}
                </h3>
              </div>
              <button
                onClick={() => setEditModal({ open: false, type: "", item: null })}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Quick Action banner */}
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex gap-2.5">
                  <Sparkles className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      {t("seo.form.generateAuto")}
                    </h4>
                    <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                      Reset values using the site's default metadata generator.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAutoGenerate}
                  disabled={generating}
                  className="px-4 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-60 shrink-0"
                >
                  {generating ? <Loader className="animate-spin" size={12} /> : <Sparkles size={12} />}
                  {t("seo.form.generateAuto")}
                </button>
              </div>

              <form onSubmit={handleFormSubmit} id="seoForm" className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Title Ar */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.titleAr")}</label>
                  <input
                    type="text"
                    value={form.titleAr}
                    onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                    placeholder={t("seo.form.phTitleAr")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                  />
                </div>

                {/* Title En */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.titleEn")}</label>
                  <input
                    type="text"
                    value={form.titleEn}
                    onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                    placeholder={t("seo.form.phTitleEn")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                    dir="ltr"
                  />
                </div>

                {/* Description Ar */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.descriptionAr")}</label>
                  <textarea
                    value={form.descriptionAr}
                    onChange={(e) => setForm({ ...form, descriptionAr: e.target.value })}
                    placeholder={t("seo.form.phDescAr")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                  />
                </div>

                {/* Description En */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.descriptionEn")}</label>
                  <textarea
                    value={form.descriptionEn}
                    onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                    placeholder={t("seo.form.phDescEn")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                    dir="ltr"
                  />
                </div>

                {/* Keywords Ar */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.keywordsAr")}</label>
                  <input
                    type="text"
                    value={form.keywordsAr}
                    onChange={(e) => setForm({ ...form, keywordsAr: e.target.value })}
                    placeholder={t("seo.form.phKeywordsAr")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                  />
                </div>

                {/* Keywords En */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.keywordsEn")}</label>
                  <input
                    type="text"
                    value={form.keywordsEn}
                    onChange={(e) => setForm({ ...form, keywordsEn: e.target.value })}
                    placeholder={t("seo.form.phKeywordsEn")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                    dir="ltr"
                  />
                </div>

                {/* Focus Keyword Ar */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.focusKeywordAr")}</label>
                  <input
                    type="text"
                    value={form.focusKeywordAr}
                    onChange={(e) => setForm({ ...form, focusKeywordAr: e.target.value })}
                    placeholder={t("seo.form.phFocusAr")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                  />
                </div>

                {/* Focus Keyword En */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.focusKeywordEn")}</label>
                  <input
                    type="text"
                    value={form.focusKeywordEn}
                    onChange={(e) => setForm({ ...form, focusKeywordEn: e.target.value })}
                    placeholder={t("seo.form.phFocusEn")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                    dir="ltr"
                  />
                </div>

                {/* Canonical URL */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.canonicalUrl")}</label>
                  <input
                    type="url"
                    value={form.canonicalUrl}
                    onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
                    placeholder={t("seo.form.phCanonical")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all"
                    dir="ltr"
                  />
                </div>

                {/* OG Image Upload */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.ogImage")}</label>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                    {/* Preview */}
                    {ogImagePreview ? (
                      <div className="relative shrink-0">
                        <img
                          src={ogImagePreview}
                          alt="OG preview"
                          className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => { setOgImageFile(null); setOgImagePreview(""); setForm({ ...form, ogImage: "" }); }}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-300 dark:text-slate-600 shrink-0">
                        <ImageIcon size={22} />
                      </div>
                    )}
                    {/* Upload Button */}
                    <label className="flex items-center gap-2 cursor-pointer px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors">
                      <Upload size={13} />
                      {ogImagePreview ? t("common.change") || "تغيير" : t("common.upload") || "رفع صورة"}
                      <input
                        ref={ogImageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setOgImageFile(file);
                            setOgImagePreview(URL.createObjectURL(file));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Custom Schema Markup */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.schemaMarkup")}</label>
                  <textarea
                    value={form.schemaMarkup}
                    onChange={(e) => setForm({ ...form, schemaMarkup: e.target.value })}
                    placeholder={t("seo.form.phSchemaMarkup")}
                    rows={6}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-y focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all font-mono"
                    dir="ltr"
                  />
                </div>

                {editModal.item?.pageName === "global" && (
                  <>
                    {/* Custom Head Code */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.headCode")}</label>
                      <textarea
                        value={form.headCode}
                        onChange={(e) => setForm({ ...form, headCode: e.target.value })}
                        placeholder={t("seo.form.phHeadCode")}
                        rows={5}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-y focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all font-mono"
                        dir="ltr"
                      />
                    </div>

                    {/* Custom Body Code */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400">{t("seo.form.bodyCode")}</label>
                      <textarea
                        value={form.bodyCode}
                        onChange={(e) => setForm({ ...form, bodyCode: e.target.value })}
                        placeholder={t("seo.form.phBodyCode")}
                        rows={5}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-y focus:bg-white dark:focus:bg-slate-900 outline-none focus:border-[#063B26] transition-all font-mono"
                        dir="ltr"
                      />
                    </div>
                  </>
                )}

                {/* Indexable Toggle */}
                <div className="md:col-span-2 flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-2xl mt-2">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t("seo.table.indexable")}
                    </span>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {t("seo.form.indexable")}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.indexable}
                      onChange={(e) => setForm({ ...form, indexable: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-350 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditModal({ open: false, type: "", item: null })}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                form="seoForm"
                disabled={saving}
                className="px-5 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md transition-colors disabled:opacity-60"
              >
                {saving ? <Loader className="animate-spin" size={12} /> : <Save size={12} />}
                {t("common.save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Seo;
