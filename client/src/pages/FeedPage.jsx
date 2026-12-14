import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Flame, Radio, UserPlus, UserCheck } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import TelemetryBar from '../components/TelemetryBar';

export default function FeedPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState(user ? 'following' : 'latest');
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [communities, setCommunities] = useState([]);
  const [creators, setCreators] = useState([]);

  const fetchFeed = useCallback(
    async (pageNum = 1, append = false) => {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const data = await apiFetch(`/posts?tab=${tab}&page=${pageNum}&limit=6`);
        setPosts((prev) => (append ? [...prev, ...(data.posts || [])] : data.posts || []));
        setPage(pageNum);
        setHasMore(Boolean(data.pagination?.hasMore));
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [tab, showToast]
  );

  useEffect(() => {
    fetchFeed(1, false);
  }, [fetchFeed]);

  useEffect(() => {
    apiFetch('/communities')
      .then((d) => setCommunities((d.communities || []).slice(0, 5)))
      .catch(() => {});
    apiFetch('/users/search?limit=5')
      .then((d) => {
        const filtered = (d.users || []).filter((u) => !user || u._id !== user._id);
        setCreators(filtered.slice(0, 4));
      })
      .catch(() => {});
  }, [user]);

  const handleToggleFollow = async (targetUser) => {
    try {
      const data = await apiFetch(`/users/${targetUser._id}/follow`, { method: 'POST' });
      setCreators((prev) =>
        prev.map((c) => (c._id === targetUser._id ? { ...c, isFollowing: data.following } : c))
      );
      showToast(
        data.following ? `Following @${targetUser.username}` : `Unfollowed @${targetUser.username}`,
        'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={`FEED // ${tab.toUpperCase()}`}
        status={user ? `AUTHENTICATED AS @${user.username}` : 'PUBLIC GUEST STREAM'}
        rightMetric={`${posts.length} SIGNALS LOADED`}
      />

      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Feed Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Feed Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A0A0A] pb-3">
            <div className="flex items-center gap-2">
              {user && (
                <button
                  type="button"
                  onClick={() => setTab('following')}
                  className={`px-4 py-2 font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 border ${
                    tab === 'following'
                      ? 'bg-[#000000] text-[#00FF85] border-[#000000]'
                      : 'bg-[#FCFFF9] text-[#1A1A1A] border-black/20 hover:border-black'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>FOLLOWING</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab('latest')}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 border ${
                  tab === 'latest'
                    ? 'bg-[#000000] text-[#00FF85] border-[#000000]'
                    : 'bg-[#FCFFF9] text-[#1A1A1A] border-black/20 hover:border-black'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>LATEST</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('discover')}
                className={`px-4 py-2 font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 border ${
                  tab === 'discover'
                    ? 'bg-[#000000] text-[#00FF85] border-[#000000]'
                    : 'bg-[#FCFFF9] text-[#1A1A1A] border-black/20 hover:border-black'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>POPULAR</span>
              </button>
            </div>

            <Link
              to="/discover"
              className="font-mono text-[11px] uppercase text-[#6B7075] hover:text-[#0A0A0A]"
            >
              [ SEARCH NETWORK → ]
            </Link>
          </div>

          {/* Inline Composer */}
          {user ? (
            <PostComposer
              onSuccess={(newPost) => setPosts((prev) => [newPost, ...prev])}
            />
          ) : (
            <div className="bg-[#000000] text-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#00FF85] uppercase">
                  [ READ-ONLY VISITOR MODE ]
                </p>
                <p className="text-sm text-white/80 mt-1">
                  Sign in to publish posts, join communities, like, comment, and bookmark signals.
                </p>
              </div>
              <Link
                to="/login"
                className="px-5 py-2.5 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase"
              >
                LOGIN / DEMO
              </Link>
            </div>
          )}

          {/* Posts List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 bg-[#F2F2F2] border border-black/15 animate-pulse p-5"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="border border-[#0A0A0A] bg-[#FCFFF9] p-10 text-center space-y-3">
              <p className="font-mono text-xs uppercase text-[#6B7075]">
                [ NO SIGNALS DETECTED IN THIS CHANNEL ]
              </p>
              <p className="text-sm text-[#1A1A1A]">
                {tab === 'following'
                  ? 'Follow creators or join communities to populate your personal feed, or switch to LATEST.'
                  : 'Be the first to transmit a signal here.'}
              </p>
              {tab === 'following' && (
                <button
                  type="button"
                  onClick={() => setTab('latest')}
                  className="px-4 py-2 bg-black text-white font-mono text-xs uppercase"
                >
                  SWITCH TO LATEST FEED
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onUpdated={(updated) =>
                    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
                  }
                  onDeleted={(deletedId) =>
                    setPosts((prev) => prev.filter((p) => p._id !== deletedId))
                  }
                />
              ))}

              {hasMore && (
                <button
                  type="button"
                  onClick={() => fetchFeed(page + 1, true)}
                  disabled={loadingMore}
                  className="w-full py-3.5 border border-[#0A0A0A] bg-[#FCFFF9] font-mono text-xs uppercase tracking-widest hover:bg-black hover:text-[#00FF85] transition"
                >
                  {loadingMore ? 'LOADING MORE SIGNALS...' : '[ LOAD MORE SIGNALS ]'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Communities Widget */}
          <div className="border border-[#0A0A0A] bg-[#FCFFF9] p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/10">
              <span className="font-mono text-xs font-bold uppercase">[ TOPIC CHANNELS ]</span>
              <Link to="/communities" className="font-mono text-[10px] uppercase text-[#2C3E2D] hover:underline">
                ALL →
              </Link>
            </div>
            <div className="space-y-3">
              {communities.map((c) => (
                <Link
                  key={c._id}
                  to={`/communities/${c.slug}`}
                  className="flex items-center justify-between p-2.5 border border-black/10 hover:border-black transition"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#0A0A0A]">{c.name}</p>
                    <p className="font-mono text-[10px] text-[#6B7075] uppercase">
                      /{c.slug} • {c.membersCount} MEMBERS
                    </p>
                  </div>
                  <span
                    className="w-3 h-3 shrink-0"
                    style={{ backgroundColor: c.accentColor || '#2C3E2D' }}
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Suggested Creators */}
          <div className="border border-[#0A0A0A] bg-[#000000] text-white p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/15">
              <span className="font-mono text-xs font-bold uppercase text-[#00FF85]">
                [ ACTIVE NODES ]
              </span>
              <Link to="/discover" className="font-mono text-[10px] uppercase text-white/60 hover:text-white">
                FIND MORE
              </Link>
            </div>

            <div className="space-y-3.5">
              {creators.map((c) => (
                <div key={c._id} className="flex items-center justify-between gap-2">
                  <Link to={`/profile/${c.username}`} className="flex items-center gap-2.5 min-w-0">
                    {c.avatarUrl ? (
                      <img
                        src={resolveMediaUrl(c.avatarUrl)}
                        alt={c.name}
                        className="w-8 h-8 object-cover border border-white/25 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-[#1C1C1C] font-mono text-[10px] flex items-center justify-center shrink-0">
                        {c.name.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{c.name}</p>
                      <p className="font-mono text-[10px] text-white/60 truncate">@{c.username}</p>
                    </div>
                  </Link>

                  {user && (
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(c)}
                      className={`px-2.5 py-1 font-mono text-[10px] uppercase border shrink-0 flex items-center gap-1 ${
                        c.isFollowing
                          ? 'border-[#00FF85] text-[#00FF85]'
                          : 'border-white/30 text-white hover:border-[#00FF85]'
                      }`}
                    >
                      {c.isFollowing ? (
                        <>
                          <UserCheck className="w-3 h-3" /> FOLLOWING
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" /> FOLLOW
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
