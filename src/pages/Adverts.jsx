import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import {
  Image,
  Loader,
  Megaphone,
} from "lucide-react";

const Adverts = () => {
  const { t, language } = useApp();
  const { toast } = useNotification();
  const [advert, setAdvert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    titleAr: "",
    titleEn: "",
    img: null,
    previewImg: ""
  });

  const fetchAdvert = async () => {
    setLoading(true);
    try {
      const res = await api.get("/adverts");
      const data = res.data.data?.[0] || null;
      setAdvert(data);
      if (data) {
        setForm({
          titleAr: data.titleAr || "",
          titleEn: data.titleEn || "",
          img: null,
          previewImg: data.img || ""
        });
      }
    } catch (err) {
      console.error("Failed to load advert:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvert();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = new FormData();
      data.append("titleAr", form.titleAr);
      data.append("titleEn", form.titleEn);
      if (form.img) {
        data.append("img", form.img);
      }

      if (advert?.id) {
        await api.put(`/adverts/${advert.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        await api.post("/adverts", data, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      fetchAdvert();
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Megaphone className="text-emerald-600 dark:text-emerald-400" size={24} />
          {t("adverts.title")}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t("adverts.subtitle")}
        </p>
      </div>

      {/* Content */}
      {loading && !advert ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors shadow-sm max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Title Arabic */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("adverts.titleAr")}
                </label>
                <input
                  type="text"
                  required
                  value={form.titleAr}
                  onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                  placeholder={t("common.placeholderAr")}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/30 transition-all text-slate-800 dark:text-white"
                />
              </div>

              {/* Title English */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("adverts.titleEn")}
                </label>
                <input
                  type="text"
                  required
                  value={form.titleEn}
                  onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                  placeholder={t("common.placeholderEn")}
                  dir="ltr"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-[#063B26] focus:ring-2 focus:ring-emerald-500/30 transition-all text-slate-800 dark:text-white"
                />
              </div>

              {/* Image Upload */}
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {t("adverts.image")}
                </label>
                <div className="flex items-center gap-4">
                  {form.previewImg && (
                    <div className="shrink-0">
                      <img
                        src={form.previewImg}
                        alt="preview"
                        className="w-24 h-20 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  )}
                  <label className="flex flex-col items-center justify-center flex-1 h-20 border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-colors">
                    <div className="flex flex-col items-center justify-center">
                      <Image className="text-slate-400 mb-1" size={20} />
                      <span className="text-[10px] text-slate-500">{t("common.chooseImage")}</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      required={!advert?.id}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setForm({ ...form, img: file, previewImg: URL.createObjectURL(file) });
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-xs font-semibold rounded-lg flex items-center gap-2 disabled:opacity-60 transition-colors shadow"
              >
                {loading && <Loader className="animate-spin" size={14} />}
                {t("common.save")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Adverts;
