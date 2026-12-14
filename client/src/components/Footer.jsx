import { Link } from 'react-router-dom';
import { ShieldCheck, Radio, Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#FCFFF9] border-t border-[#0A0A0A]">
      {/* Farborn Signature Neon Magenta Grainy Strip */}
      <div className="farborn-magenta-band py-8 px-4 sm:px-8">
        <div className="relative z-10 max-w-[90rem] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <Radio className="w-6 h-6" />
            <span className="font-mono text-xs uppercase tracking-widest font-bold">
              REAL-TIME SIGNAL FEED
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Layers className="w-6 h-6" />
            <span className="font-mono text-xs uppercase tracking-widest font-bold">
              TOPIC COMMUNITIES
            </span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-6 h-6" />
            <span className="font-mono text-xs uppercase tracking-widest font-bold">
              ROLE-ENFORCED SAFETY
            </span>
          </div>
        </div>
      </div>

      {/* Brutalist Links + Giant Wordmark */}
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-10 border-b border-black/10 font-mono text-[11px] uppercase tracking-wider">
          <div className="space-y-2">
            <p className="font-bold text-[#0A0A0A]">[ PLATFORM ]</p>
            <Link to="/feed" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              HOME FEED
            </Link>
            <Link to="/discover" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              SEARCH & DISCOVER
            </Link>
            <Link to="/communities" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              COMMUNITIES
            </Link>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-[#0A0A0A]">[ ACCOUNT ]</p>
            <Link to="/login" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              LOGIN
            </Link>
            <Link to="/register" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              REGISTER
            </Link>
            <Link to="/saved" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              SAVED SIGNALS
            </Link>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-[#0A0A0A]">[ GOVERNANCE ]</p>
            <Link to="/admin" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              MODERATOR CONSOLE
            </Link>
            <Link to="/notifications" className="block text-[#6B7075] hover:text-[#0A0A0A]">
              ALERTS & LOGS
            </Link>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-[#0A0A0A]">[ CAPSTONE 06 ]</p>
            <span className="block text-[#6B7075]">MERN FULL-STACK</span>
            <span className="block text-[#6B7075]">JWT + BCRYPT RBAC</span>
            <span className="block text-[#6B7075]">FARBORN DESIGN SYSTEM</span>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#6B7075]">
            © 2026 FARBORN // SIGNAL — BUILT BY SHOURYA (2501660027 • BCA CYBER SECURITY, K.R. MANGALAM UNIVERSITY)
          </p>
          <div className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tighter text-[#0A0A0A] leading-none select-none">
            FARBORN
          </div>
        </div>
      </div>
    </footer>
  );
}
