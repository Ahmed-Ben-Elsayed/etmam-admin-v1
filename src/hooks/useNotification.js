import { useState, useCallback } from "react";
import useToast from "./useToast";

/**
 * useNotification - combines toast and confirm dialog
 * Returns: { toast, confirmDialog, confirm, setConfirmDialog }
 */
const useNotification = () => {
  const { toast } = useToast();
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "تأكيد",
    cancelText: "إلغاء",
    onConfirm: null,
    onCancel: null
  });

  const confirm = useCallback((title, message, onConfirm, onCancel, confirmText = "تأكيد", cancelText = "إلغاء") => {
    setConfirmDialog({
      open: true,
      title,
      message,
      confirmText,
      cancelText,
      onConfirm: () => {
        setConfirmDialog(prev => ({ ...prev, open: false }));
        onConfirm?.();
      },
      onCancel: () => {
        setConfirmDialog(prev => ({ ...prev, open: false }));
        onCancel?.();
      }
    });
  }, []);

  return { toast, confirmDialog, confirm, setConfirmDialog };
};

export default useNotification;
