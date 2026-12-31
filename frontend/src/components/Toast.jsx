import { useEffect } from 'react';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast?.text) return;
    const timer = setTimeout(onDismiss, 4200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast?.text) return null;

  return (
    <div
      className={`toast ${toast.isError ? 'err' : 'ok'}`}
      role={toast.isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      <span className="toast-dot" aria-hidden="true" />
      <span className="toast-text">{toast.text}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        &times;
      </button>
    </div>
  );
}
