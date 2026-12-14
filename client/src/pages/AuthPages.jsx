import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../services/api';
import DotMatrix from '../components/DotMatrix';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Email/username and password are required.');
      return;
    }
    setLoading(true);
    try {
      const loggedUser = await login({ identifier: identifier.trim(), password });
      showToast(`Welcome back, @${loggedUser.username}`, 'success');
      navigate(loggedUser.role === 'admin' ? '/admin' : '/feed');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md liquid-glass-dark p-6 sm:p-8 border-2 border-[#4D4D4D]">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <DotMatrix dark />
            <span className="font-mono text-xs uppercase tracking-widest text-[#00FF85]">
              [ NODE AUTHENTICATION ]
            </span>
          </div>
          <KeyRound className="w-4 h-4 text-white/60" />
        </div>

        <h1 className="font-display font-bold text-3xl uppercase tracking-tight mb-2">
          SIGN IN
        </h1>
        <p className="font-mono text-xs text-white/60 mb-6">
          Access your community feed, notifications, and profile.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-[#F5005C]/20 border border-[#F5005C] font-mono text-xs text-[#F5005C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-white/75 mb-1.5">
              EMAIL OR USERNAME
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="demo@farborn.social"
              className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-white/75 mb-1.5">
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[10px]">
            <Link to="/forgot-password" className="text-white/60 hover:text-[#00FF85] uppercase">
              FORGOT PASSWORD?
            </Link>
            <Link to="/register" className="text-[#00FF85] hover:underline uppercase">
              CREATE ACCOUNT →
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#00FF85] text-[#000000] font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition btn-press disabled:opacity-50"
          >
            {loading ? 'VERIFYING...' : '[ AUTHENTICATE ]'}
          </button>
        </form>

        {/* Demo Quick Fill for Capstone Viva */}
        <div className="mt-6 pt-5 border-t border-white/15 space-y-2.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">
            DEMO CREDENTIALS (ONE-CLICK FILL):
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('demo@farborn.social', 'User@123')}
              className="px-3 py-2 bg-[#1C1C1C] border border-white/20 font-mono text-[10px] uppercase hover:border-[#00FF85] text-left"
            >
              <span className="block text-[#00FF85] font-bold">USER DEMO</span>
              <span className="text-white/60">@shourya</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@farborn.social', 'Admin@123')}
              className="px-3 py-2 bg-[#1C1C1C] border border-white/20 font-mono text-[10px] uppercase hover:border-[#F5005C] text-left"
            >
              <span className="block text-[#F5005C] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> ADMIN DEMO
              </span>
              <span className="text-white/60">@moderator</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    bio: '',
    interests: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.username.trim() || !form.email.trim() || !form.password) {
      setError('All required fields must be completed.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
      setError('Username must be 3–30 alphanumeric/underscore characters.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const created = await register(form);
      showToast(`Node @${created.username} initialized!`, 'success');
      navigate('/feed');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg liquid-glass-dark p-6 sm:p-8 border-2 border-[#4D4D4D]">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <DotMatrix dark />
            <span className="font-mono text-xs uppercase tracking-widest text-[#00FF85]">
              [ REGISTER NEW NODE ]
            </span>
          </div>
          <UserPlus className="w-4 h-4 text-white/60" />
        </div>

        <h1 className="font-display font-bold text-3xl uppercase tracking-tight mb-5">
          CREATE ACCOUNT
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-[#F5005C]/20 border border-[#F5005C] font-mono text-xs text-[#F5005C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
                FULL NAME *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Shourya Sharma"
                className="w-full px-3 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
                USERNAME *
              </label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="shourya_dev"
                className="w-full px-3 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
              EMAIL ADDRESS *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
              PASSWORD (MIN 6 CHARS) *
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
              INTERESTS (COMMA SEPARATED)
            </label>
            <input
              type="text"
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
              placeholder="brutalism, react, photography, ai"
              className="w-full px-3 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-white/75 mb-1">
              SHORT BIO
            </label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell the community what you build or explore..."
              className="w-full px-3 py-2 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#00FF85] text-[#000000] font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition btn-press disabled:opacity-50"
          >
            {loading ? 'INITIALIZING...' : '[ COMPLETE REGISTRATION ]'}
          </button>

          <p className="text-center font-mono text-[11px] text-white/60">
            ALREADY REGISTERED?{' '}
            <Link to="/login" className="text-[#00FF85] hover:underline">
              SIGN IN →
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      if (data.demoResetCode) {
        setDemoCode(data.demoResetCode);
        setCode(data.demoResetCode);
      }
      showToast(data.message, 'success');
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: { email, code, newPassword },
      });
      showToast(data.message, 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white pt-24 pb-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md liquid-glass-dark p-6 sm:p-8 border-2 border-[#4D4D4D]">
        <span className="font-mono text-xs uppercase tracking-widest text-[#00FF85] block mb-3">
          [ CREDENTIAL RECOVERY ]
        </span>
        <h1 className="font-display font-bold text-2xl uppercase mb-4">
          {step === 1 ? 'REQUEST RESET CODE' : 'SET NEW PASSWORD'}
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-[#F5005C]/20 border border-[#F5005C] font-mono text-xs text-[#F5005C]">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={requestCode} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="REGISTERED EMAIL ADDRESS"
              className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs focus:border-[#00FF85] outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase"
            >
              {loading ? 'GENERATING...' : '[ SEND RESET CODE ]'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitReset} className="space-y-4">
            {demoCode && (
              <div className="p-3 bg-[#2C3E2D] border border-[#00FF85] font-mono text-xs text-white">
                DEMO RESET CODE: <strong className="text-[#00FF85]">{demoCode}</strong>
              </div>
            )}
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="RESET CODE"
              className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs uppercase"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="NEW PASSWORD (MIN 6 CHARS)"
              className="w-full px-3.5 py-2.5 bg-[#141414] border border-white/25 text-white font-mono text-xs"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase"
            >
              {loading ? 'UPDATING...' : '[ RESET PASSWORD ]'}
            </button>
          </form>
        )}

        <Link
          to="/login"
          className="block mt-5 text-center font-mono text-[11px] text-white/60 hover:text-white uppercase"
        >
          ← BACK TO LOGIN
        </Link>
      </div>
    </div>
  );
}
