import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";
import { useApp } from "../context/AppContext";

export default function ConfirmDialog() {
  const { confirmState, resolveConfirm } = useApp();

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") resolveConfirm(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmState, resolveConfirm]);

  if (!confirmState) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={() => resolveConfirm(false)}
    >
      <div className="modal-card confirm-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={() => resolveConfirm(false)}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>
        <div className={`confirm-icon ${confirmState.tone}`}>
          <AlertTriangle size={22} />
        </div>
        <h3 id="confirm-title">{confirmState.title}</h3>
        <p>{confirmState.message}</p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-light"
            onClick={() => resolveConfirm(false)}
          >
            {confirmState.cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${confirmState.tone === "danger" ? "btn-danger" : "btn-primary"}`}
            onClick={() => resolveConfirm(true)}
          >
            {confirmState.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
