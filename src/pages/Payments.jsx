import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import { Upload, Trash, Loader, FolderOpen } from "lucide-react";
import useToast from "../hooks/useToast";
import ToastContainer from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const Payments = () => {
  const { t: translate } = useApp();
  const { toasts, toast, removeToast } = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  // Confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetId, setTargetId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/payments");
      setPayments(res.data.data || []);
    } catch (err) {
      toast.error(translate("common.error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length === 0) return;
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    let successCount = 0;
    const errors = [];

    for (const file of files) {
      const data = new FormData();
      data.append("img", file);
      try {
        await api.post("/payments", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        successCount++;
      } catch (err) {
        errors.push(file.name);
      }
    }

    setFiles([]);
    setPreviews([]);
    await fetchData();
    setUploading(false);

    if (successCount > 0) {
      toast.success(
        translate("common.savedSuccess") || `تم رفع ${successCount} صورة بنجاح ✓`
      );
    }
    if (errors.length > 0) {
      toast.error(`فشل رفع: ${errors.join(", ")}`);
    }
  };

  // Open confirm dialog
  const promptDelete = (id) => {
    setTargetId(id);
    setConfirmOpen(true);
  };

  // Confirmed delete
  const handleDeleteConfirmed = async () => {
    setConfirmOpen(false);
    try {
      await api.delete(`/payments/${targetId}`);
      toast.success(translate("common.deletedSuccess") || "تم الحذف بنجاح");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || translate("common.error"));
    } finally {
      setTargetId(null);
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} onClose={removeToast} />

      <ConfirmDialog
        open={confirmOpen}
        title={translate("common.confirmDeleteTitle") || "تأكيد الحذف"}
        message={translate("common.confirmDeleteMsg") || "هل أنت متأكد من حذف هذا العنصر؟ لا يمكن التراجع عن هذا الإجراء."}
        confirmText={translate("common.delete") || "حذف"}
        cancelText={translate("common.cancel") || "إلغاء"}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => { setConfirmOpen(false); setTargetId(null); }}
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm transition-colors">
        {/* Page Title */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {translate("payments.title")}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {translate("payments.subtitle") || "إدارة شعارات وسائل الدفع"}
          </p>
        </div>

        {/* Upload Box */}
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center min-h-[160px] border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-50 dark:bg-slate-950 transition-all p-4">
            <div className="flex flex-col items-center text-center">
              <Upload className="w-9 h-9 text-slate-400 mb-2" />
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                {translate("payments.uploadBox")}
              </span>
              <span className="text-xs text-slate-400 mt-1">PNG, JPG, SVG, WEBP</span>
            </div>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          {/* Preview Grid */}
          {previews.length > 0 && (
            <div className="space-y-3">
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {previews.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    className="w-full h-14 object-contain bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border dark:border-slate-700"
                    alt=""
                  />
                ))}
              </div>
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
              >
                {uploading && <Loader className="animate-spin" size={15} />}
                {translate("common.save")}
              </button>
            </div>
          )}
        </div>

        {/* Saved Logos */}
        <div className="space-y-3 pt-4 border-t dark:border-slate-800">
          <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
            {translate("payments.currentLogos")}
          </h4>

          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader className="animate-spin text-slate-300" size={28} />
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-slate-300 dark:text-slate-600 gap-3">
              <FolderOpen size={48} strokeWidth={1.2} />
              <p className="text-sm font-medium">{translate("common.noData")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-4">
              {payments.map((pay) => (
                <div
                  key={pay.id}
                  className="relative group border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950 p-2 rounded-xl h-16 flex items-center justify-center"
                >
                  <img
                    src={pay.img}
                    className="max-h-full max-w-full object-contain"
                    alt=""
                  />
                  <button
                    onClick={() => promptDelete(pay.id)}
                    className="absolute -top-2 -right-2 p-1 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-200 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Payments;
