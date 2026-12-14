import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useToast } from '../context/ToastContext';
import PostComposer from '../components/PostComposer';
import TelemetryBar from '../components/TelemetryBar';

export default function CreateEditPostPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    apiFetch(`/posts/${id}`)
      .then((d) => setPost(d.post))
      .catch((err) => {
        showToast(err.message, 'error');
        navigate('/feed');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, showToast]);

  return (
    <div className="pt-20">
      <TelemetryBar
        channel={isEdit ? 'POST // EDIT' : 'POST // CREATE'}
        status={isEdit ? 'MODIFYING EXISTING SIGNAL' : 'COMPOSING NEW TRANSMISSION'}
        rightMetric="MAX 5 MB MEDIA"
      />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        <Link
          to={isEdit ? `/posts/${id}` : '/feed'}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#6B7075] hover:text-[#0A0A0A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK</span>
        </Link>

        {loading ? (
          <div className="h-64 bg-[#F2F2F2] animate-pulse border border-black/15" />
        ) : (
          <PostComposer
            initialPost={post}
            submitLabel={isEdit ? 'SAVE CHANGES' : 'PUBLISH SIGNAL'}
            onSuccess={(saved) => navigate(`/posts/${saved._id}`)}
          />
        )}
      </div>
    </div>
  );
}
