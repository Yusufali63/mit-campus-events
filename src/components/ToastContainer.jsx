import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} color="#4ade80" />;
      case 'error':
        return <AlertCircle size={18} color="#f87171" />;
      case 'warning':
        return <AlertTriangle size={18} color="#fbbf24" />;
      default:
        return <Info size={18} color="#a78bfa" />;
    }
  };

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {getIcon(toast.type)}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              display: 'flex',
              padding: 2,
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
