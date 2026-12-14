import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, LogOut, Save, Shield } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TelemetryBar from '../components/TelemetryBar';

export default function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [interests, setInterests] = useState((user?.interests || []).join(', '));
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatarUrl ? resolveMediaUrl(user.avatarUrl) : '');
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('bio', bio.trim());
      formData.append('location', location.trim());
      formData.append('interests', interests);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      } else {
        formData.append('avatarUrl', avatarUrl.trim());
      }

      const data = await apiFetch('/users/me', {
        method: 'PATCH',
        body: formData,
        isFormData: true,
      });
      setUser(data.user);
      showToast('Profile settings saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    setPwSaving(true);
    try {
      const data = await apiFetch('/auth/change-password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      });
      showToast(data.message, 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="pt-20">
      <TelemetryBar
        channel="SETTINGS // ACCOUNT"
        status={`NODE @${user?.username?.toUpperCase()}`}
        rightMetric={`ROLE: ${user?.role?.toUpperCase()}`}
      />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between border-b border-[#0A0A0A] pb-3">
          <h1 className="font-display font-bold text-2xl sm:text-3xl uppercase">
            PROFILE & ACCOUNT SETTINGS
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#F5005C] text-[#F5005C] font-mono text-xs uppercase hover:bg-[#F5005C] hover:text-white transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>LOGOUT</span>
          </button>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="bg-[#FCFFF9] border border-[#0A0A0A] p-6 space-y-5"
        >
          <h2 className="font-mono text-xs font-bold uppercase text-[#2C3E2D]">
            [ PUBLIC IDENTITY ]
          </h2>

          <div className="flex flex-wrap items-center gap-5">
            {preview ? (
              <img
                src={preview}
                alt="Avatar preview"
                className="w-20 h-20 object-cover border border-black"
              />
            ) : (
              <div className="w-20 h-20 bg-black text-white font-mono text-xl flex items-center justify-center">
                {name.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="space-y-2">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 border border-black font-mono text-xs uppercase hover:bg-[#F2F2F2]">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>UPLOAD AVATAR</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setAvatarFile(null);
                  setPreview(e.target.value);
                }}
                placeholder="OR PASTE AVATAR URL"
                className="farborn-input block w-64 px-2.5 py-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase mb-1">DISPLAY NAME</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="farborn-input w-full px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase mb-1">LOCATION</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="SECTOR // CITY"
                className="farborn-input w-full px-3 py-2.5"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase mb-1">BIO</label>
            <textarea
              rows={3}
              maxLength={300}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="farborn-input w-full px-3 py-2.5"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase mb-1">
              INTERESTS (COMMA SEPARATED)
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="farborn-input w-full px-3 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-black text-[#00FF85] font-mono text-xs font-bold uppercase hover:bg-[#2C3E2D] hover:text-white transition"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'SAVING...' : 'SAVE PROFILE'}</span>
          </button>
        </form>

        {/* Security / Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="bg-[#FCFFF9] border border-[#0A0A0A] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#F5005C]" />
            <h2 className="font-mono text-xs font-bold uppercase">[ SECURITY // PASSWORD ]</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="CURRENT PASSWORD"
              className="farborn-input px-3 py-2.5"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="NEW PASSWORD (MIN 6 CHARS)"
              className="farborn-input px-3 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={pwSaving}
            className="px-5 py-2.5 border border-black font-mono text-xs uppercase hover:bg-black hover:text-white transition"
          >
            {pwSaving ? 'UPDATING...' : 'UPDATE PASSWORD'}
          </button>
        </form>
      </div>
    </div>
  );
}
