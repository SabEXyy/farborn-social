import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import PostCard from '../components/PostCard';
import TelemetryBar from '../components/TelemetryBar';

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [tag, setTag] = useState(searchParams.get('tag') || '');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  const runSearch = async (qVal, tagVal) => {
    setLoading(true);
    try {
      const postParams = new URLSearchParams({ tab: 'discover', limit: '15' });
      if (qVal) postParams.set('q', qVal);
      if (tagVal) postParams.set('tag', tagVal);

      const [postData, userData, commData] = await Promise.all([
        apiFetch(`/posts?${postParams.toString()}`),
        apiFetch(`/users/search?q=${encodeURIComponent(qVal)}&limit=8`),
        apiFetch(`/communities?q=${encodeURIComponent(qVal)}`),
      ]);
      setPosts(postData.posts || []);
      setUsers(userData.users || []);
      setCommunities(commData.communities || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(searchParams.get('q') || '', searchParams.get('tag') || '');
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (query.trim()) next.q = query.trim();
    if (tag.trim()) next.tag = tag.trim().replace(/^#/, '');
    setSearchParams(next);
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel="SEARCH // DISCOVER"
        status="INDEXING USERS, POSTS & CHANNELS"
        rightMetric={`${posts.length} POSTS • ${users.length} NODES`}
      />

      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form
          onSubmit={handleSubmit}
          className="bg-[#FCFFF9] border-2 border-[#0A0A0A] p-4 flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 flex items-center gap-2 border border-black/25 px-3 bg-white">
            <Search className="w-4 h-4 text-[#6B7075]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search creators, keywords, or communities..."
              className="w-full py-2.5 font-mono text-xs outline-none bg-transparent"
            />
          </div>
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="FILTER TAG (E.G. BRUTALISM)"
            className="farborn-input px-3 py-2.5 sm:w-56"
          />
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#000000] text-[#00FF85] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#2C3E2D] hover:text-white transition"
          >
            [ SEARCH ]
          </button>
        </form>

        {loading ? (
          <div className="h-52 bg-[#F2F2F2] animate-pulse border border-black/15" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Posts */}
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider">
                [ MATCHING SIGNALS ({posts.length}) ]
              </h2>
              {posts.length === 0 ? (
                <div className="border border-black/20 p-8 text-center font-mono text-xs text-[#6B7075]">
                  NO POSTS MATCHED YOUR QUERY.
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
            </div>

            {/* Users & Communities */}
            <div className="lg:col-span-4 space-y-6">
              <div className="border border-[#0A0A0A] bg-[#FCFFF9] p-5">
                <h3 className="font-mono text-xs font-bold uppercase mb-3 pb-2 border-b border-black/10">
                  [ PEOPLE ({users.length}) ]
                </h3>
                {users.length === 0 ? (
                  <p className="font-mono text-xs text-[#6B7075]">NO MATCHING CREATORS.</p>
                ) : (
                  <div className="space-y-3">
                    {users.map((u) => (
                      <Link
                        key={u._id}
                        to={`/profile/${u.username}`}
                        className="flex items-center gap-3 p-2 border border-black/10 hover:border-black"
                      >
                        {u.avatarUrl ? (
                          <img
                            src={resolveMediaUrl(u.avatarUrl)}
                            alt={u.name}
                            className="w-9 h-9 object-cover border border-black/15"
                          />
                        ) : (
                          <div className="w-9 h-9 bg-black text-white font-mono text-xs flex items-center justify-center">
                            {u.name.slice(0, 2)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-xs truncate">{u.name}</p>
                          <p className="font-mono text-[10px] text-[#6B7075] truncate">
                            @{u.username}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-[#0A0A0A] bg-[#000000] text-white p-5">
                <h3 className="font-mono text-xs font-bold uppercase text-[#00FF85] mb-3 pb-2 border-b border-white/15">
                  [ COMMUNITIES ({communities.length}) ]
                </h3>
                {communities.length === 0 ? (
                  <p className="font-mono text-xs text-white/60">NO MATCHING CHANNELS.</p>
                ) : (
                  <div className="space-y-2.5">
                    {communities.map((c) => (
                      <Link
                        key={c._id}
                        to={`/communities/${c.slug}`}
                        className="block p-3 border border-white/15 hover:border-[#00FF85]"
                      >
                        <p className="font-semibold text-sm">{c.name}</p>
                        <p className="font-mono text-[10px] text-white/60 uppercase">
                          {c.topic} • {c.membersCount} MEMBERS
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
