import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import api from "../utils/api";
import useNotification from "../hooks/useNotification";
import ConfirmDialog from "../components/ConfirmDialog";
import { Mail, Trash, Eye, X, MessageSquare, Loader, CheckCircle, FolderOpen } from "lucide-react";

const Messages = () => {
  const { t, language } = useApp();
  const { toast, confirm, confirmDialog } = useNotification();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState("ALL"); // 'ALL', 'UNREAD', 'READ'

  // View details modal State
  const [selectedMessage, setSelectedMessage] = useState(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const response = await api.get("/contact/form");
      setMessages(response.data.data || []);
    } catch (err) {
      console.error("Failed to load contact messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const toggleMessageStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === "READ" ? "UNREAD" : "READ";
      await api.put(`/contact/form/${id}`, { status: newStatus });
      fetchMessages();
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage((prev) => ({ ...prev, status: newStatus }));
      }
      toast.success(t("common.success"));
    } catch (err) {
      toast.error(err.response?.data?.message || t("common.error"));
    }
  };

  const deleteMessage = async (id) => {
    confirm(
      t("common.confirmDeleteTitle"),
      t("common.confirmDeleteMsg"),
      async () => {
        try {
          await api.delete(`/contact/form/${id}`);
          setSelectedMessage(null);
          fetchMessages();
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

  const filteredMessages = messages.filter((msg) => {
    if (activeFilter === "ALL") return true;
    return msg.status === activeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          {t("messages.title")}
        </h2>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 pb-px gap-2 overflow-x-auto scrollbar-none">
        {["ALL", "UNREAD", "READ"].map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 border-b-2 text-xs font-bold whitespace-nowrap transition-all uppercase ${
              activeFilter === filter
                ? "border-primary-700 text-primary-700 dark:border-emerald-400 dark:text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
            }`}
          >
            {filter === "ALL" ? t("common.all") : t(`messages.status.${filter}`)}
          </button>
        ))}
      </div>

      {loading && messages.length === 0 ? (
        <div className="py-20 flex items-center justify-center">
          <Loader className="animate-spin text-primary-700 dark:text-emerald-400" size={32} />
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-full text-slate-400 dark:text-slate-655 mb-4">
            <FolderOpen size={40} />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
            {t("common.noData")}
          </h3>
        </div>
      ) : (
        /* Messages Table */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden transition-colors shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-400">
                  <th className="pb-3 pr-4">{t("messages.sender")}</th>
                  <th className="pb-3">{t("messages.subject")}</th>
                  <th className="pb-3">{t("messages.date")}</th>
                  <th className="pb-3">{t("common.status")}</th>
                  <th className="pb-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-855">
                {filteredMessages.map((msg) => (
                  <tr key={msg.id} className={`text-xs ${msg.status === "UNREAD" ? "font-semibold bg-slate-50/40 dark:bg-slate-850/10" : ""}`}>
                    <td className="py-4 pr-4">
                      <div>
                        <span className="text-slate-800 dark:text-white font-semibold">{msg.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-550 block select-all font-normal">{msg.email}</span>
                      </div>
                    </td>
                    <td className="py-4 text-slate-700 dark:text-slate-300 max-w-[200px] truncate">{msg.topic}</td>
                    <td className="py-4 text-slate-400 dark:text-slate-500">
                      {new Date(msg.createdAt).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric" })}
                    </td>
                    <td className="py-4">
                      <button
                        onClick={() => toggleMessageStatus(msg.id, msg.status)}
                        className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition-all border ${
                          msg.status === "UNREAD"
                            ? "bg-red-50 dark:bg-red-950/20 text-red-600 border-red-200/50"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {t(`messages.status.${msg.status}`)}
                      </button>
                    </td>
                    <td className="py-4 text-left">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={async () => {
                            setSelectedMessage(msg);
                            // Auto mark as read when viewed
                            if (msg.status === "UNREAD") {
                              await toggleMessageStatus(msg.id, "UNREAD");
                            }
                          }}
                          className="p-1.5 text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                          title="Read Message"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => deleteMessage(msg.id)}
                          className="p-1.5 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border dark:border-slate-800"
                          title="Delete Message"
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

      {/* Message Reader Dialog Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex justify-between items-center border-b pb-4 dark:border-slate-850">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-primary-700 dark:text-emerald-400" size={20} />
                <h3 className="font-bold text-slate-800 dark:text-white text-base">
                  {t("messages.title")}
                </h3>
              </div>
              <button onClick={() => setSelectedMessage(null)} className="text-slate-400 hover:text-slate-650"><X size={20} /></button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("messages.sender")}</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-200">{selectedMessage.name}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("bookings.email")}</span>
                  <span className="font-semibold text-slate-855 dark:text-slate-200 select-all">{selectedMessage.email}</span>
                </div>
                <div className="space-y-1 col-span-2">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("messages.subject")}</span>
                  <span className="font-semibold text-slate-855 dark:text-slate-200 text-sm">{selectedMessage.topic}</span>
                </div>
                <div className="space-y-1 col-span-2">
                  <span className="text-[10px] text-slate-400 font-bold block">{t("messages.content")}</span>
                  <p className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-700 dark:text-slate-300 border dark:border-slate-850 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>

              {/* Footer Panel */}
              <div className="flex justify-between items-center border-t pt-4 dark:border-slate-800">
                <button
                  onClick={() => deleteMessage(selectedMessage.id)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-red-500 hover:bg-red-50 font-semibold"
                >
                  {t("common.delete")}
                </button>
                <button
                  onClick={() => toggleMessageStatus(selectedMessage.id, selectedMessage.status)}
                  className={`px-4 py-2 border rounded-xl font-semibold flex items-center gap-1.5 transition-all ${
                    selectedMessage.status === "READ"
                      ? "text-slate-500 border-slate-200 dark:border-slate-800"
                      : "text-emerald-600 border-emerald-200"
                  }`}
                >
                  <CheckCircle size={14} />
                  {selectedMessage.status === "READ" ? t("messages.markUnread") : t("messages.markRead")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
