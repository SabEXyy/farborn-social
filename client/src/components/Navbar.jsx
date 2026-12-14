import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bookmark, Menu, ShieldAlert, User, X, PlusSquare, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, unreadNotifications } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHeroRoute = location.pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-5 pt-2.5 transition-all duration-200">
        <div
          className={`max-w-[90rem] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between transition-all duration-200 rounded-full ${
            isHeroRoute
              ? 'bg-transparent text-white border border-white/15'
              : 'liquid-glass-light text-[#0A0A0A] shadow-sm'
          }`}
        >
          {/* Left slot */}
          <nav className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden hud-link flex items-center gap-1.5 text-[11px] tracking-wider"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
              <span>EXPLORE</span>
            </button>

            <div className="hidden lg:flex items-center gap-6">
              <Link to="/feed" className="hud-link text-[11px] tracking-wider">
                [ FEED ]
              </Link>
              <Link to="/discover" className="hud-link text-[11px] tracking-wider">
                DISCOVER
              </Link>
              <Link to="/communities" className="hud-link text-[11px] tracking-wider">
                COMMUNITIES
              </Link>
            </div>
          </nav>

          {/* Center Pixel Emblem */}
          <Link
            to={user ? '/feed' : '/'}
            className="flex items-center gap-2.5 group"
            aria-label="FARBORN Home"
          >
            <svg
              width="28"
              height="16"
              viewBox="0 0 28 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-transform group-hover:scale-105"
            >
              <rect x="0" y="6" width="4" height="4" fill="currentColor" />
              <rect x="4" y="3" width="4" height="10" fill="currentColor" />
              <rect x="8" y="0" width="4" height="5" fill="currentColor" />
              <rect x="8" y="11" width="4" height="5" fill="currentColor" />
              <rect x="12" y="2" width="4" height="3" fill="#00FF85" />
              <rect x="12" y="11" width="4" height="3" fill="#00FF85" />
              <rect x="16" y="0" width="4" height="5" fill="currentColor" />
              <rect x="16" y="11" width="4" height="5" fill="currentColor" />
              <rect x="20" y="3" width="4" height="10" fill="currentColor" />
              <rect x="24" y="6" width="4" height="4" fill="currentColor" />
            </svg>
            <span className="font-display font-extrabold tracking-tight text-sm sm:text-base uppercase">
              FARBORN
            </span>
          </Link>

          {/* Right slot */}
          <div className="flex items-center gap-3 sm:gap-5">
            {user ? (
              <>
                <Link
                  to="/posts/new"
                  className="hidden sm:inline-flex items-center gap-1.5 hud-link text-[11px] px-2.5 py-1 border border-current"
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>POST</span>
                </Link>

                <Link
                  to="/saved"
                  className="hidden md:inline-flex items-center gap-1 hud-link text-[11px]"
                  title="Saved Posts"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">SAVED</span>
                </Link>

                <Link
                  to="/notifications"
                  className="relative inline-flex items-center gap-1 hud-link text-[11px]"
                  title="Notifications"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {unreadNotifications > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 bg-[#F5005C] text-white font-mono text-[9px] font-bold">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </Link>

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-flex items-center gap-1 hud-link text-[11px] text-[#F5005C]"
                    title="Moderator Console"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>MOD</span>
                  </Link>
                )}

                <Link
                  to={`/profile/${user.username}`}
                  className="inline-flex items-center gap-1.5 hud-link text-[11px]"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">@{user.username}</span>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="hud-link text-[11px] tracking-wider">
                  LOGIN
                </Link>
                <Link
                  to="/register"
                  className={`hud-link text-[11px] px-3 py-1.5 ${
                    isHeroRoute
                      ? 'bg-[#00FF85] text-[#000000] font-bold'
                      : 'bg-[#000000] text-white'
                  }`}
                >
                  JOIN
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Dark Liquid-Glass Mobile / Explore Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full liquid-glass-dark text-white p-6 flex flex-col justify-between border-r border-white/15">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/15">
                <span className="font-mono text-xs tracking-widest text-[#00FF85]">
                  [ NAVIGATION // CH-28 ]
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="text-[#F5005C] hover:opacity-80"
                  aria-label="Close drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Link to="/feed" className="hud-link text-sm py-2 border-b border-white/10">
                  / HOME FEED
                </Link>
                <Link to="/discover" className="hud-link text-sm py-2 border-b border-white/10">
                  / SEARCH & DISCOVER
                </Link>
                <Link to="/communities" className="hud-link text-sm py-2 border-b border-white/10">
                  / COMMUNITIES
                </Link>
                {user && (
                  <>
                    <Link to="/posts/new" className="hud-link text-sm py-2 border-b border-white/10 text-[#00FF85]">
                      / + NEW SIGNAL POST
                    </Link>
                    <Link to="/saved" className="hud-link text-sm py-2 border-b border-white/10">
                      / SAVED SIGNALS
                    </Link>
                    <Link to="/notifications" className="hud-link text-sm py-2 border-b border-white/10">
                      / NOTIFICATIONS ({unreadNotifications})
                    </Link>
                    <Link to={`/profile/${user.username}`} className="hud-link text-sm py-2 border-b border-white/10">
                      / PROFILE (@{user.username})
                    </Link>
                    <Link to="/settings" className="hud-link text-sm py-2 border-b border-white/10">
                      / ACCOUNT SETTINGS
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="hud-link text-sm py-2 border-b border-white/10 text-[#F5005C]">
                        / MODERATOR CONSOLE
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 bg-[#1C1C1C] border border-white/20 font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:border-[#F5005C] hover:text-[#F5005C]"
              >
                <LogOut className="w-4 h-4" />
                LOGOUT
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  className="w-full py-2.5 text-center border border-white/25 font-mono text-xs uppercase"
                >
                  LOGIN
                </Link>
                <Link
                  to="/register"
                  className="w-full py-2.5 text-center bg-[#00FF85] text-black font-mono text-xs font-bold uppercase"
                >
                  REGISTER NODE
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
