import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Plus, Edit, Trash, X, Link as LinkIcon, Share2, Save, Image, Loader } from "lucide-react";

const Footer = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [footer, setFooter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState("base"); // 'base', 'links', 'socials'

  // Modals States
  const [linkModal, setLinkModal] = useState({ open: false, mode: "create", id: null });
  const [socialModal, setSocialModal] = useState({ open: false, mode: "create", id: null });

  // Forms States
  const [baseForm, setBaseForm] = useState({ titleAr: "", titleEn: "", logo: null, previewLogo: "" });
  const [linkForm, setLinkForm] = useState({ titleAr: "", titleEn: "", url: "" });
  const [socialForm, setSocialForm] = useState({ url: "", icon: null, previewIcon: "" });

  const fetchFooter = async () => {
    setLoading(true);
    try {
      const response = await api.get("/footer");
      const data = response.data.data || null;
      setFooter(data);
      if (data) {
        setBaseForm({
          titleAr: data.titleAr || "",
          titleEn: data.titleEn || "",
          logo: null,
          previewLogo: data.logo || ""
        });
      }
    } catch (err) {
      console.error("Failed to load footer config:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFooter();
  }, []);

  // --- Footer Base Update ---
  const handleBaseSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", baseForm.titleAr);
      data.append("titleEn", baseForm.titleEn);
      if (baseForm.logo) {
        data.append("img", baseForm.logo);
      }

      await api.post("/footer", data, { headers: { "Content-Type": "multipart/form-data" } });
      fetchFooter();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  // --- Fast Links CRUD ---
  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    if (!footer) {
      toast.error("Please save footer details first.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        titleAr: linkForm.titleAr,
        titleEn: linkForm.titleEn,
        url: linkForm.url,
        fotterId: footer.id
      };

      if (linkModal.mode === "create") {
        await api.post("/footer/links", payload);
      } else {
        await api.put(`/footer/links/${linkModal.id}`, payload);
      }
      setLinkModal({ open: false, mode: "create", id: null });
      fetchFooter();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteLink = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/footer/links/${id}`);
          fetchFooter();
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

  // --- Social Links CRUD ---
  const handleSocialSubmit = async (e) => {
    e.preventDefault();
    if (!footer) {
      toast.error("Please save footer details first.");
      return;
    }
    setLoading(true);
    try {
      const data = new FormData();
      data.append("url", socialForm.url);
      data.append("fotterId", footer.id);
      if (socialForm.icon) {
        data.append("img", socialForm.icon);
      }

      if (socialModal.mode === "create") {
        await api.post("/footer/socials", data, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await api.put(`/footer/socials/${socialModal.id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
      }
      setSocialModal({ open: false, mode: "create", id: null });
      fetchFooter();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const deleteSocial = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/footer/socials/${id}`);
          fetchFooter();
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("nav.footer")}
        </h2>
        {activeSubTab === "links" && (
          <button
            onClick={() => {
              setLinkForm({ titleAr: "", titleEn: "", url: "" });
              setLinkModal({ open: true, mode: "create", id: null });
            }}
            className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={18} />
            {t("common.add")}
          </button>
        )}
        {activeSubTab === "socials" && (
          <button
            onClick={() => {
              setSocialForm({ url: "", icon: null, previewIcon: "" });
              setSocialModal({ open: true, mode: "create", id: null });
            }}
            className="px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white rounded-xl text-sm font-semibold transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={18} />
            {t("common.add")}
          </button>
        )}
      </div>

      {/* Sub tabs switcher */}
      <div className="flex bg-slate-200/60 dark:bg-slate-900 p-1 rounded-xl w-fit gap-1">
        <button
          onClick={() => setActiveSubTab("base")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "base"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <Image size={14} className="inline-block mr-1 ml-1" />
          {t("footer.baseTab")}
        </button>
        <button
          onClick={() => setActiveSubTab("links")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "links"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <LinkIcon size={14} className="inline-block mr-1 ml-1" />
          {t("footer.linksTab")}
        </button>
        <button
          onClick={() => setActiveSubTab("socials")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeSubTab === "socials"
              ? "bg-[#063B26] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-800"
          }`}
        >
          <Share2 size={14} className="inline-block mr-1 ml-1" />
          {t("footer.socialsTab")}
        </button>
      </div>

      {loading && !footer ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : activeSubTab === "base" ? (
        /* Footer Base Info Form */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors shadow-sm max-w-2xl">
          <form onSubmit={handleBaseSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.titleAr")}</label>
                <input
                  type="text" required
                  value={baseForm.titleAr} onChange={(e) => setBaseForm({ ...baseForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.titleEn")}</label>
                <input
                  type="text" required
                  value={baseForm.titleEn} onChange={(e) => setBaseForm({ ...baseForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>

              {/* Logo upload */}
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.logo")}</label>
                <div className="flex flex-col sm:flex-row gap-6 items-center">
                  {baseForm.previewLogo && (
                    <img
                      src={baseForm.previewLogo}
                      alt="Footer Logo preview"
                      className="w-24 h-16 object-contain bg-slate-50 border p-1 rounded-lg"
                    />
                  )}
                  <label className="flex flex-col items-center justify-center w-full sm:flex-1 h-20 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-primary-500 rounded-xl cursor-pointer bg-slate-50 dark:bg-slate-950 transition-all">
                    <div className="flex flex-col items-center justify-center">
                      <Image className="w-6 h-6 text-slate-400 mb-1" />
                      <span className="text-[10px] text-slate-500">{t("common.chooseImage")}</span>
                    </div>
                    <input
                      type="file" accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) setBaseForm({ ...baseForm, logo: file, previewLogo: URL.createObjectURL(file) });
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t dark:border-slate-800">
              <button
                type="submit" disabled={loading}
                className="px-5 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg shadow flex items-center gap-2"
              >
                {loading ? <Loader className="animate-spin" size={14} /> : <Save size={14} />}
                {t("common.save")}
              </button>
            </div>
          </form>
        </div>
      ) : activeSubTab === "links" ? (
        /* Quick Links Tab */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
                  <th className="pb-3 pr-4">{t("footer.linkLabelAr")}</th>
                  <th className="pb-3">{t("footer.linkLabelEn")}</th>
                  <th className="pb-3">{t("footer.targetUrl")}</th>
                  <th className="pb-3 text-left">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(footer?.FastLink || []).map((link) => (
                  <tr key={link.id} className="text-sm">
                    <td className="py-3 pr-4 font-semibold text-slate-800 dark:text-white">{link.titleAr}</td>
                    <td className="py-3 text-slate-650 dark:text-slate-300" dir="ltr">{link.titleEn}</td>
                    <td className="py-3 text-slate-500 select-all font-mono text-xs" dir="ltr">{link.url}</td>
                    <td className="py-3 text-left">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setLinkForm({ titleAr: link.titleAr, titleEn: link.titleEn, url: link.url });
                            setLinkModal({ open: true, mode: "edit", id: link.id });
                          }}
                          className="p-1.5 text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteLink(link.id)}
                          className="p-1.5 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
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
      ) : (
        /* Social Accounts Tab */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
                  <th className="pb-3 pr-4">{t("footer.platformName")}</th>
                  <th className="pb-3">{t("footer.accountUrl")}</th>
                  <th className="pb-3 text-left">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(footer?.socials || []).map((soc) => (
                  <tr key={soc.id} className="text-sm">
                    <td className="py-3 pr-4"><img src={soc.icon} alt="Social icon" className="w-8 h-8 object-contain" /></td>
                    <td className="py-3 text-slate-500 select-all font-mono text-xs" dir="ltr">{soc.url}</td>
                    <td className="py-3 text-left">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            setSocialForm({ url: soc.url, icon: null, previewIcon: soc.icon });
                            setSocialModal({ open: true, mode: "edit", id: soc.id });
                          }}
                          className="p-1.5 text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteSocial(soc.id)}
                          className="p-1.5 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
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

      {/* --- Modals --- */}

      {/* 1. Link Form Modal */}
      {linkModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-850 dark:text-white">{t("footer.addLink")}</h3>
              <button onClick={() => setLinkModal({ open: false })} className="text-slate-400 hover:text-slate-650"><X size={20} /></button>
            </div>
            <form onSubmit={handleLinkSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.linkLabelAr")}</label>
                <input
                  type="text" required
                  value={linkForm.titleAr} onChange={(e) => setLinkForm({ ...linkForm, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.linkLabelEn")}</label>
                <input
                  type="text" required
                  value={linkForm.titleEn} onChange={(e) => setLinkForm({ ...linkForm, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.targetUrl")}</label>
                <input
                  type="text" required
                  value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  placeholder="/about or https://google.com"
                  dir="ltr"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setLinkModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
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

      {/* 2. Social Form Modal */}
      {socialModal.open && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <h3 className="font-bold text-slate-855 dark:text-white">{t("footer.addSocial")}</h3>
              <button onClick={() => setSocialModal({ open: false })} className="text-slate-400 hover:text-slate-655"><X size={20} /></button>
            </div>
            <form onSubmit={handleSocialSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.platformIcon") || "Social Icon"}</label>
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  {socialForm.previewIcon && (
                    <img
                      src={socialForm.previewIcon}
                      alt="Social icon preview"
                      className="w-12 h-12 object-contain bg-slate-50 border p-1 rounded-lg"
                    />
                  )}
                  <label className="flex flex-col items-center justify-center w-full sm:flex-1 h-20 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-primary-500 rounded-xl cursor-pointer bg-slate-50 dark:bg-slate-950 transition-all">
                    <div className="flex flex-col items-center justify-center">
                      <Image className="w-6 h-6 text-slate-400 mb-1" />
                      <span className="text-[10px] text-slate-500">{t("common.chooseImage")}</span>
                    </div>
                    <input
                      type="file" accept="image/*" required
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) setSocialForm({ ...socialForm, icon: file, previewIcon: URL.createObjectURL(file) });
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">{t("footer.accountUrl")}</label>
                <input
                  type="url" required
                  value={socialForm.url} onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })}
                  className="w-full px-4 py-2 border dark:border-slate-800 dark:bg-slate-950 rounded-xl text-sm"
                  placeholder="https://facebook.com/..."
                  dir="ltr"
                />
              </div>
              <div className="flex justify-end gap-2 border-t pt-4">
                <button type="button" onClick={() => setSocialModal({ open: false })} className="px-4 py-2 text-xs font-semibold text-slate-500">{t("common.cancel")}</button>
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

export default Footer;
