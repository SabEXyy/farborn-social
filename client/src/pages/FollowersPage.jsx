import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import TelemetryBar from '../components/TelemetryBar';

export default function FollowersPage() {
  const { username } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'following' ? 'following' : 'followers';

  const [tab, setTab] = useState(initialTab);
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/users/${username}`)
      .then(async (u) => {
        setProfile(u.user);
        const list = await apiFetch(`/users/${u.user._id}/${tab}`);
        setUsers(list.users || []);
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, [username, tab]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={`GRAPH // @${username.toUpperCase()}`}
        status={tab === 'followers' ? 'INBOUND FOLLOWERS' : 'OUTBOUND FOLLOWING'}
        rightMetric={`${users.length} NODES`}
      />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <Link
          to={`/profile/${username}`}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#6B7075] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO @{username}</span>
        </Link>

        <div className="flex gap-2 border-b border-[#0A0A0A] pb-3">
          <button
            type="button"
            onClick={() => switchTab('followers')}
            className={`px-4 py-2 font-mono text-xs uppercase border ${
              tab === 'followers'
                ? 'bg-black text-[#00FF85] border-black'
                : 'bg-[#FCFFF9] border-black/20'
            }`}
          >
            FOLLOWERS ({profile?.followersCount ?? 0})
          </button>
          <button
            type="button"
            onClick={() => switchTab('following')}
            className={`px-4 py-2 font-mono text-xs uppercase border ${
              tab === 'following'
                ? 'bg-black text-[#00FF85] border-black'
                : 'bg-[#FCFFF9] border-black/20'
            }`}
          >
            FOLLOWING ({profile?.followingCount ?? 0})
          </button>
        </div>

        {loading ? (
          <div className="h-40 bg-[#F2F2F2] animate-pulse border border-black/15" />
        ) : users.length === 0 ? (
          <div className="border border-black/20 p-8 text-center font-mono text-xs text-[#6B7075]">
            NO CONNECTIONS IN THIS LIST YET.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {users.map((u) => (
              <Link
                key={u._id}
                to={`/profile/${u.username}`}
                className="border border-[#0A0A0A] bg-[#FCFFF9] p-4 flex items-center gap-3.5 hover:border-[#2C3E2D]"
              >
                {u.avatarUrl ? (
                  <img
                    src={resolveMediaUrl(u.avatarUrl)}
                    alt={u.name}
                    className="w-12 h-12 object-cover border border-black/20 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 bg-black text-white font-mono text-xs flex items-center justify-center shrink-0">
                    {u.name.slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{u.name}</p>
                  <p className="font-mono text-[11px] text-[#6B7075] truncate">@{u.username}</p>
                  {u.bio && <p className="text-xs text-[#1A1A1A] truncate mt-1">{u.bio}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
