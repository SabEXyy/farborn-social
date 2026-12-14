import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CornerDownRight, Send, Trash2 } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PostCard from '../components/PostCard';
import TelemetryBar from '../components/TelemetryBar';

export default function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [postData, commentsData] = await Promise.all([
        apiFetch(`/posts/${id}`),
        apiFetch(`/posts/${id}/comments`),
      ]);
      setPost(postData.post);
      setComments(commentsData.comments || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setSubmitting(true);
    try {
      const data = await apiFetch(`/posts/${id}/comments`, {
        method: 'POST',
        body: {
          body: commentBody.trim(),
          parentCommentId: replyTo ? replyTo._id : null,
        },
      });
      setComments((prev) => [...prev, data.comment]);
      setPost((prev) => (prev ? { ...prev, commentsCount: data.commentsCount } : prev));
      setCommentBody('');
      setReplyTo(null);
      showToast('Reply transmitted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await apiFetch(`/comments/${commentId}`, { method: 'DELETE' });
      setComments((prev) =>
        prev.filter((c) => c._id !== commentId && c.parentCommentId !== commentId)
      );
      showToast('Comment removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const topComments = comments.filter((c) => !c.parentCommentId);
  const repliesMap = comments.reduce((acc, c) => {
    if (c.parentCommentId) {
      acc[c.parentCommentId] = acc[c.parentCommentId] || [];
      acc[c.parentCommentId].push(c);
    }
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="pt-24 max-w-3xl mx-auto px-4">
        <div className="h-72 bg-[#F2F2F2] animate-pulse border border-black/15" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="pt-28 max-w-2xl mx-auto px-4 text-center space-y-4">
        <h1 className="font-display font-bold text-3xl uppercase">SIGNAL NOT FOUND</h1>
        <Link to="/feed" className="inline-block px-5 py-2.5 bg-black text-white font-mono text-xs uppercase">
          ← RETURN TO FEED
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={`SIGNAL // ${post._id.slice(-6).toUpperCase()}`}
        status={`AUTHOR @${post.authorId?.username}`}
        rightMetric={`${comments.length} COMMENTS`}
      />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <Link
          to="/feed"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#6B7075] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO FEED</span>
        </Link>

        <PostCard
          post={post}
          onUpdated={setPost}
          onDeleted={() => navigate('/feed')}
        />

        {/* Comments & Replies Section */}
        <section className="bg-[#FCFFF9] border border-[#0A0A0A] p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-black/10 pb-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider">
              [ COMMENT THREAD ({comments.length}) ]
            </h2>
          </div>

          {user ? (
            <form onSubmit={handleCommentSubmit} className="space-y-2.5">
              {replyTo && (
                <div className="flex items-center justify-between bg-[#F2F2F2] border border-black/15 px-3 py-1.5 font-mono text-[11px]">
                  <span>REPLYING TO @{replyTo.authorId?.username}</span>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="text-[#F5005C] uppercase"
                  >
                    CANCEL
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder={
                    replyTo
                      ? `Reply to @${replyTo.authorId?.username}...`
                      : 'Add a comment to this signal...'
                  }
                  maxLength={1000}
                  className="farborn-input flex-1 px-3.5 py-2.5"
                />
                <button
                  type="submit"
                  disabled={submitting || !commentBody.trim()}
                  className="px-5 py-2.5 bg-[#000000] text-white font-mono text-xs uppercase flex items-center gap-1.5 hover:bg-[#2C3E2D] disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-[#00FF85]" />
                  <span>SEND</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3 bg-[#F2F2F2] font-mono text-xs flex items-center justify-between">
              <span>LOG IN TO PARTICIPATE IN THIS THREAD</span>
              <Link to="/login" className="text-[#2C3E2D] font-bold underline">
                LOGIN →
              </Link>
            </div>
          )}

          {topComments.length === 0 ? (
            <p className="font-mono text-xs text-[#6B7075] py-4 text-center">
              NO COMMENTS YET. START THE DISCUSSION.
            </p>
          ) : (
            <div className="space-y-4">
              {topComments.map((c) => {
                const replies = repliesMap[c._id] || [];
                const canDelete = user && (user._id === c.authorId?._id || user.role === 'admin');

                return (
                  <div key={c._id} className="border-b border-black/10 pb-4 last:border-b-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Link to={`/profile/${c.authorId?.username}`} className="shrink-0">
                          {c.authorId?.avatarUrl ? (
                            <img
                              src={resolveMediaUrl(c.authorId.avatarUrl)}
                              alt={c.authorId.name}
                              className="w-8 h-8 object-cover border border-black/15"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-black text-white font-mono text-[10px] flex items-center justify-center">
                              {(c.authorId?.name || 'U').slice(0, 2)}
                            </div>
                          )}
                        </Link>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/profile/${c.authorId?.username}`}
                              className="font-semibold text-xs text-[#0A0A0A] hover:underline"
                            >
                              {c.authorId?.name}
                            </Link>
                            <span className="font-mono text-[10px] text-[#6B7075]">
                              @{c.authorId?.username}
                            </span>
                          </div>
                          <p className="text-sm text-[#1A1A1A] mt-1">{c.body}</p>
                          {user && (
                            <button
                              type="button"
                              onClick={() => setReplyTo(c)}
                              className="mt-1.5 font-mono text-[10px] uppercase text-[#6B7075] hover:text-[#2C3E2D]"
                            >
                              [ REPLY ]
                            </button>
                          )}
                        </div>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(c._id)}
                          className="text-[#6B7075] hover:text-[#F5005C]"
                          title="Delete comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Threaded Replies */}
                    {replies.length > 0 && (
                      <div className="mt-3 ml-8 pl-4 border-l-2 border-[#2C3E2D] space-y-3">
                        {replies.map((r) => {
                          const canDelReply =
                            user && (user._id === r.authorId?._id || user.role === 'admin');
                          return (
                            <div key={r._id} className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2">
                                <CornerDownRight className="w-3.5 h-3.5 text-[#2C3E2D] mt-1 shrink-0" />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <Link
                                      to={`/profile/${r.authorId?.username}`}
                                      className="font-semibold text-xs hover:underline"
                                    >
                                      {r.authorId?.name}
                                    </Link>
                                    <span className="font-mono text-[10px] text-[#6B7075]">
                                      @{r.authorId?.username}
                                    </span>
                                  </div>
                                  <p className="text-sm text-[#1A1A1A] mt-0.5">{r.body}</p>
                                </div>
                              </div>
                              {canDelReply && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(r._id)}
                                  className="text-[#6B7075] hover:text-[#F5005C]"
                                  title="Delete reply"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
