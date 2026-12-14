import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Shield, Users } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import TelemetryBar from '../components/TelemetryBar';

export default function CommunityDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [community, setCommunity] = useState(null);
  const [members, setMembers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('feed');
  const [loading, setLoading] = useState(true);

  const loadCommunity = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/communities/${slug}`);
      setCommunity(data.community);
      setMembers(data.members || []);
      const postsData = await apiFetch(`/posts?communityId=${data.community._id}&limit=20`);
      setPosts(postsData.posts || []);
    } catch (err) {
      showToast(err.message, 'error');
      setCommunity(null);
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    loadCommunity();
  }, [loadCommunity]);

  const handleJoinToggle = async () => {
    try {
      const data = await apiFetch(`/communities/${community._id}/join`, { method: 'POST' });
      setCommunity((prev) => ({
        ...prev,
        isMember: data.joined,
        membersCount: data.membersCount,
      }));
      loadCommunity();
      showToast(data.joined ? `Joined /${community.slug}` : `Left /${community.slug}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="pt-24 max-w-5xl mx-auto px-4">
        <div className="h-56 bg-[#F2F2F2] animate-pulse border border-black/15" />
      </div>
    );
  }

  if (!community) {
    return (
      <div className="pt-28 max-w-2xl mx-auto px-4 text-center space-y-4">
        <h1 className="font-display font-bold text-3xl uppercase">CHANNEL NOT FOUND</h1>
        <Link to="/communities" className="inline-block px-5 py-2.5 bg-black text-white font-mono text-xs uppercase">
          ← ALL COMMUNITIES
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={`CHANNEL // /${community.slug.toUpperCase()}`}
        status={`TOPIC: ${community.topic}`}
        rightMetric={`${community.membersCount} MEMBERS`}
      />

      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          to="/communities"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#6B7075] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ALL COMMUNITIES</span>
        </Link>

        {/* Community Banner */}
        <div
          className="p-6 sm:p-8 border border-[#0A0A0A]"
          style={{
            backgroundColor: community.accentColor || '#000000',
            color: community.accentColor === '#00FF85' ? '#000000' : '#FFFFFF',
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">
                /{community.slug} • {community.topic}
              </span>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl uppercase tracking-tight mt-1">
                {community.name}
              </h1>
              <p className="text-sm opacity-90 mt-2 max-w-2xl leading-relaxed">
                {community.description}
              </p>
            </div>

            {user && community.memberRole !== 'owner' && (
              <button
                type="button"
                onClick={handleJoinToggle}
                className="px-6 py-3 bg-[#FCFFF9] text-[#0A0A0A] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#00FF85] transition shrink-0"
              >
                {community.isMember ? 'LEAVE CHANNEL' : '+ JOIN COMMUNITY'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Feed & Members */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex gap-2 border-b border-[#0A0A0A] pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('feed')}
                className={`px-4 py-2 font-mono text-xs uppercase border ${
                  activeTab === 'feed'
                    ? 'bg-black text-[#00FF85] border-black'
                    : 'bg-[#FCFFF9] border-black/20'
                }`}
              >
                CHANNEL FEED ({posts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('members')}
                className={`px-4 py-2 font-mono text-xs uppercase border flex items-center gap-1.5 ${
                  activeTab === 'members'
                    ? 'bg-black text-[#00FF85] border-black'
                    : 'bg-[#FCFFF9] border-black/20'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>MEMBERS ({members.length})</span>
              </button>
            </div>

            {activeTab === 'feed' ? (
              <>
                {user && community.isMember ? (
                  <PostComposer
                    defaultCommunityId={community._id}
                    submitLabel={`POST TO /${community.slug.toUpperCase()}`}
                    onSuccess={(newPost) => setPosts((prev) => [newPost, ...prev])}
                  />
                ) : user ? (
                  <div className="border border-black/20 bg-[#F2F2F2] p-4 font-mono text-xs flex items-center justify-between">
                    <span>JOIN THIS COMMUNITY TO PUBLISH POSTS INSIDE THIS CHANNEL.</span>
                    <button
                      type="button"
                      onClick={handleJoinToggle}
                      className="px-4 py-1.5 bg-black text-[#00FF85] uppercase"
                    >
                      JOIN NOW
                    </button>
                  </div>
                ) : null}

                {posts.length === 0 ? (
                  <div className="border border-black/20 p-8 text-center font-mono text-xs text-[#6B7075]">
                    NO POSTS IN THIS COMMUNITY YET.
                  </div>
                ) : (
                  posts.map((p) => (
                    <PostCard
                      key={p._id}
                      post={p}
                      onUpdated={(u) =>
                        setPosts((prev) => prev.map((item) => (item._id === u._id ? u : item)))
                      }
                      onDeleted={(id) => setPosts((prev) => prev.filter((item) => item._id !== id))}
                    />
                  ))
                )}
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {members.map((m) => (
                  <Link
                    key={m._id}
                    to={`/profile/${m.username}`}
                    className="border border-[#0A0A0A] bg-[#FCFFF9] p-4 flex items-center justify-between gap-3 hover:border-[#2C3E2D]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {m.avatarUrl ? (
                        <img
                          src={resolveMediaUrl(m.avatarUrl)}
                          alt={m.name}
                          className="w-10 h-10 object-cover border border-black/15"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-black text-white font-mono text-xs flex items-center justify-center">
                          {m.name.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">{m.name}</p>
                        <p className="font-mono text-[10px] text-[#6B7075] truncate">
                          @{m.username}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 bg-[#F2F2F2] font-mono text-[9px] uppercase">
                      {m.communityRole}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Community Rules */}
          <aside className="lg:col-span-4">
            <div className="border border-[#0A0A0A] bg-[#FCFFF9] p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-black/10 pb-3">
                <Shield className="w-4 h-4 text-[#2C3E2D]" />
                <h2 className="font-mono text-xs font-bold uppercase">[ CHANNEL RULES ]</h2>
              </div>
              <ol className="space-y-3 text-sm text-[#1A1A1A]">
                {(community.rules || []).map((rule, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#2C3E2D]">
                      0{idx + 1}.
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
