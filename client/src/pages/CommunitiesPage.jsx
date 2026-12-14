import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, X } from 'lucide-react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TelemetryBar from '../components/TelemetryBar';

export default function CommunitiesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [communities, setCommunities] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    name: '',
    topic: '',
    description: '',
    rules: '',
    accentColor: '#2C3E2D',
  });
  const [creating, setCreating] = useState(false);

  const loadCommunities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/communities?q=${encodeURIComponent(search)}`);
      setCommunities(data.communities || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadCommunities();
  }, [loadCommunities]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.topic.trim() || !form.description.trim()) {
      showToast('Name, topic, and description are required.', 'error');
      return;
    }
    setCreating(true);
    try {
      const data = await apiFetch('/communities', { method: 'POST', body: form });
      setCommunities((prev) => [data.community, ...prev]);
      setForm({ name: '', topic: '', description: '', rules: '', accentColor: '#2C3E2D' });
      setShowCreate(false);
      showToast(`Community /${data.community.slug} launched!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleJoin = async (community) => {
    try {
      const data = await apiFetch(`/communities/${community._id}/join`, { method: 'POST' });
      setCommunities((prev) =>
        prev.map((c) =>
          c._id === community._id
            ? { ...c, isMember: data.joined, membersCount: data.membersCount }
            : c
        )
      );
      showToast(data.joined ? `Joined /${community.slug}` : `Left /${community.slug}`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel="CHANNELS // COMMUNITIES"
        status="TOPIC-BASED NETWORKS"
        rightMetric={`${communities.length} ACTIVE CHANNELS`}
      />

      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl uppercase tracking-tight">
              COMMUNITIES
            </h1>
            <p className="font-mono text-xs text-[#6B7075] mt-1">
              Join topic channels, read community rules, and post directly with members.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="FILTER CHANNELS..."
              className="farborn-input px-3 py-2 w-48 sm:w-64"
            />
            {user && (
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#000000] text-[#00FF85] font-mono text-xs font-bold uppercase hover:bg-[#2C3E2D] hover:text-white transition"
              >
                {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showCreate ? 'CLOSE' : 'CREATE CHANNEL'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Create Community Form */}
        {showCreate && (
          <form
            onSubmit={handleCreate}
            className="bg-[#FCFFF9] border-2 border-[#0A0A0A] p-6 space-y-4"
          >
            <h2 className="font-mono text-xs font-bold uppercase text-[#2C3E2D]">
              [ INITIALIZE NEW TOPIC COMMUNITY ]
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="COMMUNITY NAME *"
                className="farborn-input px-3 py-2.5"
              />
              <input
                type="text"
                required
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                placeholder="TOPIC (E.G. PHOTOGRAPHY) *"
                className="farborn-input px-3 py-2.5"
              />
              <select
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="farborn-input px-3 py-2.5 bg-[#FCFFF9]"
              >
                <option value="#2C3E2D">ACCENT: FOREST GREEN (#2C3E2D)</option>
                <option value="#000000">ACCENT: VOID BLACK (#000000)</option>
                <option value="#F5005C">ACCENT: NEON MAGENTA (#F5005C)</option>
                <option value="#00FF85">ACCENT: CYBER GREEN (#00FF85)</option>
              </select>
            </div>

            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Channel description & purpose *"
              className="farborn-input w-full px-3 py-2.5"
            />
            <textarea
              rows={3}
              value={form.rules}
              onChange={(e) => setForm({ ...form, rules: e.target.value })}
              placeholder="Community rules (one rule per line)"
              className="farborn-input w-full px-3 py-2.5"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-2.5 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase hover:bg-black hover:text-white transition"
              >
                {creating ? 'CREATING...' : '[ LAUNCH COMMUNITY ]'}
              </button>
            </div>
          </form>
        )}

        {/* Directory Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 bg-[#F2F2F2] animate-pulse border border-black/15" />
            ))}
          </div>
        ) : communities.length === 0 ? (
          <div className="border border-black/20 p-10 text-center font-mono text-xs text-[#6B7075]">
            NO COMMUNITIES FOUND.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {communities.map((c) => (
              <div
                key={c._id}
                className="border border-[#0A0A0A] bg-[#FCFFF9] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: c.accentColor,
                        color: c.accentColor === '#00FF85' ? '#000000' : '#FFFFFF',
                      }}
                    >
                      {c.topic}
                    </span>
                    <span className="font-mono text-[11px] text-[#6B7075] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {c.membersCount} {c.membersCount === 1 ? 'MEMBER' : 'MEMBERS'} •{' '}
                      {c.postsCount} {c.postsCount === 1 ? 'POST' : 'POSTS'}
                    </span>
                  </div>

                  <Link to={`/communities/${c.slug}`}>
                    <h2 className="font-display font-bold text-2xl uppercase hover:text-[#2C3E2D]">
                      {c.name}
                    </h2>
                  </Link>
                  <p className="font-mono text-[10px] text-[#6B7075] mb-2">/{c.slug}</p>
                  <p className="text-sm text-[#1A1A1A] leading-relaxed">{c.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/10 flex items-center justify-between gap-3">
                  <Link
                    to={`/communities/${c.slug}`}
                    className="font-mono text-xs uppercase font-bold text-[#0A0A0A] hover:text-[#2C3E2D]"
                  >
                    [ OPEN CHANNEL → ]
                  </Link>

                  {user && c.memberRole !== 'owner' && (
                    <button
                      type="button"
                      onClick={() => handleToggleJoin(c)}
                      className={`px-4 py-1.5 font-mono text-xs uppercase border transition ${
                        c.isMember
                          ? 'border-black bg-black text-[#00FF85]'
                          : 'border-black bg-transparent hover:bg-black hover:text-white'
                      }`}
                    >
                      {c.isMember ? 'JOINED ✓' : '+ JOIN'}
                    </button>
                  )}
                  {c.memberRole === 'owner' && (
                    <span className="font-mono text-[10px] uppercase text-[#2C3E2D] font-bold">
                      [ OWNER ]
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
