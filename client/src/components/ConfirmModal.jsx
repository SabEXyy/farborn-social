import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title = 'CONFIRM ACTION',
  message,
  confirmLabel = 'CONFIRM DELETE',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#FCFFF9] border-2 border-[#0A0A0A] shadow-2xl">
        <div
          className={`px-5 py-3 flex items-center justify-between border-b border-[#0A0A0A] ${
            danger ? 'bg-[#F5005C] text-white' : 'bg-[#000000] text-white'
          }`}
        >
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase font-bold">
            <AlertTriangle className="w-4 h-4" />
            <span>[ {title} ]</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="hover:opacity-75 transition"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm text-[#1A1A1A] leading-relaxed">{message}</p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 border border-[#0A0A0A] font-mono text-xs uppercase tracking-wider hover:bg-[#F2F2F2] transition"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-wider text-white transition btn-press ${
                danger ? 'bg-[#F5005C] hover:bg-black' : 'bg-[#2C3E2D] hover:bg-black'
              } disabled:opacity-50`}
            >
              {loading ? 'PROCESSING...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
