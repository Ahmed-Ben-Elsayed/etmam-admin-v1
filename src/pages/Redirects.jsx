import React, { useEffect, useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  ArrowRightLeft,
  Edit,
  ExternalLink,
  FolderOpen,
  Link2,
  Loader,
  Plus,
  Save,
  Search,
  Trash2,
  X
} from "lucide-react";

const emptyForm = {
  sourcePath: "",
  targetUrl: "",
  statusCode: 302,
  isActive: true,
  notes: ""
};

const supportedLocales = new Set(["ar", "en"]);

const normalizeDashboardPath = (value, { preserveQueryAndHash = false } = {}) => {
  if (!value || typeof value !== "string") return "";

  let path = value.trim();

  if (/^https?:\/\//i.test(path)) {
    if (preserveQueryAndHash) {
      return path;
    }

    try {
      path = new URL(path).pathname;
    } catch {
      return "";
    }
  }

  const [pathAndSearch, hash = ""] = path.split("#");
  const [pathnameOnly, search = ""] = pathAndSearch.split("?");
  let normalizedPathname = pathnameOnly.startsWith("/")
    ? pathnameOnly
    : `/${pathnameOnly}`;

  normalizedPathname = normalizedPathname.replace(/\/{2,}/g, "/");

  if (normalizedPathname.length > 1) {
    normalizedPathname = normalizedPathname.replace(/\/+$/, "");
  }

  const segments = normalizedPathname.split("/").filter(Boolean);
  if (segments.length > 0 && supportedLocales.has(segments[0])) {
    normalizedPathname = `/${segments.slice(1).join("/")}`;
  }

  if (!normalizedPathname || normalizedPathname === "/") {
    normalizedPathname = "/";
  }

  return `${normalizedPathname}${
    preserveQueryAndHash && search ? `?${search}` : ""
  }${preserveQueryAndHash && hash ? `#${hash}` : ""}`;
};

const Redirects = () => {
  const { t } = useApp();
  const { toast, confirm, confirmDialog, setConfirmDialog } = useNotification();

  const [redirects, setRedirects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRedirect, setEditingRedirect] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchRedirects = async () => {
    setLoading(true);
    try {
      const response = await api.get("/redirects");
      if (response.data?.success) {
        setRedirects(response.data.data || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRedirects();
  }, []);

  const filteredRedirects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return redirects;

    return redirects.filter((item) => {
      return [
        item.sourcePath,
        item.targetUrl,
        item.notes,
        String(item.statusCode)
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [redirects, searchQuery]);

  const openCreateModal = () => {
    setEditingRedirect(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (redirect) => {
    setEditingRedirect(redirect);
    setForm({
      sourcePath: redirect.sourcePath || "",
      targetUrl: redirect.targetUrl || "",
      statusCode: redirect.statusCode || 302,
      isActive: redirect.isActive ?? true,
      notes: redirect.notes || ""
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingRedirect(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        sourcePath: normalizeDashboardPath(form.sourcePath),
        targetUrl: normalizeDashboardPath(form.targetUrl, {
          preserveQueryAndHash: true
        }),
        statusCode: Number(form.statusCode)
      };

      if (editingRedirect?.id) {
        await api.put(`/redirects/${editingRedirect.id}`, payload);
      } else {
        await api.post("/redirects", payload);
      }

      toast.success(t("common.savedSuccess"));
      closeModal();
      fetchRedirects();
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (redirect) => {
    try {
      await api.put(`/redirects/${redirect.id}`, {
        sourcePath: redirect.sourcePath,
        targetUrl: redirect.targetUrl,
        statusCode: redirect.statusCode,
        isActive: !redirect.isActive,
        notes: redirect.notes || ""
      });

      setRedirects((prev) =>
        prev.map((item) =>
          item.id === redirect.id
            ? { ...item, isActive: !redirect.isActive }
            : item
        )
      );
      toast.success(t("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    }
  };

  const handleDelete = (redirect) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/redirects/${redirect.id}`);
          setRedirects((prev) => prev.filter((item) => item.id !== redirect.id));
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

  const getStatusLabel = (redirect) => {
    if (!redirect.isActive) return t("redirects.inactive");
    return t("redirects.active");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <ArrowRightLeft className="text-emerald-600 dark:text-emerald-400" size={24} />
            {t("redirects.title")}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("redirects.subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-xl shadow transition-colors"
        >
          <Plus size={16} />
          {t("redirects.addRedirect")}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("common.search")}
            className="w-full pr-10 pl-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/20 transition-all text-slate-800 dark:text-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : filteredRedirects.length === 0 ? (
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
                  <th className="py-3.5 px-6">{t("redirects.sourcePath")}</th>
                  <th className="py-3.5 px-6">{t("redirects.targetUrl")}</th>
                  <th className="py-3.5 px-6 text-center">{t("redirects.statusCode")}</th>
                  <th className="py-3.5 px-6 text-center">{t("common.status")}</th>
                  <th className="py-3.5 px-6 text-left">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredRedirects.map((redirect) => (
                  <tr key={redirect.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-slate-800 dark:text-white" dir="ltr">
                          {redirect.sourcePath}
                        </span>
                        {redirect.notes && (
                          <span className="text-[11px] text-slate-400 max-w-xs truncate">
                            {redirect.notes}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2 justify-end" dir="ltr">
                        <span className="max-w-xs truncate">{redirect.targetUrl}</span>
                        {redirect.targetUrl.startsWith("http") && (
                          <ExternalLink size={13} className="shrink-0 text-slate-400" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded text-[10px] font-bold ${
                        redirect.statusCode === 301
                          ? "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300"
                          : "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                      }`}>
                        {redirect.statusCode}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle(redirect)}
                        className={`inline-flex items-center justify-center px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${
                          redirect.isActive
                            ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {getStatusLabel(redirect)}
                      </button>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(redirect)}
                          className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-primary-700 dark:text-emerald-400 rounded-lg transition-colors"
                          title={t("common.edit")}
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(redirect)}
                          className="p-2 border border-red-100 dark:border-red-950/50 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                          title={t("common.delete")}
                        >
                          <Trash2 size={15} />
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

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                  <Link2 size={18} className="text-emerald-600 dark:text-emerald-400" />
                  {editingRedirect ? t("redirects.editRedirect") : t("redirects.addRedirect")}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} id="redirectForm" className="flex-1 overflow-y-auto px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("redirects.sourcePath")}
                </label>
                <input
                  type="text"
                  required
                  value={form.sourcePath}
                  onChange={(e) => setForm({ ...form, sourcePath: e.target.value })}
                  placeholder="/old-page"
                  dir="ltr"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/20 transition-all text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("redirects.targetUrl")}
                </label>
                <input
                  type="text"
                  required
                  value={form.targetUrl}
                  onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                  placeholder="/blog"
                  dir="ltr"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/20 transition-all text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("redirects.statusCode")}
                </label>
                <select
                  value={form.statusCode}
                  onChange={(e) => setForm({ ...form, statusCode: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/20 transition-all text-slate-800 dark:text-white"
                >
                  <option value={302}>{t("redirects.temporary")}</option>
                  <option value={301}>{t("redirects.permanent")}</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t("redirects.isActive")}
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("redirects.notes")}
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm resize-none outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/20 transition-all text-slate-800 dark:text-white"
                />
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                form="redirectForm"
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

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};

export default Redirects;
