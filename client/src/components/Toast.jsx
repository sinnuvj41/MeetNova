import { useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  X
} from "lucide-react";

export default function Toast({
  message,
  type = "success", // success | error | warning
  duration = 3000,
  onClose
}) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case "error":
        return <XCircle size={20} />;
      case "warning":
        return <AlertTriangle size={20} />;
      default:
        return <CheckCircle size={20} />;
    }
  };

  return (
    <div
      className={`toast toast-${type}`}
      role="alert"
      aria-live="assertive"
    >
      {getIcon()}

      <span>{message}</span>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}