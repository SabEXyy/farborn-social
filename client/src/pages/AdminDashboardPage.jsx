import { useCallback, useEffect, useState } from 'react';
import { Ban, CheckCircle2, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useToast } from '../context/ToastContext';
import TelemetryBar from '../components/TelemetryBar';
import ConfirmModal from '../components/ConfirmModal';

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newWord, setNewWord] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [processing, setProcessing] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/admin/overview');
      setData(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleReportAction = async (reportId, action) => {
    setProcessing(true);
    try {
      await apiFetch(`/admin/reports/${reportId}`, {
        method: 'PATCH',
        body: { action },
      });
      showToast(`Report action "${action}" applied.`, 'success');
      setConfirmAction(null);
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleSuspend = async (targetUser) => {
    setProcessing(true);
    try {
      const res = await apiFetch(`/admin/users/${targetUser._id}/suspend`, {
        method: 'PATCH',
        body: { suspend: !targetUser.isSuspended },
      });
      showToast(res.message, 'info');
      setConfirmAction(null);
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleAddWord = async (e) => {
    e.preventDefault();
    if (!newWord.trim()) return;
    try {
      await apiFetch('/admin/blocked-words', {
        method: 'POST',
        body: { word: newWord.trim() },
      });
      setNewWord('');
      showToast('Blocked keyword added.', 'success');
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRemoveWord = async (id) => {
    try {
      await apiFetch(`/admin/blocked-words/${id}`, { method: 'DELETE' });
      showToast('Keyword removed.', 'info');
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="pt-24 max-w-6xl mx-auto px-4">
        <div className="h-64 bg-[#F2F2F2] animate-pulse border border-black/15" />
      </div>
    );
  }

  const stats = data?.stats || {};
  const reports = data?.reports || [];
  const users = data?.users || [];
  const blockedWords = data?.blockedWords || [];

  return (
    <div className="pt-20">
      <TelemetryBar
        dark
        channel="ADMIN // MODERATION CONSOLE"
        status="ROLE-PROTECTED GOVERNANCE LAYER"
        rightMetric={`${stats.pendingReportsCount || 0} PENDING REPORTS`}
      />

      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-7 h-7 text-[#F5005C]" />
          <div>
            <h1 className="font-display font-bold text-3xl uppercase">MODERATOR DASHBOARD</h1>
            <p className="font-mono text-xs text-[#6B7075]">
              Review abuse reports, remove policy-violating content, suspend accounts, and manage
              blocked keywords.
            </p>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'TOTAL USERS', val: stats.usersCount, accent: '#000000' },
            { label: 'ACTIVE POSTS', val: stats.postsCount, accent: '#2C3E2D' },
            { label: 'COMMUNITIES', val: stats.communitiesCount, accent: '#000000' },
            { label: 'PENDING REPORTS', val: stats.pendingReportsCount, accent: '#F5005C' },
            { label: 'SUSPENDED', val: stats.suspendedUsersCount, accent: '#F5005C' },
          ].map((item) => (
            <div
              key={item.label}
              className="border border-[#0A0A0A] bg-[#FCFFF9] p-4"
            >
              <p className="font-mono text-[10px] uppercase text-[#6B7075]">{item.label}</p>
              <p
                className="font-display font-extrabold text-3xl mt-1"
                style={{ color: item.accent }}
              >
                {item.val ?? 0}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Reports Queue */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider">
              [ REPORTS TRIAGE QUEUE ({reports.length}) ]
            </h2>

            {reports.length === 0 ? (
              <div className="border border-black/20 p-8 text-center font-mono text-xs text-[#6B7075]">
                NO REPORTS IN QUEUE.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div
                    key={r._id}
                    className={`border p-4 bg-[#FCFFF9] space-y-3 ${
                      r.status === 'pending' ? 'border-2 border-[#F5005C]' : 'border-black/20 opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
                        <span
                          className={`px-2 py-0.5 font-bold ${
                            r.status === 'pending'
                              ? 'bg-[#F5005C] text-white'
                              : 'bg-black text-[#00FF85]'
                          }`}
                        >
                          {r.status}
                        </span>
                        <span className="px-2 py-0.5 bg-[#F2F2F2]">
                          {r.targetType} // {r.reason}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-[#6B7075]">
                        BY @{r.reporterId?.username}
                      </span>
                    </div>

                    {r.details && (
                      <p className="text-xs text-[#1A1A1A] bg-[#F2F2F2] p-2.5 border border-black/10">
                        {r.details}
                      </p>
                    )}

                    {r.targetPreview && (
                      <div className="font-mono text-[11px] text-[#6B7075] border-l-2 border-black pl-3">
                        TARGET:{' '}
                        {r.targetPreview.title ||
                          r.targetPreview.text?.slice(0, 90) ||
                          r.targetPreview.body?.slice(0, 90) ||
                          `@${r.targetPreview.username}`}
                      </div>
                    )}

                    {r.status === 'pending' ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleReportAction(r._id, 'dismiss')}
                          className="px-3 py-1.5 border border-black font-mono text-[10px] uppercase hover:bg-[#F2F2F2]"
                        >
                          DISMISS
                        </button>
                        {r.targetType !== 'user' && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: 'REMOVE CONTENT',
                                message: 'Remove the reported post/comment from public feeds?',
                                confirmLabel: 'REMOVE CONTENT',
                                run: () => handleReportAction(r._id, 'remove_content'),
                              })
                            }
                            className="px-3 py-1.5 bg-black text-white font-mono text-[10px] uppercase hover:bg-[#2C3E2D]"
                          >
                            REMOVE CONTENT
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: 'SUSPEND ACCOUNT',
                              message:
                                'Suspend the reported author account and remove offending content?',
                              confirmLabel: 'SUSPEND ACCOUNT',
                              run: () => handleReportAction(r._id, 'suspend_user'),
                            })
                          }
                          className="px-3 py-1.5 bg-[#F5005C] text-white font-mono text-[10px] uppercase hover:bg-black"
                        >
                          SUSPEND USER
                        </button>
                      </div>
                    ) : (
                      <p className="font-mono text-[10px] text-[#2C3E2D]">
                        RESOLUTION: {r.actionTaken}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Blocked Words + Users */}
          <div className="lg:col-span-5 space-y-6">
            {/* Blocked Words */}
            <div className="border border-[#0A0A0A] bg-[#000000] text-white p-5 space-y-4">
              <h2 className="font-mono text-xs font-bold uppercase text-[#00FF85]">
                [ BLOCKED-WORD & SPAM FILTER ]
              </h2>
              <form onSubmit={handleAddWord} className="flex gap-2">
                <input
                  type="text"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="ADD RESTRICTED TERM..."
                  className="flex-1 px-3 py-2 bg-[#141414] border border-white/25 font-mono text-xs text-white outline-none focus:border-[#00FF85]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  ADD
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {blockedWords.map((w) => (
                  <span
                    key={w._id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1C1C1C] border border-white/20 font-mono text-[11px]"
                  >
                    <span>{w.word}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveWord(w._id)}
                      className="text-[#F5005C] hover:text-white"
                      aria-label={`Remove ${w.word}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Account Moderation List */}
            <div className="border border-[#0A0A0A] bg-[#FCFFF9] p-5 space-y-3">
              <h2 className="font-mono text-xs font-bold uppercase">
                [ USER ACCOUNTS ({users.length}) ]
              </h2>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {users.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between gap-2 p-2.5 border border-black/15"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {u.name}{' '}
                        <span className="font-mono text-[10px] text-[#6B7075]">
                          @{u.username}
                        </span>
                      </p>
                      <p className="font-mono text-[10px] uppercase">
                        ROLE: {u.role} •{' '}
                        <span className={u.isSuspended ? 'text-[#F5005C]' : 'text-[#2C3E2D]'}>
                          {u.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                        </span>
                      </p>
                    </div>

                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: u.isSuspended ? 'REINSTATE USER' : 'SUSPEND USER',
                            message: u.isSuspended
                              ? `Restore access for @${u.username}?`
                              : `Suspend @${u.username} from logging in or posting?`,
                            confirmLabel: u.isSuspended ? 'REINSTATE' : 'SUSPEND',
                            danger: !u.isSuspended,
                            run: () => handleToggleSuspend(u),
                          })
                        }
                        className={`px-2.5 py-1 font-mono text-[10px] uppercase border inline-flex items-center gap-1 shrink-0 ${
                          u.isSuspended
                            ? 'border-[#2C3E2D] text-[#2C3E2D] hover:bg-[#2C3E2D] hover:text-white'
                            : 'border-[#F5005C] text-[#F5005C] hover:bg-[#F5005C] hover:text-white'
                        }`}
                      >
                        {u.isSuspended ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> RESTORE
                          </>
                        ) : (
                          <>
                            <Ban className="w-3 h-3" /> SUSPEND
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel={confirmAction?.confirmLabel}
        danger={confirmAction?.danger !== false}
        loading={processing}
        onConfirm={() => confirmAction?.run()}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
