import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Flag, MapPin, Settings, UserCheck, UserPlus } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/PostCard';
import ReportModal from '../components/ReportModal';
import TelemetryBar from '../components/TelemetryBar';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const userData = await apiFetch(`/users/${username}`);
      setProfile(userData.user);
      const postsData = await apiFetch(`/posts?authorId=${userData.user._id}&limit=20`);
      setPosts(postsData.posts || []);
    } catch (err) {
      showToast(err.message, 'error');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [username, showToast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFollow = async () => {
    try {
      const data = await apiFetch(`/users/${profile._id}/follow`, { method: 'POST' });
      setProfile((prev) => ({
        ...prev,
        isFollowing: data.following,
        followersCount: data.followersCount,
      }));
      showToast(
        data.following ? `Following @${profile.username}` : `Unfollowed @${profile.username}`,
        'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="pt-24 max-w-4xl mx-auto px-4">
        <div className="h-60 bg-[#F2F2F2] animate-pulse border border-black/15" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="pt-28 max-w-2xl mx-auto px-4 text-center space-y-4">
        <h1 className="font-display font-bold text-3xl uppercase">PROFILE NOT FOUND</h1>
        <Link to="/feed" className="inline-block px-5 py-2.5 bg-black text-white font-mono text-xs uppercase">
          ← BACK TO FEED
        </Link>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === profile._id;

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={`NODE // @${profile.username.toUpperCase()}`}
        status={profile.role === 'admin' ? 'ROLE: MODERATOR / ADMIN' : 'ROLE: REGISTERED CREATOR'}
        rightMetric={`${profile.postsCount || posts.length} TRANSMISSIONS`}
      />

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Profile Header Card */}
        <div className="bg-[#000000] text-white border border-[#0A0A0A] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              {profile.avatarUrl ? (
                <img
                  src={resolveMediaUrl(profile.avatarUrl)}
                  alt={profile.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover border-2 border-[#00FF85] shrink-0"
                />
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#1C1C1C] border-2 border-white/30 flex items-center justify-center font-display text-2xl font-bold shrink-0">
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight">
                    {profile.name}
                  </h1>
                  {profile.role === 'admin' && (
                    <span className="px-2 py-0.5 bg-[#F5005C] text-white font-mono text-[10px] uppercase font-bold">
                      MODERATOR
                    </span>
                  )}
                </div>
                <p className="font-mono text-xs text-[#00FF85] mt-0.5">@{profile.username}</p>

                {profile.location && (
                  <p className="font-mono text-[11px] text-white/60 mt-2 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{profile.location}</span>
                  </p>
                )}

                {profile.bio && (
                  <p className="text-sm text-white/85 mt-3 max-w-xl leading-relaxed">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isOwnProfile ? (
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-2 px-4 py-2 border border-white/30 font-mono text-xs uppercase hover:border-[#00FF85] hover:text-[#00FF85]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>EDIT PROFILE</span>
                </Link>
              ) : (
                currentUser && (
                  <>
                    <button
                      type="button"
                      onClick={handleFollow}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase transition ${
                        profile.isFollowing
                          ? 'bg-[#1C1C1C] text-[#00FF85] border border-[#00FF85]'
                          : 'bg-[#00FF85] text-black hover:bg-white'
                      }`}
                    >
                      {profile.isFollowing ? (
                        <>
                          <UserCheck className="w-4 h-4" /> FOLLOWING
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" /> FOLLOW
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      className="p-2.5 border border-white/25 text-white/70 hover:text-[#F5005C] hover:border-[#F5005C]"
                      title="Report user"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </>
                )
              )}
            </div>
          </div>

          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <div className="mt-5 pt-5 border-t border-white/15 flex flex-wrap gap-2">
              {profile.interests.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-[#1C1C1C] border border-white/15 font-mono text-[10px] uppercase text-white/80"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Stats Strip */}
          <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap gap-6 font-mono text-xs uppercase">
            <Link
              to={`/profile/${profile.username}/connections?tab=followers`}
              className="hover:text-[#00FF85]"
            >
              <strong className="text-white">{profile.followersCount}</strong>{' '}
              <span className="text-white/60">FOLLOWERS</span>
            </Link>
            <Link
              to={`/profile/${profile.username}/connections?tab=following`}
              className="hover:text-[#00FF85]"
            >
              <strong className="text-white">{profile.followingCount}</strong>{' '}
              <span className="text-white/60">FOLLOWING</span>
            </Link>
            <div>
              <strong className="text-white">{posts.length}</strong>{' '}
              <span className="text-white/60">POSTS</span>
            </div>
          </div>
        </div>

        {/* User Posts */}
        <div className="space-y-4">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0A0A0A]">
            [ SIGNAL ARCHIVE // @{profile.username} ]
          </h2>
          {posts.length === 0 ? (
            <div className="border border-black/20 p-8 text-center font-mono text-xs text-[#6B7075]">
              NO SIGNALS TRANSMITTED YET.
            </div>
          ) : (
            posts.map((post) => (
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
            ))
          )}
        </div>
      </div>

      <ReportModal
        open={reportOpen}
        targetType="user"
        targetId={profile._id}
        targetLabel={`@${profile.username} (${profile.name})`}
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}
