import React, { useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ICONS = {
  success: <CheckCircle2 className="text-emerald-500" size={18} />,
  error: <XCircle className="text-red-500" size={18} />,
  warning: <AlertTriangle className="text-amber-500" size={18} />,
  info: <Info className="text-blue-500" size={18} />,
};

const BAR_COLORS = {
  success: "bg-emerald-500",
  error: "bg-red-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
};

const ToastItem = ({ id, type = "info", message, duration = 4000, onClose }) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const enterTimer = setTimeout(() => setVisible(true), 10);
    // Auto-close
    const closeTimer = setTimeout(() => close(), duration);
    return () => {
      clearTimeout(enterTimer);
      clearTimeout(closeTimer);
    };
  }, []);

  const close = () => {
    setExiting(true);
    setTimeout(() => onClose(id), 350);
  };

  return (
    <div
      className={`relative flex items-start gap-3 min-w-[280px] max-w-sm w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden px-4 py-3 transition-all duration-350 ease-out ${
        visible && !exiting
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-4 scale-95"
      }`}
      style={{ transitionDuration: "350ms" }}
    >
      {/* Progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 ${BAR_COLORS[type]} rounded-full`}
        style={{
          animation: `shrink ${duration}ms linear forwards`,
        }}
      />

      {/* Icon */}
      <div className="mt-0.5 shrink-0">{ICONS[type]}</div>

      {/* Message */}
      <p className="flex-1 text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug pr-2">
        {message}
      </p>

      {/* Close button */}
      <button
        onClick={close}
        className="shrink-0 mt-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
      >
        <X size={15} />
      </button>

      {/* Keyframe injection */}
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

// ─── Container ───────────────────────────────────────────────────────────────
const ToastContainer = ({ toasts, onClose }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem {...toast} onClose={onClose} />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
