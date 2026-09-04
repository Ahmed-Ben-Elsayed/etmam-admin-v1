import React, { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  Plus,
  Edit,
  Trash,
  X,
  PlusCircle,
  HelpCircle,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Image,
  Loader,
  FolderOpen,
  Heading,
  Layers,
} from "lucide-react";

const Services = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();

  const [activeType, setActiveType] = useState("legal");
  const [activeSubTab, setActiveSubTab] = useState("services");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  const [headers, setHeaders] = useState({
    legal: { titleAr: "", titleEn: "", descAr: "", descEn: "" },
    consulting: { titleAr: "", titleEn: "", descAr: "", descEn: "" },
  });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  const [expandedId, setExpandedId] = useState(null);
  const [expandedCategoryId, setExpandedCategoryId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [serviceModal, setServiceModal] = useState({
    open: false,
    mode: "create",
    id: null,
  });
  const [categoryModal, setCategoryModal] = useState({
    open: false,
    mode: "create",
    id: null,
  });
  const [featureModal, setFeatureModal] = useState({
    open: false,
    mode: "create",
    id: null,
    serviceId: null,
  });
  const [conditionModal, setConditionModal] = useState({
    open: false,
    mode: "create",
    id: null,
    serviceId: null,
  });
  const [faqModal, setFaqModal] = useState({
    open: false,
    mode: "create",
    id: null,
    serviceId: null,
  });

  const [serviceForm, setServiceForm] = useState({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    price: "",
    time: "",
    consultingServicesCategoryId: "",
    isPublished: true,
    icon: null,
    img: null,
    previewIcon: "",
    previewImg: "",
  });
  const [categoryForm, setCategoryForm] = useState({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    isPublished: true,
    icon: null,
    previewIcon: "",
  });
  const [featureForm, setFeatureForm] = useState({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    img: null,
    previewImg: "",
  });
  const [conditionForm, setConditionForm] = useState({ lineAr: "", lineEn: "" });
  const [faqForm, setFaqForm] = useState({
    QuestionAr: "",
    QuestionEn: "",
    answerAr: "",
    answerEn: "",
    sortOrder: 0,
  });

  const isConsulting = activeType === "consulting";
  const header = headers[activeType];
  const categoryOptions = isConsulting ? services : [];

  const text = (key, arFallback, enFallback = arFallback) => {
    const translated = t(key);
    if (translated === key) {
      return language === "ar" ? arFallback : enFallback;
    }
    return translated;
  };

  const localizedTitle = (item) =>
    language === "ar" ? item?.titleAr || "" : item?.titleEn || "";

  const localizedDesc = (item) =>
    language === "ar" ? item?.descAr || "" : item?.descEn || "";

  const emptyServiceForm = (categoryId = "") => ({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    price: "",
    time: "",
    consultingServicesCategoryId: categoryId ? String(categoryId) : "",
    isPublished: true,
    icon: null,
    img: null,
    previewIcon: "",
    previewImg: "",
  });

  const emptyCategoryForm = () => ({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
    isPublished: true,
    icon: null,
    previewIcon: "",
  });

  const setHeader = (data) =>
    setHeaders((prev) => ({ ...prev, [activeType]: data }));

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/services/${activeType}`);
      const data = response.data.data || [];
      if (activeType === "consulting") {
        setServices(
          data.map((category) => ({
            ...category,
            services: (category.services || []).map((service) => ({
              ...service,
              consultingServicesCategoryId:
                service.consultingServicesCategoryId || category.id,
            })),
          })),
        );
      } else {
        setServices(data);
      }
    } catch (err) {
      console.error("Failed to load services:", err);
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get(`/services/${activeType}/header`);
      const d = res.data.data;
      setHeaders((prev) => ({
        ...prev,
        [activeType]: d
          ? {
              titleAr: d.titleAr || "",
              titleEn: d.titleEn || "",
              descAr: d.descAr || "",
              descEn: d.descEn || "",
            }
          : { titleAr: "", titleEn: "", descAr: "", descEn: "" },
      }));
    } catch (e) {
      console.error("Failed to fetch header:", e);
      setHeaders((prev) => ({
        ...prev,
        [activeType]: { titleAr: "", titleEn: "", descAr: "", descEn: "" },
      }));
    } finally {
      setHeaderLoading(false);
    }
  };

  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      const currentHeader = headers[activeType];
      await api.post(`/services/${activeType}/header`, currentHeader);
      toast.success(t("common.savedSuccess"));
    } catch (e) {
      toast.error(e.response?.data?.message || t("common.error"));
    } finally {
      setHeaderSaving(false);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchHeader();
    setExpandedId(null);
    setExpandedCategoryId(null);
  }, [activeType]);

  const openCreateServiceModal = (categoryId = "") => {
    const selectedCategoryId = isConsulting
      ? String(categoryId || categoryOptions[0]?.id || "")
      : "";

    if (isConsulting && !selectedCategoryId) {
      toast.error(
        text(
          "services.createCategoryFirst",
          "أضف فئة استشارية أولا",
          "Create a consulting category first",
        ),
      );
      return;
    }

    setServiceForm(emptyServiceForm(selectedCategoryId));
    setServiceModal({ open: true, mode: "create", id: null });
  };

  const openEditServiceModal = (service, categoryId = "") => {
    setServiceForm({
      titleAr: service.titleAr || "",
      titleEn: service.titleEn || "",
      descAr: service.descAr || "",
      descEn: service.descEn || "",
      price: service.price || "",
      time: service.time || "",
      consultingServicesCategoryId: String(
        service.consultingServicesCategoryId || categoryId || "",
      ),
      isPublished: service.isPublished,
      icon: null,
      img: null,
      previewIcon: service.icon || "",
      previewImg: service.img || "",
    });
    setServiceModal({ open: true, mode: "edit", id: service.id });
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();

    if (isConsulting && !serviceForm.consultingServicesCategoryId) {
      toast.error(
        text(
          "services.chooseCategory",
          "اختر الفئة التابعة للخدمة",
          "Choose the service category",
        ),
      );
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", serviceForm.titleAr);
      data.append("titleEn", serviceForm.titleEn);
      data.append("descAr", serviceForm.descAr);
      data.append("descEn", serviceForm.descEn);
      data.append("price", serviceForm.price);
      data.append("time", serviceForm.time);
      data.append("isPublished", serviceForm.isPublished);
      if (isConsulting) {
        data.append(
          "consultingServicesCategoryId",
          serviceForm.consultingServicesCategoryId,
        );
      }
      if (serviceForm.icon) data.append("icon", serviceForm.icon);
      if (serviceForm.img) data.append("img", serviceForm.img);

      if (serviceModal.mode === "create") {
        await api.post(`/services/${activeType}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.put(`/services/${activeType}/${serviceModal.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setServiceModal({ open: false, mode: "create", id: null });
      setExpandedCategoryId(
        isConsulting ? Number(serviceForm.consultingServicesCategoryId) : null,
      );
      await fetchServices();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteService = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          setDeletingId(`service-${id}`);
          await api.delete(`/services/${activeType}/${id}`);
          await fetchServices();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        } finally {
          setDeletingId(null);
        }
      },
      null,
      t("common.delete"),
      t("common.cancel"),
    );
  };

  const openCreateCategoryModal = () => {
    setCategoryForm(emptyCategoryForm());
    setCategoryModal({ open: true, mode: "create", id: null });
  };

  const openEditCategoryModal = (category) => {
    setCategoryForm({
      titleAr: category.titleAr || "",
      titleEn: category.titleEn || "",
      descAr: category.descAr || "",
      descEn: category.descEn || "",
      isPublished: category.isPublished,
      icon: null,
      previewIcon: category.icon || "",
    });
    setCategoryModal({ open: true, mode: "edit", id: category.id });
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", categoryForm.titleAr);
      data.append("titleEn", categoryForm.titleEn);
      data.append("descAr", categoryForm.descAr);
      data.append("descEn", categoryForm.descEn);
      data.append("isPublished", categoryForm.isPublished);
      if (categoryForm.icon) data.append("icon", categoryForm.icon);

      if (categoryModal.mode === "create") {
        await api.post("/services/consulting-categories", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.put(`/services/consulting-categories/${categoryModal.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setCategoryModal({ open: false, mode: "create", id: null });
      await fetchServices();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      text(
        "services.confirmDeleteCategory",
        "هل أنت متأكد من حذف هذه الفئة؟ يجب حذف أو نقل الخدمات التابعة لها أولا.",
        "Are you sure you want to delete this category? Move or delete its services first.",
      ),
      async () => {
        try {
          setDeletingId(`category-${id}`);
          await api.delete(`/services/consulting-categories/${id}`);
          await fetchServices();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        } finally {
          setDeletingId(null);
        }
      },
      null,
      t("common.delete"),
      t("common.cancel"),
    );
  };

  const handleFeatureSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", featureForm.titleAr);
      data.append("titleEn", featureForm.titleEn);
      data.append("descAr", featureForm.descAr);
      data.append("descEn", featureForm.descEn);
      data.append(`${activeType}ServicesId`, featureModal.serviceId);
      if (featureForm.img) data.append("img", featureForm.img);

      if (featureModal.mode === "create") {
        await api.post(`/services/${activeType}/features`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.put(`/services/${activeType}/features/${featureModal.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setFeatureModal({ open: false, mode: "create", id: null, serviceId: null });
      await fetchServices();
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
          setDeletingId(`feature-${id}`);
          await api.delete(`/services/${activeType}/features/${id}`);
          await fetchServices();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        } finally {
          setDeletingId(null);
        }
      },
      null,
      t("common.delete"),
      t("common.cancel"),
    );
  };

  const handleConditionSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        lineAr: conditionForm.lineAr,
        lineEn: conditionForm.lineEn,
        [`${activeType}ServicesId`]: conditionModal.serviceId,
      };

      if (conditionModal.mode === "create") {
        await api.post(`/services/${activeType}/conditions`, payload);
      } else {
        await api.put(`/services/${activeType}/conditions/${conditionModal.id}`, payload);
      }

      setConditionModal({ open: false, mode: "create", id: null, serviceId: null });
      await fetchServices();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteCondition = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          setDeletingId(`condition-${id}`);
          await api.delete(`/services/${activeType}/conditions/${id}`);
          await fetchServices();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        } finally {
          setDeletingId(null);
        }
      },
      null,
      t("common.delete"),
      t("common.cancel"),
    );
  };

  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        QuestionAr: faqForm.QuestionAr,
        QuestionEn: faqForm.QuestionEn,
        answerAr: faqForm.answerAr,
        answerEn: faqForm.answerEn,
        sortOrder: Number(faqForm.sortOrder),
        [`${activeType}ServicesId`]: faqModal.serviceId,
      };

      if (faqModal.mode === "create") {
        await api.post(`/services/${activeType}/questions`, payload);
      } else {
        await api.put(`/services/${activeType}/questions/${faqModal.id}`, payload);
      }

      setFaqModal({ open: false, mode: "create", id: null, serviceId: null });
      await fetchServices();
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteFaq = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDelete"),
      async () => {
        try {
          setDeletingId(`faq-${id}`);
          await api.delete(`/services/${activeType}/questions/${id}`);
          await fetchServices();
          toast.success(t("common.deletedSuccess"));
        } catch (err) {
          toast.error(err.response?.data?.message || t("common.error"));
        } finally {
          setDeletingId(null);
        }
      },
      null,
      t("common.delete"),
      t("common.cancel"),
    );
  };

  const renderStatusBadge = (isPublished) => (
    <span
      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
        isPublished
          ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
          : "bg-slate-100 dark:bg-slate-800 text-slate-500"
      }`}
    >
      {isPublished
        ? text("services.active", "ظاهر", "Active")
        : text("services.hidden", "مخفي", "Hidden")}
    </span>
  );

  const renderServiceCard = (service, category = null) => {
    const isExpanded = expandedId === service.id;
    return (
      <div
        key={service.id}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-colors"
      >
        <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={service.icon}
              alt={localizedTitle(service)}
              className="w-12 h-12 object-cover rounded-xl bg-slate-50 dark:bg-slate-950 p-1 border border-slate-100 dark:border-slate-800"
            />
            <div className="min-w-0">
              <h3 className="font-bold text-slate-800 dark:text-white text-base truncate">
                {localizedTitle(service)}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                <span>{service.price}</span>
                <span className="h-1 w-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
                <span>{service.time}</span>
                {category && (
                  <>
                    <span className="h-1 w-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
                    <span>{localizedTitle(category)}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            {renderStatusBadge(service.isPublished)}
            <button
              onClick={() => setExpandedId(isExpanded ? null : service.id)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              title={text(
                "services.manageDetails",
                "إدارة التفاصيل",
                "Manage details",
              )}
            >
              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            <button
              onClick={() => openEditServiceModal(service, category?.id)}
              className="p-2 text-blue-500 hover:text-blue-700 dark:hover:text-blue-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30"
              title={t("common.edit")}
            >
              <Edit size={18} />
            </button>
            <button
              onClick={() => deleteService(service.id)}
              disabled={deletingId === `service-${service.id}` || loading}
              className="p-2 text-red-500 hover:text-red-700 dark:hover:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
              title={t("common.delete")}
            >
              {deletingId === `service-${service.id}` ? (
                <Loader size={18} className="animate-spin" />
              ) : (
                <Trash size={18} />
              )}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-6 space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center gap-3">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-500" />
                  {t("services.features")}
                </h4>
                <button
                  onClick={() => {
                    setFeatureForm({
                      titleAr: "",
                      titleEn: "",
                      descAr: "",
                      descEn: "",
                      img: null,
                      previewImg: "",
                    });
                    setFeatureModal({
                      open: true,
                      mode: "create",
                      id: null,
                      serviceId: service.id,
                    });
                  }}
                  className="text-xs text-primary-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <PlusCircle size={14} />
                  {t("services.addFeature")}
                </button>
              </div>

              {(service.features || []).length === 0 ? (
                <p className="text-xs text-slate-400">{t("common.noData")}</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(service.features || []).map((feature) => (
                    <div
                      key={feature.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex gap-4 items-start relative group"
                    >
                      <img
                        src={feature.icon}
                        className="w-10 h-10 object-cover rounded-lg bg-slate-50 dark:bg-slate-950 p-1"
                        alt=""
                      />
                      <div className="flex-1 min-w-0 pr-6 pl-6">
                        <h5 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                          {localizedTitle(feature)}
                        </h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {localizedDesc(feature)}
                        </p>
                      </div>
                      <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setFeatureForm({
                              titleAr: feature.titleAr,
                              titleEn: feature.titleEn,
                              descAr: feature.descAr,
                              descEn: feature.descEn,
                              img: null,
                              previewImg: feature.icon,
                            });
                            setFeatureModal({
                              open: true,
                              mode: "edit",
                              id: feature.id,
                              serviceId: service.id,
                            });
                          }}
                          className="p-1 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => deleteFeature(feature.id)}
                          disabled={deletingId === `feature-${feature.id}` || loading}
                          className="p-1 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingId === `feature-${feature.id}` ? (
                            <Loader size={12} className="animate-spin" />
                          ) : (
                            <Trash size={12} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center gap-3">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" />
                  {t("services.conditions")}
                </h4>
                <button
                  onClick={() => {
                    setConditionForm({ lineAr: "", lineEn: "" });
                    setConditionModal({
                      open: true,
                      mode: "create",
                      id: null,
                      serviceId: service.id,
                    });
                  }}
                  className="text-xs text-primary-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <PlusCircle size={14} />
                  {t("services.addCondition")}
                </button>
              </div>

              {(service.conditions || []).length === 0 ? (
                <p className="text-xs text-slate-400">{t("common.noData")}</p>
              ) : (
                <div className="space-y-2">
                  {(service.conditions || []).map((cond) => (
                    <div
                      key={cond.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex justify-between items-center relative group"
                    >
                      <span className="text-xs text-slate-700 dark:text-slate-300 pr-10 pl-10">
                        {language === "ar" ? cond.lineAr : cond.lineEn}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setConditionForm({
                              lineAr: cond.lineAr,
                              lineEn: cond.lineEn,
                            });
                            setConditionModal({
                              open: true,
                              mode: "edit",
                              id: cond.id,
                              serviceId: service.id,
                            });
                          }}
                          className="p-1.5 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => deleteCondition(cond.id)}
                          disabled={deletingId === `condition-${cond.id}` || loading}
                          className="p-1.5 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingId === `condition-${cond.id}` ? (
                            <Loader size={12} className="animate-spin" />
                          ) : (
                            <Trash size={12} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center gap-3">
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <HelpCircle size={16} className="text-purple-500" />
                  {t("services.questions")}
                </h4>
                <button
                  onClick={() => {
                    setFaqForm({
                      QuestionAr: "",
                      QuestionEn: "",
                      answerAr: "",
                      answerEn: "",
                      sortOrder: 0,
                    });
                    setFaqModal({
                      open: true,
                      mode: "create",
                      id: null,
                      serviceId: service.id,
                    });
                  }}
                  className="text-xs text-primary-700 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <PlusCircle size={14} />
                  {t("services.addQuestion")}
                </button>
              </div>

              {(service.Questions || []).length === 0 ? (
                <p className="text-xs text-slate-400">{t("common.noData")}</p>
              ) : (
                <div className="space-y-3">
                  {(service.Questions || []).map((faq) => (
                    <div
                      key={faq.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 relative group"
                    >
                      <div className="pr-16 pl-16">
                        <span className="text-xs font-bold text-slate-800 dark:text-white block">
                          Q: {language === "ar" ? faq.QuestionAr : faq.QuestionEn}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                          A: {language === "ar" ? faq.answerAr : faq.answerEn}
                        </span>
                      </div>
                      <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setFaqForm({
                              QuestionAr: faq.QuestionAr,
                              QuestionEn: faq.QuestionEn,
                              answerAr: faq.answerAr,
                              answerEn: faq.answerEn,
                              sortOrder: faq.sortOrder,
                            });
                            setFaqModal({
                              open: true,
                              mode: "edit",
                              id: faq.id,
                              serviceId: service.id,
                            });
                          }}
                          className="p-1 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => deleteFaq(faq.id)}
                          disabled={deletingId === `faq-${faq.id}` || loading}
                          className="p-1 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingId === `faq-${faq.id}` ? (
                            <Loader size={12} className="animate-spin" />
                          ) : (
                            <Trash size={12} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderConsultingCategories = () => (
    <div className="space-y-4 relative">
      {services.map((category) => {
        const isExpanded = expandedCategoryId === category.id;
        const categoryServices = category.services || [];

        return (
          <div
            key={category.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-colors"
          >
            <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={category.icon}
                  alt={localizedTitle(category)}
                  className="w-12 h-12 object-cover rounded-xl bg-slate-50 dark:bg-slate-950 p-1 border border-slate-100 dark:border-slate-800"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-800 dark:text-white text-base">
                      {localizedTitle(category)}
                    </h3>
                    {renderStatusBadge(category.isPublished)}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-3xl">
                    {localizedDesc(category)}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                    {categoryServices.length}{" "}
                    {text("services.servicesCount", "خدمات", "services")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => openCreateServiceModal(category.id)}
                  className="p-2 text-primary-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg"
                  title={t("services.addService")}
                >
                  <Plus size={18} />
                </button>
                <button
                  onClick={() =>
                    setExpandedCategoryId(isExpanded ? null : category.id)
                  }
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                  title={text(
                    "services.showCategoryServices",
                    "عرض خدمات الفئة",
                    "Show category services",
                  )}
                >
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                <button
                  onClick={() => openEditCategoryModal(category)}
                  className="p-2 text-blue-500 hover:text-blue-700 dark:hover:text-blue-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  title={t("common.edit")}
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => deleteCategory(category.id)}
                  disabled={deletingId === `category-${category.id}` || loading}
                  className="p-2 text-red-500 hover:text-red-700 dark:hover:text-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={t("common.delete")}
                >
                  {deletingId === `category-${category.id}` ? (
                    <Loader size={18} className="animate-spin" />
                  ) : (
                    <Trash size={18} />
                  )}
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-5 space-y-4">
                {categoryServices.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-400">
                    {t("common.noData")}
                  </div>
                ) : (
                  categoryServices.map((service) =>
                    renderServiceCard(service, category),
                  )
                )}
              </div>
            )}
          </div>
        );
      })}

      {loading && (
        <div className="absolute inset-0 bg-black/5 rounded-2xl flex items-center justify-center z-40">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-8 flex flex-col items-center gap-3 shadow-lg">
            <Loader
              className="animate-spin text-[#063B26] dark:text-emerald-400"
              size={40}
            />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t("common.loading")}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderLegalServices = () => (
    <div className="space-y-4 relative">
      {services.map((service) => renderServiceCard(service))}
      {loading && (
        <div className="absolute inset-0 bg-black/5 rounded-2xl flex items-center justify-center z-40">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-8 flex flex-col items-center gap-3 shadow-lg">
            <Loader
              className="animate-spin text-[#063B26] dark:text-emerald-400"
              size={40}
            />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t("common.loading")}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-500 mb-4">
        <FolderOpen size={40} />
      </div>
      <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
        {t("common.noData")}
      </h3>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {isConsulting ? t("services.consultingTitle") : t("services.legalTitle")}
          </h2>
        </div>

        {activeSubTab === "services" && (
          <div className="flex flex-wrap items-center gap-2">
            {isConsulting && (
              <button
                onClick={openCreateCategoryModal}
                className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 flex items-center gap-2"
              >
                <Layers size={18} />
                {text("services.addCategory", "إضافة فئة", "Add Category")}
              </button>
            )}
            <button
              onClick={() => openCreateServiceModal()}
              disabled={isConsulting && categoryOptions.length === 0}
              className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={18} />
              {t("services.addService")}
            </button>
          </div>
        )}
      </div>

      <div className="flex bg-slate-200/60 dark:bg-slate-900 p-1 rounded-xl w-fit gap-1">
        <button
          onClick={() => setActiveType("legal")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeType === "legal"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          {t("services.legalTitle")}
        </button>
        <button
          onClick={() => setActiveType("consulting")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeType === "consulting"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          {t("services.consultingTitle")}
        </button>
      </div>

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
          {t("headers.title")}
        </button>
        <button
          onClick={() => setActiveSubTab("services")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "services"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <FileText size={14} className="inline-block mr-1 ml-1" />
          {isConsulting
            ? text(
                "services.categoriesAndServices",
                "الفئات والخدمات",
                "Categories & Services",
              )
            : t("services.legalTitle")}
        </button>
      </div>

      {activeSubTab === "header" ? (
        headerLoading ? (
          <div className="py-20 flex items-center justify-center">
            <Loader
              className="animate-spin text-primary-700 dark:text-emerald-400"
              size={32}
            />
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
      ) : loading && services.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader
            className="animate-spin text-primary-700 dark:text-emerald-400"
            size={32}
          />
        </div>
      ) : services.length === 0 ? (
        renderEmptyState()
      ) : isConsulting ? (
        renderConsultingCategories()
      ) : (
        renderLegalServices()
      )}

      {categoryModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4 border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {categoryModal.mode === "create"
                  ? text("services.addCategory", "إضافة فئة", "Add Category")
                  : text("services.editCategory", "تعديل الفئة", "Edit Category")}
              </h3>
              <button
                onClick={() => setCategoryModal({ open: false, mode: "create", id: null })}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {text(
                      "services.categoryTitleAr",
                      "اسم الفئة (عربي)",
                      "Category Title (Arabic)",
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryForm.titleAr}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, titleAr: e.target.value })
                    }
                    placeholder={t("common.placeholderAr")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {text(
                      "services.categoryTitleEn",
                      "اسم الفئة (إنجليزي)",
                      "Category Title (English)",
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryForm.titleEn}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, titleEn: e.target.value })
                    }
                    placeholder={t("common.placeholderEn")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">
                    {text(
                      "services.categoryDescAr",
                      "وصف الفئة (عربي)",
                      "Category Description (Arabic)",
                    )}
                  </label>
                  <textarea
                    required
                    value={categoryForm.descAr}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, descAr: e.target.value })
                    }
                    placeholder={t("common.placeholderAr")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">
                    {text(
                      "services.categoryDescEn",
                      "وصف الفئة (إنجليزي)",
                      "Category Description (English)",
                    )}
                  </label>
                  <textarea
                    required
                    value={categoryForm.descEn}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, descEn: e.target.value })
                    }
                    placeholder={t("common.placeholderEn")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none"
                    dir="ltr"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    id="categoryPublished"
                    checked={categoryForm.isPublished}
                    onChange={(e) =>
                      setCategoryForm({
                        ...categoryForm,
                        isPublished: e.target.checked,
                      })
                    }
                    className="h-4 w-4 text-primary-700 border-slate-300 rounded focus:ring-primary-500"
                  />
                  <label
                    htmlFor="categoryPublished"
                    className="text-sm text-slate-700 dark:text-slate-300"
                  >
                    {t("services.published")}
                  </label>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">
                    {text("services.categoryIcon", "أيقونة الفئة", "Category Icon")}
                  </label>
                  <div className="flex gap-4 items-center">
                    {categoryForm.previewIcon && (
                      <img
                        src={categoryForm.previewIcon}
                        className="w-10 h-10 object-cover rounded-lg border"
                        alt=""
                      />
                    )}
                    <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                      <Image size={14} className="text-slate-400" />
                      <span>{t("common.chooseImage")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        required={categoryModal.mode === "create"}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setCategoryForm({
                              ...categoryForm,
                              icon: file,
                              previewIcon: URL.createObjectURL(file),
                            });
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4 border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCategoryModal({ open: false, mode: "create", id: null })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg shadow-md flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {serviceModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4 border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {serviceModal.mode === "create"
                  ? t("services.addService")
                  : t("services.editService")}
              </h3>
              <button
                onClick={() => setServiceModal({ open: false, mode: "create", id: null })}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleServiceSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isConsulting && (
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-500">
                      {text("services.category", "الفئة", "Category")}
                    </label>
                    <select
                      required
                      value={serviceForm.consultingServicesCategoryId}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          consultingServicesCategoryId: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    >
                      <option value="">
                        {text(
                          "services.chooseCategory",
                          "اختر الفئة",
                          "Choose category",
                        )}
                      </option>
                      {categoryOptions.map((category) => (
                        <option key={category.id} value={category.id}>
                          {localizedTitle(category)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.titleAr")}
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.titleAr}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, titleAr: e.target.value })
                    }
                    placeholder={t("common.placeholderAr")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.titleEn")}
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.titleEn}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, titleEn: e.target.value })
                    }
                    placeholder={t("common.placeholderEn")}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.descAr")}
                  </label>
                  <textarea
                    required
                    value={serviceForm.descAr}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, descAr: e.target.value })
                    }
                    placeholder={t("common.placeholderAr")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.descEn")}
                  </label>
                  <textarea
                    required
                    value={serviceForm.descEn}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, descEn: e.target.value })
                    }
                    placeholder={t("common.placeholderEn")}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.price")}
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.price}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, price: e.target.value })
                    }
                    placeholder="e.g. 500 SAR"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.time")}
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.time}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, time: e.target.value })
                    }
                    placeholder="e.g. 2 hours"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    id="servicePublished"
                    checked={serviceForm.isPublished}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        isPublished: e.target.checked,
                      })
                    }
                    className="h-4 w-4 text-primary-700 border-slate-300 rounded focus:ring-primary-500"
                  />
                  <label
                    htmlFor="servicePublished"
                    className="text-sm text-slate-700 dark:text-slate-300"
                  >
                    {t("services.published")}
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.icon")}
                  </label>
                  <div className="flex gap-4 items-center">
                    {serviceForm.previewIcon && (
                      <img
                        src={serviceForm.previewIcon}
                        className="w-10 h-10 object-cover rounded-lg border"
                        alt=""
                      />
                    )}
                    <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                      <Image size={14} className="text-slate-400" />
                      <span>{t("common.chooseImage")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        required={serviceModal.mode === "create"}
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setServiceForm({
                              ...serviceForm,
                              icon: file,
                              previewIcon: URL.createObjectURL(file),
                            });
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    {t("services.image")}
                  </label>
                  <div className="flex gap-4 items-center">
                    {serviceForm.previewImg && (
                      <img
                        src={serviceForm.previewImg}
                        className="w-12 h-10 object-cover rounded-lg border"
                        alt=""
                      />
                    )}
                    <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                      <Image size={14} className="text-slate-400" />
                      <span>{t("common.chooseImage")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setServiceForm({
                              ...serviceForm,
                              img: file,
                              previewImg: URL.createObjectURL(file),
                            });
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t pt-4 border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setServiceModal({ open: false, mode: "create", id: null })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg shadow-md flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading && <Loader className="animate-spin" size={12} />}
                  {t("common.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {featureModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {t("services.addFeature")}
              </h3>
              <button
                onClick={() => setFeatureModal({ open: false })}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleFeatureSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.featureTitleAr")}
                </label>
                <input
                  type="text"
                  required
                  value={featureForm.titleAr}
                  onChange={(e) =>
                    setFeatureForm({ ...featureForm, titleAr: e.target.value })
                  }
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.featureTitleEn")}
                </label>
                <input
                  type="text"
                  required
                  value={featureForm.titleEn}
                  onChange={(e) =>
                    setFeatureForm({ ...featureForm, titleEn: e.target.value })
                  }
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.featureDescAr")}
                </label>
                <textarea
                  required
                  value={featureForm.descAr}
                  onChange={(e) =>
                    setFeatureForm({ ...featureForm, descAr: e.target.value })
                  }
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none"
                  rows={2}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.featureDescEn")}
                </label>
                <textarea
                  required
                  value={featureForm.descEn}
                  onChange={(e) =>
                    setFeatureForm({ ...featureForm, descEn: e.target.value })
                  }
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none"
                  rows={2}
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.featureIcon")}
                </label>
                <div className="flex gap-4 items-center">
                  {featureForm.previewImg && (
                    <img
                      src={featureForm.previewImg}
                      className="w-10 h-10 object-cover rounded-lg"
                      alt=""
                    />
                  )}
                  <label className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer transition-colors w-fit">
                    <Image size={14} className="text-slate-400" />
                    <span>{t("common.chooseImage")}</span>
                    <input
                      type="file"
                      accept="image/*"
                      required={featureModal.mode === "create"}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setFeatureForm({
                            ...featureForm,
                            img: file,
                            previewImg: URL.createObjectURL(file),
                          });
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setFeatureModal({ open: false })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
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

      {conditionModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {t("services.addCondition")}
              </h3>
              <button
                onClick={() => setConditionModal({ open: false })}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleConditionSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.conditionAr")}
                </label>
                <input
                  type="text"
                  required
                  value={conditionForm.lineAr}
                  onChange={(e) =>
                    setConditionForm({ ...conditionForm, lineAr: e.target.value })
                  }
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.conditionEn")}
                </label>
                <input
                  type="text"
                  required
                  value={conditionForm.lineEn}
                  onChange={(e) =>
                    setConditionForm({ ...conditionForm, lineEn: e.target.value })
                  }
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setConditionModal({ open: false })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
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

      {faqModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {t("services.addQuestion")}
              </h3>
              <button
                onClick={() => setFaqModal({ open: false })}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleFaqSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.questionAr")}
                </label>
                <input
                  type="text"
                  required
                  value={faqForm.QuestionAr}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, QuestionAr: e.target.value })
                  }
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.questionEn")}
                </label>
                <input
                  type="text"
                  required
                  value={faqForm.QuestionEn}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, QuestionEn: e.target.value })
                  }
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.answerAr")}
                </label>
                <textarea
                  required
                  value={faqForm.answerAr}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, answerAr: e.target.value })
                  }
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none"
                  rows={2}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("services.answerEn")}
                </label>
                <textarea
                  required
                  value={faqForm.answerEn}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, answerEn: e.target.value })
                  }
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm resize-none"
                  rows={2}
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {t("common.order")}
                </label>
                <input
                  type="number"
                  required
                  value={faqForm.sortOrder}
                  onChange={(e) =>
                    setFaqForm({ ...faqForm, sortOrder: e.target.value })
                  }
                  placeholder={t("common.order")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setFaqModal({ open: false })}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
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

export default Services;
