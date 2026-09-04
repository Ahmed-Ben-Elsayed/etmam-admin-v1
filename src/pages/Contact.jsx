import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import {
  Heading,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Loader,
  Trash,
  Eye,
  EyeOff,
  FolderOpen,
  X,
} from "lucide-react";
import useToast from "../hooks/useToast";
import ToastContainer from "../components/Toast";
import ConfirmDialog from "../components/ConfirmDialog";

const TABS = ["header", "info", "messages"];

const Contact = () => {
  const { t: translate, language } = useApp();
  const { toasts, toast, removeToast } = useToast();

  const [activeTab, setActiveTab] = useState("header");

  // ── Header Contact State ────────────────────
  const [headerData, setHeaderData] = useState({
    titleAr: "",
    titleEn: "",
    descAr: "",
    descEn: "",
  });
  const [headerLoading, setHeaderLoading] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);

  // ── Contact Info State ──────────────────────
  const [infoData, setInfoData] = useState({
    whatsApp: "",
    phone: "",
    email: "",
    location: "",
  });
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoSaving, setInfoSaving] = useState(false);

  // ── Contact Form Messages State ─────────────
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  // ── Confirm Delete State ────────────────────
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetDeleteId, setTargetDeleteId] = useState(null);

  // ══════════════ Fetch Functions ══════════════

  const fetchHeader = async () => {
    setHeaderLoading(true);
    try {
      const res = await api.get("/contact/header");
      if (res.data.data) {
        setHeaderData({
          titleAr: res.data.data.titleAr || "",
          titleEn: res.data.data.titleEn || "",
          descAr: res.data.data.descAr || "",
          descEn: res.data.data.descEn || "",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHeaderLoading(false);
    }
  };

  const fetchInfo = async () => {
    setInfoLoading(true);
    try {
      const res = await api.get("/contact/info");
      if (res.data.data) {
        setInfoData({
          whatsApp: res.data.data.whatsApp || "",
          phone: res.data.data.phone || "",
          email: res.data.data.email || "",
          location: res.data.data.location || "",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInfoLoading(false);
    }
  };

  const fetchMessages = async () => {
    setMessagesLoading(true);
    try {
      const res = await api.get("/contact/form");
      setMessages(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    fetchHeader();
    fetchInfo();
    fetchMessages();
  }, []);

  // ══════════════ Save Functions ══════════════

  const saveHeader = async () => {
    setHeaderSaving(true);
    try {
      await api.post("/contact/header", headerData);
      toast.success(translate("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || translate("common.error"));
    } finally {
      setHeaderSaving(false);
    }
  };

  const saveInfo = async () => {
    setInfoSaving(true);
    try {
      await api.post("/contact/info", infoData);
      toast.success(translate("common.savedSuccess"));
    } catch (err) {
      toast.error(err.response?.data?.message || translate("common.error"));
    } finally {
      setInfoSaving(false);
    }
  };

  // ══════════════ Message Actions ══════════════

  const toggleMessageStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "UNREAD" ? "READ" : "UNREAD";
    try {
      await api.put(`/contact/form/${id}`, { status: newStatus });
      toast.success(
        newStatus === "READ"
          ? translate("messages.markRead")
          : translate("messages.markUnread")
      );
      fetchMessages();
    } catch (err) {
      toast.error(translate("common.error"));
    }
  };

  const promptDeleteMessage = (id) => {
    setTargetDeleteId(id);
    setConfirmOpen(true);
  };

  const handleDeleteConfirmed = async () => {
    setConfirmOpen(false);
    try {
      await api.delete(`/contact/form/${targetDeleteId}`);
      toast.success(translate("common.deletedSuccess"));
      if (selectedMessage?.id === targetDeleteId) setSelectedMessage(null);
      fetchMessages();
    } catch (err) {
      toast.error(translate("common.error"));
    } finally {
      setTargetDeleteId(null);
    }
  };

  // ══════════════ Tab Labels ══════════════

  const tabLabels = {
    header: translate("contact.headerTab") || "عنوان الصفحة",
    info: translate("contact.infoTab") || "معلومات التواصل",
    messages: translate("contact.messagesTab") || "رسائل التواصل",
  };

  const tabIcons = {
    header: Heading,
    info: Phone,
    messages: MessageSquare,
  };

  // ══════════════ Render ══════════════

  return (
    <>
      <ToastContainer toasts={toasts} onClose={removeToast} />

      <ConfirmDialog
        open={confirmOpen}
        title={translate("common.confirmDeleteTitle")}
        message={translate("common.confirmDeleteMsg")}
        confirmText={translate("common.delete")}
        cancelText={translate("common.cancel")}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => {
          setConfirmOpen(false);
          setTargetDeleteId(null);
        }}
      />

      <div className="space-y-6">
        {/* Page Title */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            {translate("contact.title") || "إدارة صفحة اتصل بنا"}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {translate("contact.subtitle") || "تحكم في عنوان الصفحة ومعلومات التواصل ورسائل العملاء"}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-0">
          {TABS.map((tab) => {
            const Icon = tabIcons[tab];
            const isActive = activeTab === tab;
            const unreadCount =
              tab === "messages"
                ? messages.filter((m) => m.status === "UNREAD").length
                : 0;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors -mb-px ${
                  isActive
                    ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Icon size={16} />
                {tabLabels[tab]}
                {unreadCount > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab: Header ── */}
        {activeTab === "header" && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            {headerLoading ? (
              <div className="py-12 flex justify-center">
                <Loader className="animate-spin text-slate-300" size={28} />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {translate("headers.titleAr")}
                    </label>
                    <input
                      value={headerData.titleAr}
                      onChange={(e) =>
                        setHeaderData({ ...headerData, titleAr: e.target.value })
                      }
                      placeholder={translate("common.placeholderAr")}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {translate("headers.titleEn")}
                    </label>
                    <input
                      value={headerData.titleEn}
                      onChange={(e) =>
                        setHeaderData({ ...headerData, titleEn: e.target.value })
                      }
                      placeholder={translate("common.placeholderEn")}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {translate("headers.descAr")}
                    </label>
                    <textarea
                      value={headerData.descAr}
                      onChange={(e) =>
                        setHeaderData({ ...headerData, descAr: e.target.value })
                      }
                      placeholder={translate("common.placeholderAr")}
                      rows={3}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      {translate("headers.descEn")}
                    </label>
                    <textarea
                      value={headerData.descEn}
                      onChange={(e) =>
                        setHeaderData({ ...headerData, descEn: e.target.value })
                      }
                      placeholder={translate("common.placeholderEn")}
                      rows={3}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-none"
                    />
                  </div>
                </div>

                <button
                  onClick={saveHeader}
                  disabled={headerSaving}
                  className="px-6 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center gap-2 transition-colors"
                >
                  {headerSaving && <Loader className="animate-spin" size={15} />}
                  {translate("common.save")}
                </button>
              </>
            )}
          </div>
        )}

        {/* ── Tab: Contact Info ── */}
        {activeTab === "info" && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            {infoLoading ? (
              <div className="py-12 flex justify-center">
                <Loader className="animate-spin text-slate-300" size={28} />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <Phone size={13} />
                      {translate("contact.whatsapp") || "واتساب"}
                    </label>
                    <input
                      value={infoData.whatsApp}
                      onChange={(e) =>
                        setInfoData({ ...infoData, whatsApp: e.target.value })
                      }
                      placeholder="+966 5xxxxxxx"
                      dir="ltr"
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <Phone size={13} />
                      {translate("contact.phone") || "رقم الهاتف"}
                    </label>
                    <input
                      value={infoData.phone}
                      onChange={(e) =>
                        setInfoData({ ...infoData, phone: e.target.value })
                      }
                      placeholder="+966 1xxxxxxx"
                      dir="ltr"
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <Mail size={13} />
                      {translate("contact.email") || "البريد الإلكتروني"}
                    </label>
                    <input
                      value={infoData.email}
                      onChange={(e) =>
                        setInfoData({ ...infoData, email: e.target.value })
                      }
                      placeholder="info@etmam.sa"
                      dir="ltr"
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <MapPin size={13} />
                      {translate("contact.location") || "الموقع / العنوان"}
                    </label>
                    <input
                      value={infoData.location}
                      onChange={(e) =>
                        setInfoData({ ...infoData, location: e.target.value })
                      }
                      placeholder={translate("contact.locationPlaceholder") || "الرياض، المملكة العربية السعودية"}
                      className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                </div>

                <button
                  onClick={saveInfo}
                  disabled={infoSaving}
                  className="px-6 py-2.5 bg-[#063B26] hover:bg-[#032819] text-white text-sm font-semibold rounded-xl shadow disabled:opacity-60 flex items-center gap-2 transition-colors"
                >
                  {infoSaving && <Loader className="animate-spin" size={15} />}
                  {translate("common.save")}
                </button>
              </>
            )}
          </div>
        )}

        {/* ── Tab: Messages ── */}
        {activeTab === "messages" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Messages List */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              {messagesLoading ? (
                <div className="py-16 flex justify-center">
                  <Loader className="animate-spin text-slate-300" size={28} />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 dark:text-slate-600 gap-3">
                  <FolderOpen size={48} strokeWidth={1.2} />
                  <p className="text-sm font-medium">
                    {translate("common.noData")}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
                  {messages.map((msg) => (
                    <button
                      key={msg.id}
                      onClick={() => setSelectedMessage(msg)}
                      className={`w-full text-start p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3 ${
                        selectedMessage?.id === msg.id
                          ? "bg-emerald-50/50 dark:bg-emerald-950/20"
                          : ""
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {msg.status === "UNREAD" && (
                            <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                          )}
                          <span className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                            {msg.name}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                          {msg.topic}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {new Date(msg.createdAt).toLocaleDateString(
                            language === "ar" ? "ar-EG" : "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            msg.status === "UNREAD"
                              ? "bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {translate(`messages.status.${msg.status}`)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Message Detail */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm h-fit sticky top-6">
              {selectedMessage ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-white">
                      {selectedMessage.name}
                    </h4>
                    <button
                      onClick={() => setSelectedMessage(null)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Mail size={13} />
                      <span dir="ltr">{selectedMessage.email}</span>
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      <span className="font-semibold">
                        {translate("messages.subject")}:
                      </span>{" "}
                      {selectedMessage.topic}
                    </div>
                  </div>

                  <div className="border-t dark:border-slate-800 pt-3">
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {selectedMessage.message}
                    </p>
                  </div>

                  <div className="text-[11px] text-slate-400 dark:text-slate-500">
                    {new Date(selectedMessage.createdAt).toLocaleDateString(
                      language === "ar" ? "ar-EG" : "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </div>

                  <div className="flex gap-2 pt-2 border-t dark:border-slate-800">
                    <button
                      onClick={() =>
                        toggleMessageStatus(
                          selectedMessage.id,
                          selectedMessage.status
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      {selectedMessage.status === "UNREAD" ? (
                        <>
                          <Eye size={13} />
                          {translate("messages.markRead")}
                        </>
                      ) : (
                        <>
                          <EyeOff size={13} />
                          {translate("messages.markUnread")}
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => promptDeleteMessage(selectedMessage.id)}
                      className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-950/50 transition-colors"
                    >
                      <Trash size={13} />
                      {translate("common.delete")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-300 dark:text-slate-600 gap-3">
                  <MessageSquare size={40} strokeWidth={1.2} />
                  <p className="text-xs font-medium text-center">
                    {translate("contact.selectMessage") || "اختر رسالة من القائمة لعرض تفاصيلها"}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Contact;
