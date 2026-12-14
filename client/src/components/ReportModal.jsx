import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useToast } from '../context/ToastContext';

const REASONS = [
  { value: 'spam', label: 'SPAM / REPETITIVE LINKS' },
  { value: 'harassment', label: 'HARASSMENT / ABUSE' },
  { value: 'hate_speech', label: 'HATE SPEECH / DISCRIMINATION' },
  { value: 'misinformation', label: 'MISINFORMATION' },
  { value: 'inappropriate_media', label: 'INAPPROPRIATE MEDIA' },
  { value: 'other', label: 'OTHER PROTOCOL VIOLATION' },
];

export default function ReportModal({ open, targetType, targetId, targetLabel, onClose }) {
  const { showToast } = useToast();
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/reports', {
        method: 'POST',
        body: { targetType, targetId, reason, details },
      });
      showToast('Report submitted to moderation queue.', 'success');
      setDetails('');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#FCFFF9] border-2 border-[#0A0A0A]">
        <div className="bg-[#000000] text-white px-5 py-3 flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider flex items-center gap-2">
            <Flag className="w-3.5 h-3.5 text-[#F5005C]" />
            [ REPORT {targetType?.toUpperCase()} ]
          </span>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {targetLabel && (
            <div className="bg-[#F2F2F2] border border-black/15 px-3 py-2 font-mono text-xs text-[#1A1A1A] truncate">
              TARGET: {targetLabel}
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider mb-1.5 text-[#0A0A0A]">
              VIOLATION CATEGORY
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="farborn-input w-full px-3 py-2.5 bg-[#FCFFF9]"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider mb-1.5 text-[#0A0A0A]">
              ADDITIONAL CONTEXT (OPTIONAL)
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe the issue for moderator review..."
              className="farborn-input w-full px-3 py-2.5 resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#0A0A0A] font-mono text-xs uppercase hover:bg-[#F2F2F2]"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#F5005C] text-white font-mono text-xs uppercase tracking-wider hover:bg-black transition disabled:opacity-50"
            >
              {submitting ? 'SENDING...' : 'SUBMIT REPORT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
