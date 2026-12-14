import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Flag,
  Heart,
  MessageSquare,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from './ConfirmModal';
import ReportModal from './ReportModal';

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [liked, setLiked] = useState(Boolean(post.likedByMe));
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [bookmarked, setBookmarked] = useState(Boolean(post.bookmarkedByMe));
  const [bookmarksCount, setBookmarksCount] = useState(post.bookmarksCount || 0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const author = post.authorId || {};
  const isOwner = user && (user._id === author._id || user.role === 'admin');

  const handleLike = async () => {
    if (!user) return navigate('/login');
    try {
      const data = await apiFetch(`/posts/${post._id}/like`, { method: 'POST' });
      setLiked(data.liked);
      setLikesCount(data.likesCount);
      if (onUpdated) onUpdated({ ...post, likedByMe: data.liked, likesCount: data.likesCount });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookmark = async () => {
    if (!user) return navigate('/login');
    try {
      const data = await apiFetch(`/posts/${post._id}/bookmark`, { method: 'POST' });
      setBookmarked(data.bookmarked);
      setBookmarksCount(data.bookmarksCount);
      showToast(data.bookmarked ? 'Saved to your archive.' : 'Removed from saved.', 'info');
      if (onUpdated) {
        onUpdated({ ...post, bookmarkedByMe: data.bookmarked, bookmarksCount: data.bookmarksCount });
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/posts/${post._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Internal signal link copied to clipboard.', 'success');
    } catch {
      showToast(`Signal link: ${shareUrl}`, 'info');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/posts/${post._id}`, { method: 'DELETE' });
      showToast('Post deleted.', 'success');
      setConfirmOpen(false);
      if (onDeleted) onDeleted(post._id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  return (
    <>
      <article className="bg-[#FCFFF9] border border-[#0A0A0A] transition hover:border-[#2C3E2D]">
        {/* Header Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-black/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link to={`/profile/${author.username}`} className="shrink-0">
              {author.avatarUrl ? (
                <img
                  src={resolveMediaUrl(author.avatarUrl)}
                  alt={author.name}
                  className="w-9 h-9 object-cover border border-black/20 bg-[#F2F2F2]"
                />
              ) : (
                <div className="w-9 h-9 bg-[#000000] text-white font-mono text-xs flex items-center justify-center uppercase">
                  {(author.name || 'U').slice(0, 2)}
                </div>
              )}
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/profile/${author.username}`}
                  className="font-semibold text-sm text-[#0A0A0A] hover:text-[#2C3E2D]"
                >
                  {author.name || 'Unknown'}
                </Link>
                {author.role === 'admin' && (
                  <span className="px-1.5 py-0.5 bg-[#000000] text-[#00FF85] font-mono text-[9px] uppercase">
                    MOD
                  </span>
                )}
              </div>
              <div className="font-mono text-[10px] text-[#6B7075] flex items-center gap-2">
                <Link to={`/profile/${author.username}`} className="hover:underline">
                  @{author.username}
                </Link>
                <span>•</span>
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {post.communityId && (
              <Link
                to={`/communities/${post.communityId.slug}`}
                className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white"
                style={{ backgroundColor: post.communityId.accentColor || '#2C3E2D' }}
              >
                /{post.communityId.slug}
              </Link>
            )}
            {isOwner && (
              <div className="flex items-center gap-1">
                <Link
                  to={`/posts/${post._id}/edit`}
                  className="p-1.5 border border-black/15 hover:border-black hover:bg-[#F2F2F2]"
                  title="Edit post"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="p-1.5 border border-black/15 hover:border-[#F5005C] hover:text-[#F5005C]"
                  title="Delete post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <Link to={`/posts/${post._id}`} className="block px-4 sm:px-5 pt-4 pb-3 group">
          {post.title && (
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#0A0A0A] tracking-tight mb-2 group-hover:text-[#2C3E2D]">
              {post.title}
            </h3>
          )}
          {post.text && (
            <p className="text-sm sm:text-[15px] text-[#1A1A1A] leading-relaxed whitespace-pre-line">
              {post.text}
            </p>
          )}
        </Link>

        {/* Media */}
        {post.mediaUrl && (
          <Link to={`/posts/${post._id}`} className="block relative bg-[#F2F2F2] border-y border-black/10 overflow-hidden">
            <img
              src={resolveMediaUrl(post.mediaUrl)}
              alt={post.title || 'Signal visual'}
              className="w-full max-h-[440px] object-cover"
            />
            <div className="media-scrim absolute inset-x-0 bottom-0 h-16 pointer-events-none" />
          </Link>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="px-4 sm:px-5 pt-3 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/discover?tag=${encodeURIComponent(tag)}`}
                className="px-2 py-0.5 bg-[#F2F2F2] border border-black/10 font-mono text-[10px] uppercase text-[#1A1A1A] hover:bg-[#00FF85] hover:text-black transition"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Footer Interactions */}
        <div className="px-4 sm:px-5 py-3 mt-2 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 font-mono text-xs transition btn-press ${
                liked ? 'text-[#F5005C] font-bold' : 'text-[#1A1A1A] hover:text-[#F5005C]'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-[#F5005C]' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <Link
              to={`/posts/${post._id}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1A1A1A] hover:text-[#2C3E2D]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{post.commentsCount || 0}</span>
            </Link>

            <button
              type="button"
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1.5 font-mono text-xs transition btn-press ${
                bookmarked ? 'text-[#2C3E2D] font-bold' : 'text-[#1A1A1A] hover:text-[#2C3E2D]'
              }`}
              title="Save post"
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#2C3E2D]' : ''}`} />
              <span>{bookmarksCount}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#6B7075] hover:text-[#0A0A0A]"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>SHARE</span>
            </button>
            {user && user._id !== author._id && (
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#6B7075] hover:text-[#F5005C]"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>REPORT</span>
              </button>
            )}
          </div>
        </div>
      </article>

      <ConfirmModal
        open={confirmOpen}
        title="DELETE SIGNAL"
        message="Are you sure you want to permanently delete this post and all its comments? This action cannot be undone."
        confirmLabel="DELETE POST"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />

      <ReportModal
        open={reportOpen}
        targetType="post"
        targetId={post._id}
        targetLabel={post.title || post.text?.slice(0, 60) || 'Image Post'}
        onClose={() => setReportOpen(false)}
      />
    </>
  );
}
