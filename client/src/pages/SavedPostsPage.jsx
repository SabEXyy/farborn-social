import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { apiFetch } from '../services/api';
import PostCard from '../components/PostCard';
import TelemetryBar from '../components/TelemetryBar';

export default function SavedPostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/posts/saved')
      .then((d) => setPosts(d.posts || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-20">
      <TelemetryBar
        channel="ARCHIVE // SAVED"
        status="BOOKMARKED TRANSMISSIONS"
        rightMetric={`${posts.length} SAVED`}
      />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-[#0A0A0A] pb-3">
          <Bookmark className="w-5 h-5 text-[#2C3E2D]" />
          <h1 className="font-display font-bold text-2xl sm:text-3xl uppercase">
            SAVED SIGNALS
          </h1>
        </div>

        {loading ? (
          <div className="h-44 bg-[#F2F2F2] animate-pulse border border-black/15" />
        ) : posts.length === 0 ? (
          <div className="border border-black/20 bg-[#FCFFF9] p-10 text-center space-y-3">
            <p className="font-mono text-xs text-[#6B7075]">NO BOOKMARKED POSTS YET.</p>
            <Link to="/feed" className="inline-block px-4 py-2 bg-black text-white font-mono text-xs uppercase">
              EXPLORE FEED
            </Link>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onUpdated={(updated) => {
                if (!updated.bookmarkedByMe) {
                  setPosts((prev) => prev.filter((p) => p._id !== updated._id));
                } else {
                  setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
                }
              }}
              onDeleted={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
            />
          ))
        )}
      </div>
    </div>
  );
}
