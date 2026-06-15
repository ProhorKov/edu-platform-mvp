import { CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../services/appContext';

export function Toast() {
  const { toast, setToast } = useApp();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast, setToast]);

  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={18} />
      <span>{toast}</span>
      <button onClick={() => setToast(null)} aria-label="Закрыть уведомление">
        <X size={16} />
      </button>
    </div>
  );
}
