import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Shield, Users } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TelemetryBar from '../components/TelemetryBar';
import DotMatrix from '../components/DotMatrix';

export default function LandingPage() {
  const { user } = useAuth();
  const [recentPosts, setRecentPosts] = useState([]);
  const [communities, setCommunities] = useState([]);

  useEffect(() => {
    apiFetch('/posts?tab=discover&limit=4')
      .then((d) => setRecentPosts(d.posts || []))
      .catch(() => {});
    apiFetch('/communities')
      .then((d) => setCommunities((d.communities || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Fullscreen Farborn #000000 Hero Stage */}
      <section className="relative min-h-[92vh] bg-[#000000] text-white flex flex-col justify-between pt-24 pb-10 px-4 sm:px-8 overflow-hidden">
        {/* Overhead Panel Glow + Floor Light Rig inspired by farborn.com */}
        <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-72 sm:w-96 h-10 bg-[#FCFFF9] blur-[1px] opacity-90 shadow-[0_0_90px_rgba(255,255,255,0.45)]" />
        <div className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2 w-[28rem] h-16 rounded-full bg-white/15 blur-2xl" />

        {/* Corner HUD Telemetry */}
        <div className="max-w-[90rem] w-full mx-auto flex items-center justify-between font-mono text-[10px] tracking-widest text-white/75 uppercase">
          <span>[ SIGNAL RECEIVED : TIME FRACTURED ]</span>
          <span className="hidden sm:inline">01000110 = 01010000</span>
          <span className="text-[#00FF85]">LATENCY -01+ MS</span>
        </div>

        {/* Center Editorial Title */}
        <div className="relative z-10 max-w-5xl mx-auto text-center my-12 space-y-6">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 liquid-glass-cta rounded-full font-mono text-[11px] uppercase tracking-widest">
            <span className="w-2 h-2 bg-[#00FF85]" />
            <span>COMMUNITY NETWORK // PROJECT 06</span>
          </div>

          <h1 className="font-display font-extrabold text-5xl sm:text-7xl lg:text-8xl tracking-tighter uppercase leading-[0.95]">
            BROADCAST YOUR <span className="text-[#00FF85]">SIGNAL</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-white/75 font-body leading-relaxed">
            A cyber-brutalist social media & topic-based community platform. Publish visual drops,
            follow creators, join curated channels, and keep feeds clean with role-enforced
            moderation.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to={user ? '/feed' : '/register'}
              className="px-7 py-3.5 bg-[#00FF85] text-[#000000] font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition btn-press"
            >
              {user ? '[ ENTER LIVE FEED ]' : '[ CREATE NODE ACCOUNT ]'}
            </Link>
            <Link
              to="/discover"
              className="px-7 py-3.5 liquid-glass-cta text-white font-mono text-xs uppercase tracking-widest hover:border-[#00FF85] transition"
            >
              [ EXPLORE CHANNELS ]
            </Link>
          </div>
        </div>

        {/* Bottom HUD */}
        <div className="max-w-[90rem] w-full mx-auto flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-widest text-white/60 uppercase">
          <span>[ CH-28 // RX ]</span>
          <div className="flex items-center gap-3">
            <DotMatrix dark activeColor="#F5005C" />
            <span>MERN FULL-STACK ARCHITECTURE</span>
          </div>
          <span>ROLE-BASED ACCESS: USER + MODERATOR</span>
        </div>
      </section>

      <TelemetryBar
        channel="CLOSET // SIGNALS"
        status="LIVE COMMUNITY TRANSMISSIONS"
        rightMetric={`${recentPosts.length} FEATURED DROPS`}
      />

      {/* / FEATURED SIGNALS (4-Column Farborn 2px Grid Aesthetic) */}
      <section className="max-w-[90rem] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-[11px] text-[#6B7075] uppercase tracking-wider">
              / DISCOVER FEED
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight uppercase text-[#0A0A0A]">
              TRENDING TRANSMISSIONS
            </h2>
          </div>
          <Link
            to="/feed"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase border border-[#0A0A0A] px-4 py-2 hover:bg-black hover:text-white transition"
          >
            <span>VIEW ALL SIGNALS</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[2px] bg-[#0A0A0A] border border-[#0A0A0A]">
          {recentPosts.map((post) => (
            <Link
              key={post._id}
              to={`/posts/${post._id}`}
              className="group relative bg-[#FCFFF9] aspect-[4/3] flex flex-col justify-between overflow-hidden"
            >
              {post.mediaUrl ? (
                <img
                  src={resolveMediaUrl(post.mediaUrl)}
                  alt={post.title || 'Post'}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              ) : (
                <div className="absolute inset-0 bg-[#141414] p-5 flex items-center justify-center">
                  <p className="font-mono text-xs text-white/80 line-clamp-5 leading-relaxed">
                    {post.text}
                  </p>
                </div>
              )}
              <div className="media-scrim absolute inset-0 pointer-events-none" />
              <div className="relative z-10 p-4 flex items-center justify-between">
                <span className="px-2 py-0.5 bg-black/75 text-white font-mono text-[10px] uppercase">
                  @{post.authorId?.username}
                </span>
                <span className="px-2 py-0.5 bg-[#00FF85] text-black font-mono text-[10px] font-bold">
                  ♥ {post.likesCount}
                </span>
              </div>
              <div className="relative z-10 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                <p className="font-mono text-xs font-bold uppercase line-clamp-2">
                  {post.title || post.text}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* / TOPIC COMMUNITIES */}
      <section className="bg-[#000000] text-white py-14 px-4 sm:px-6">
        <div className="max-w-[90rem] mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-[11px] text-[#00FF85] uppercase tracking-wider">
                / TOPIC CHANNELS
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight uppercase">
                ACTIVE COMMUNITIES
              </h2>
            </div>
            <Link
              to="/communities"
              className="font-mono text-xs uppercase border border-white/30 px-4 py-2 hover:border-[#00FF85] hover:text-[#00FF85] transition"
            >
              [ BROWSE ALL CHANNELS ]
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {communities.map((c) => (
              <Link
                key={c._id}
                to={`/communities/${c.slug}`}
                className="bg-[#141414] border border-white/15 p-5 flex flex-col justify-between hover:border-[#00FF85] transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="px-2 py-0.5 font-mono text-[10px] uppercase font-bold"
                      style={{
                        backgroundColor: c.accentColor,
                        color: c.accentColor === '#00FF85' ? '#000000' : '#FFFFFF',
                      }}
                    >
                      {c.topic}
                    </span>
                    <span className="font-mono text-[10px] text-white/60">
                      {c.membersCount} MEMBERS
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-xl uppercase mb-2">{c.name}</h3>
                  <p className="text-xs text-white/70 line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-white/10 font-mono text-[10px] uppercase text-[#00FF85] flex items-center justify-between">
                  <span>/{c.slug}</span>
                  <span>OPEN CHANNEL →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* / SYSTEM CAPABILITIES & DEMO ACCESS */}
      <section className="max-w-[90rem] mx-auto px-4 sm:px-6 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="border border-[#0A0A0A] p-6 bg-[#FCFFF9]">
            <Users className="w-6 h-6 mb-3 text-[#2C3E2D]" />
            <h3 className="font-display font-bold text-lg uppercase mb-2">
              PROFILES & FOLLOW GRAPH
            </h3>
            <p className="text-sm text-[#6B7075] leading-relaxed">
              Customize your bio, interests, and avatar. Follow creators to curate a personalized
              Following feed with live notifications.
            </p>
          </div>
          <div className="border border-[#0A0A0A] p-6 bg-[#FCFFF9]">
            <Layers className="w-6 h-6 mb-3 text-[#2C3E2D]" />
            <h3 className="font-display font-bold text-lg uppercase mb-2">
              POSTS, THREADS & SAVES
            </h3>
            <p className="text-sm text-[#6B7075] leading-relaxed">
              Publish text or uploaded image posts, reply in nested comment threads, bookmark
              favorites, and share internal signal links.
            </p>
          </div>
          <div className="border border-[#0A0A0A] p-6 bg-[#FCFFF9]">
            <Shield className="w-6 h-6 mb-3 text-[#F5005C]" />
            <h3 className="font-display font-bold text-lg uppercase mb-2">
              MODERATION & SAFETY
            </h3>
            <p className="text-sm text-[#6B7075] leading-relaxed">
              Keyword spam filter, report triage queue, content removal, and account suspension
              strictly enforced via backend RBAC routes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
