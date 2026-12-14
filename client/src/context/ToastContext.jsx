import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const borderColor =
            t.type === 'error'
              ? 'border-[#F5005C]'
              : t.type === 'success'
              ? 'border-[#00FF85]'
              : 'border-white/25';
          const tag =
            t.type === 'error' ? '[ ERR ]' : t.type === 'success' ? '[ OK ]' : '[ SYS ]';
          const tagColor =
            t.type === 'error'
              ? 'text-[#F5005C]'
              : t.type === 'success'
              ? 'text-[#00FF85]'
              : 'text-white/75';

          return (
            <div
              key={t.id}
              onClick={() => dismissToast(t.id)}
              className={`pointer-events-auto cursor-pointer liquid-glass-dark text-white px-4 py-3 border ${borderColor} shadow-xl flex items-start gap-3`}
            >
              <span className={`font-mono text-[11px] font-bold shrink-0 ${tagColor}`}>
                {tag}
              </span>
              <span className="font-mono text-xs leading-relaxed text-white/95">
                {t.message}
              </span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
