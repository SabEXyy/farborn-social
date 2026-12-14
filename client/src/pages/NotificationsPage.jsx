import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TelemetryBar from '../components/TelemetryBar';

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [setUnreadNotifications, showToast]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const toggleRead = async (n) => {
    try {
      const nextRead = !n.readAt;
      const data = await apiFetch(`/notifications/${n._id}/read`, {
        method: 'PATCH',
        body: { read: nextRead },
      });
      setNotifications((prev) =>
        prev.map((item) => (item._id === n._id ? data.notification : item))
      );
      setUnreadNotifications(data.unreadCount);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
      );
      setUnreadNotifications(0);
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const getTargetLink = (n) => {
    if (n.entityType === 'post') return `/posts/${n.entityId}`;
    if (n.entityType === 'user') return `/profile/${n.actorId?.username || n.entityId}`;
    if (n.entityType === 'community') return `/communities/${n.entityId}`;
    return '/feed';
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel="ALERTS // LOGS"
        status="INTERACTION & COMMUNITY ACTIVITY"
        rightMetric={`${notifications.filter((n) => !n.readAt).length} UNREAD`}
      />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A0A0A] pb-3">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#2C3E2D]" />
            <h1 className="font-display font-bold text-2xl sm:text-3xl uppercase">
              NOTIFICATIONS
            </h1>
          </div>
          {notifications.some((n) => !n.readAt) && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-[#00FF85] font-mono text-xs uppercase hover:bg-[#2C3E2D] hover:text-white transition"
            >
              <CheckCheck className="w-4 h-4" />
              <span>MARK ALL READ</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="h-40 bg-[#F2F2F2] animate-pulse border border-black/15" />
        ) : notifications.length === 0 ? (
          <div className="border border-black/20 bg-[#FCFFF9] p-10 text-center font-mono text-xs text-[#6B7075]">
            NO NOTIFICATIONS LOGGED YET.
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  n.readAt
                    ? 'bg-[#FCFFF9] border-black/15 text-[#6B7075]'
                    : 'bg-[#FCFFF9] border-2 border-[#0A0A0A] text-[#0A0A0A]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.readAt && <span className="w-2 h-2 bg-[#00FF85] inline-block" />}
                    <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#F2F2F2] text-[#0A0A0A]">
                      {n.type}
                    </span>
                    <span className="font-mono text-[10px] text-[#6B7075]">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <Link
                    to={getTargetLink(n)}
                    className="block text-sm font-medium hover:underline text-[#0A0A0A]"
                  >
                    {n.message}
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => toggleRead(n)}
                  className="px-3 py-1.5 border border-black/20 font-mono text-[10px] uppercase hover:border-black shrink-0"
                >
                  {n.readAt ? 'MARK UNREAD' : 'MARK READ'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
