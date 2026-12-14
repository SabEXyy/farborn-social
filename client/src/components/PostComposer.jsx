import { useEffect, useState } from 'react';
import { Image as ImageIcon, Send, X } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function PostComposer({
  initialPost = null,
  defaultCommunityId = '',
  onSuccess,
  submitLabel = 'TRANSMIT SIGNAL',
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(initialPost?.title || '');
  const [text, setText] = useState(initialPost?.text || '');
  const [tags, setTags] = useState(initialPost?.tags?.join(', ') || '');
  const [visibility, setVisibility] = useState(initialPost?.visibility || 'public');
  const [communityId, setCommunityId] = useState(
    initialPost?.communityId?._id || initialPost?.communityId || defaultCommunityId || ''
  );
  const [mediaUrl, setMediaUrl] = useState(initialPost?.mediaUrl || '');
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialPost?.mediaUrl ? resolveMediaUrl(initialPost.mediaUrl) : ''
  );
  const [communities, setCommunities] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiFetch('/communities')
      .then((data) => {
        setCommunities((data.communities || []).filter((c) => c.isMember));
      })
      .catch(() => {});
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image exceeds 5 MB limit.');
      return;
    }
    setErrorMsg('');
    setMediaFile(file);
    setMediaUrl('');
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearMedia = () => {
    setMediaFile(null);
    setMediaUrl('');
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!text.trim() && !mediaFile && !mediaUrl.trim()) {
      setErrorMsg('Provide signal text or attach an image before publishing.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('text', text.trim());
      formData.append('tags', tags);
      formData.append('visibility', visibility);
      if (communityId) formData.append('communityId', communityId);
      if (mediaFile) {
        formData.append('media', mediaFile);
      } else {
        formData.append('mediaUrl', mediaUrl.trim());
      }

      const endpoint = initialPost ? `/posts/${initialPost._id}` : '/posts';
      const method = initialPost ? 'PUT' : 'POST';

      const data = await apiFetch(endpoint, {
        method,
        body: formData,
        isFormData: true,
      });

      showToast(initialPost ? 'Signal updated.' : 'Signal published to network.', 'success');
      if (!initialPost) {
        setTitle('');
        setText('');
        setTags('');
        clearMedia();
      }
      if (onSuccess) onSuccess(data.post);
    } catch (err) {
      setErrorMsg(err.message);
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FCFFF9] border border-[#0A0A0A] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider font-bold text-[#0A0A0A]">
          [ {initialPost ? 'EDIT TRANSMISSION' : 'NEW TRANSMISSION'} ]
        </span>
        <span className="font-mono text-[10px] text-[#6B7075]">
          {text.length}/2500 CHARS
        </span>
      </div>

      {errorMsg && (
        <div className="bg-[#F5005C]/10 border border-[#F5005C] px-3 py-2 font-mono text-xs text-[#F5005C]">
          {errorMsg}
        </div>
      )}

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={140}
        placeholder="OPTIONAL HEADLINE // E.G. STUDY 04"
        className="farborn-input w-full px-3 py-2"
      />

      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2500}
        placeholder="Broadcast a thought, design breakdown, or community update..."
        className="farborn-input w-full px-3 py-2.5 resize-y"
      />

      {previewUrl && (
        <div className="relative border border-black/20 bg-[#F2F2F2]">
          <img
            src={previewUrl}
            alt="Post media preview"
            className="w-full max-h-72 object-cover"
          />
          <button
            type="button"
            onClick={clearMedia}
            className="absolute top-2 right-2 bg-black text-white p-1.5 hover:bg-[#F5005C]"
            aria-label="Remove media"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="TAGS: UI, NOISE, CODE"
          className="farborn-input px-3 py-2"
        />

        {!initialPost && (
          <select
            value={communityId}
            onChange={(e) => setCommunityId(e.target.value)}
            className="farborn-input px-3 py-2 bg-[#FCFFF9]"
          >
            <option value="">GLOBAL FEED (NO COMMUNITY)</option>
            {communities.map((c) => (
              <option key={c._id} value={c._id}>
                /{c.slug.toUpperCase()}
              </option>
            ))}
          </select>
        )}

        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="farborn-input px-3 py-2 bg-[#FCFFF9]"
        >
          <option value="public">VISIBILITY: PUBLIC</option>
          <option value="followers">VISIBILITY: FOLLOWERS</option>
          <option value="community">VISIBILITY: COMMUNITY</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-[#0A0A0A] font-mono text-[11px] uppercase hover:bg-[#F2F2F2] transition">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>UPLOAD IMAGE</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <input
            type="url"
            value={mediaUrl}
            onChange={(e) => {
              setMediaUrl(e.target.value);
              setMediaFile(null);
              setPreviewUrl(e.target.value);
            }}
            placeholder="OR PASTE IMAGE URL"
            className="farborn-input px-2.5 py-2 w-48 sm:w-56"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#000000] text-white font-mono text-xs uppercase tracking-wider hover:bg-[#2C3E2D] transition btn-press disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5 text-[#00FF85]" />
          <span>{submitting ? 'TRANSMITTING...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
