import React, { useState, useCallback, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import { Link } from "react-router-dom";
import {
  Briefcase,
  BookOpen,
  Calendar,
  MessageSquare,
  Clock,
  ArrowUpRight,
  Database,
  Loader2,
  UploadCloud,
} from "lucide-react";

const Overview = () => {
  const { t, language } = useApp();
  const [stats, setStats] = useState({
    services: 0,
    blogs: 0,
    bookings: 0,
    messages: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedFeedback, setSeedFeedback] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const [legalRes, consultingRes, blogsRes, bookingsRes, messagesRes] =
        await Promise.all([
          api.get("/services/legal"),
          api.get("/services/consulting"),
          api.get("/blogs"),
          api.get("/consultations"),
          api.get("/contact/form"),
        ]);

      const consultingItems = consultingRes.data.data || [];
      const totalConsultingServices = consultingItems.reduce(
        (count, item) =>
          count + (Array.isArray(item.services) ? item.services.length : 1),
        0,
      );
      const totalServices =
        (legalRes.data.data?.length || 0) + totalConsultingServices;
      const totalBlogs = blogsRes.data.data?.length || 0;
      const totalBookings = bookingsRes.data.data?.length || 0;
      const unreadMessages = (messagesRes.data.data || []).filter(
        (m) => m.status === "UNREAD",
      ).length;

      setStats({
        services: totalServices,
        blogs: totalBlogs,
        bookings: totalBookings,
        messages: unreadMessages,
      });

      setRecentBookings((bookingsRes.data.data || []).slice(0, 5));
      setRecentMessages((messagesRes.data.data || []).slice(0, 5));
    } catch (err) {
      console.error("Failed to load overview statistics:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSeedDefaultContent = async () => {
    setSeeding(true);
    setSeedFeedback(null);

    try {
      const res = await api.post("/seed/default-content");
      const counts = res.data.data?.counts || {};
      const totalConsulting = counts.consultingServices || 0;
      const totalLegal = counts.legalServices || 0;

      setSeedFeedback({
        type: "success",
        message:
          language === "ar"
            ? `تم رفع الصور وتعبئة المحتوى بنجاح: ${totalLegal} خدمات قانونية، ${counts.consultingCategories || 0} فئات استشارية، ${totalConsulting} خدمات استشارية، و${counts.blogs || 0} مقالات.`
            : `Images uploaded and content seeded: ${totalLegal} legal services, ${counts.consultingCategories || 0} consulting categories, ${totalConsulting} consulting services, and ${counts.blogs || 0} blog posts.`,
      });

      await fetchStats();
    } catch (err) {
      setSeedFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          (language === "ar"
            ? "فشلت عملية تعبئة المحتوى. تأكد من إعدادات Cloudinary وقاعدة البيانات."
            : "Failed to seed content. Check Cloudinary and database settings."),
      });
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-700 border-t-transparent"></div>
        <span className="mr-3 ml-3 text-sm text-slate-500 dark:text-slate-400">
          {t("common.loading")}
        </span>
      </div>
    );
  }

  const statCards = [
    {
      title: t("dashboard.totalServices"),
      value: stats.services,
      icon: Briefcase,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      link: "/services",
    },
    {
      title: t("dashboard.totalBlogs"),
      value: stats.blogs,
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      link: "/blogs",
    },
    {
      title: t("dashboard.totalBookings"),
      value: stats.bookings,
      icon: Calendar,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      link: "/bookings",
    },
    {
      title: t("dashboard.unreadMessages"),
      value: stats.messages,
      icon: MessageSquare,
      color: "bg-red-500/10 text-red-600 dark:text-red-400",
      link: "/messages",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("dashboard.welcome")}
        </h2>
        <p className="text-sm mt-2 text-slate-500 dark:text-slate-400">
          {t("dashboard.summary")}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Database size={24} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">
                {language === "ar"
                  ? "تعبئة محتوى الموقع تلقائيًا"
                  : "Seed Website Content"}
              </h3>
              <p className="text-sm mt-2 max-w-3xl text-slate-500 dark:text-slate-400 leading-6">
                {language === "ar"
                  ? "يرفع الصور إلى Cloudinary ثم يضيف محتوى كاملًا للصفحات والخدمات والمقالات والعروض والباقات بدون تكرار العناصر عند إعادة التشغيل."
                  : "Uploads images to Cloudinary, then adds complete content for pages, services, blogs, offers, and plans without duplicating items on rerun."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSeedDefaultContent}
            disabled={seeding}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            {seeding ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <UploadCloud size={18} />
            )}
            {seeding
              ? language === "ar"
                ? "جاري الرفع والتعبئة..."
                : "Uploading and seeding..."
              : language === "ar"
                ? "ابدأ التعبئة"
                : "Seed Content"}
          </button>
        </div>

        {seedFeedback && (
          <div
            className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
              seedFeedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
            }`}
          >
            {seedFeedback.message}
          </div>
        )}
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-lg transition-all flex items-center justify-between group"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 block uppercase">
                  {card.title}
                </span>
                <span className="text-3xl font-bold text-slate-800 dark:text-white block">
                  {card.value}
                </span>
              </div>
              <div
                className={`p-4 rounded-xl ${card.color} group-hover:scale-110 transition-transform`}
              >
                <Icon size={24} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bookings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar
                size={18}
                className="text-primary-700 dark:text-emerald-400"
              />
              {t("dashboard.recentBookings")}
            </h3>
            <Link
              to="/bookings"
              className="text-xs font-semibold text-primary-700 dark:text-emerald-400 flex items-center gap-1 hover:underline"
            >
              {t("dashboard.viewAll")}
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentBookings.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                {t("common.noData")}
              </div>
            ) : (
              recentBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="py-4 flex items-center justify-between first:pt-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white block">
                      {bk.fullName}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(bk.createdAt).toLocaleDateString(
                        language === "ar" ? "ar-EG" : "en-US",
                        { month: "short", day: "numeric" },
                      )}
                    </span>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      bk.status === "PENDING"
                        ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                        : bk.status === "CONTACTED"
                          ? "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                          : bk.status === "COMPLETED"
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                            : "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {t(`bookings.status.${bk.status}`)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <MessageSquare
                size={18}
                className="text-primary-700 dark:text-emerald-400"
              />
              {t("dashboard.recentMessages")}
            </h3>
            <Link
              to="/messages"
              className="text-xs font-semibold text-primary-700 dark:text-emerald-400 flex items-center gap-1 hover:underline"
            >
              {t("dashboard.viewAll")}
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentMessages.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                {t("common.noData")}
              </div>
            ) : (
              recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="py-4 flex items-center justify-between first:pt-0 last:pb-0"
                >
                  <div className="space-y-1 min-w-0 pr-4">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white block truncate">
                      {msg.name}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 block truncate">
                      {msg.topic}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                      msg.status === "UNREAD"
                        ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {t(`messages.status.${msg.status}`)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
