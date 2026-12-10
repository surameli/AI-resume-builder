
/**
 * DashboardLayout — persistent shell for all authenticated pages.
 * Contains: separate collapsible sidebar, branded header, main content.
 * Responsive: sidebar collapses to overlay on mobile.
 */
import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, User, FileText, Briefcase, Layout,
  Mail, BarChart2, Send, MessageSquare, Settings,
  Sparkles, LogOut, Menu, ChevronRight, Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/profile', icon: User, label: 'My Profile' },
  { to: '/resumes', icon: FileText, label: 'Resumes' },
  { to: '/job-analyzer', icon: Briefcase, label: 'Job Analyzer' },
  { to: '/templates', icon: Layout, label: 'Templates' },
  { to: '/cover-letters', icon: Mail, label: 'Cover Letters' },
  { to: '/ats-checker', icon: BarChart2, label: 'ATS Checker' },
  { to: '/applications', icon: Send, label: 'Applications' },
  { to: '/career-assistant', icon: MessageSquare, label: 'AI Assistant' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // Sidebar contains navigation only — no brand logo.
  const SidebarContent = () => (
    <div className="flex flex-col h-full w-full bg-[#142D24] rounded-none overflow-hidden">

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-1">

        {!sidebarCollapsed && (
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-300/50 px-3 mb-3">
            Workspace
          </p>
        )}

        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-[#10B981] text-white shadow-md shadow-emerald-950/20'
                  : 'text-emerald-50/70 hover:bg-white/10 hover:text-white'
              }`
            }
            title={sidebarCollapsed ? label : undefined}
          >
            <Icon
              className="shrink-0"
              style={{ width: '18px', height: '18px' }}
            />

            {!sidebarCollapsed && (
              <span className="truncate">{label}</span>
            )}

            {!sidebarCollapsed && (
              <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-0 group-hover:opacity-70 transition-opacity" />
            )}
          </NavLink>
        ))}

        {/* Admin link */}
        {user?.role === 'ADMIN' && (
          <>
            {!sidebarCollapsed && (
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-300/50 px-3 mt-6 mb-3">
                Administration
              </p>
            )}

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#10B981] text-white shadow-md'
                    : 'text-emerald-50/70 hover:bg-white/10 hover:text-white'
                }`
              }
              title={sidebarCollapsed ? 'Admin' : undefined}
            >
              <Shield
                className="shrink-0"
                style={{ width: '18px', height: '18px' }}
              />
              {!sidebarCollapsed && <span>Admin</span>}
            </NavLink>
          </>
        )}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-white/10 p-3">

        {!sidebarCollapsed && (
          <div className="flex items-center gap-3 px-2 py-3 mb-2 rounded-xl bg-white/5">
            <div className="w-9 h-9 rounded-full bg-[#10B981]/20 flex items-center justify-center shrink-0 overflow-hidden">
              {user?.profile?.photoUrl ? (
                <img
                  src={user.profile.photoUrl}
                  alt={user?.profile?.firstName}
                  className="w-9 h-9 rounded-full object-cover"
                />
              ) : (
                <span className="text-[#34D399] text-sm font-bold">
                  {user?.profile?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.profile?.firstName} {user?.profile?.lastName}
              </p>
              <p className="text-xs text-emerald-100/50 truncate">
                {user?.email}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-50/70 hover:bg-red-500/15 hover:text-red-300 transition-all"
          title={sidebarCollapsed ? 'Sign out' : undefined}
        >
          <LogOut
            style={{ width: '18px', height: '18px' }}
            className="shrink-0"
          />
          {!sidebarCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F5F7F2]">

      {/* Full-width Header */}
      <div className="w-full shrink-0">
        <header className="relative w-full overflow-hidden rounded-none border border-emerald-100 bg-gradient-to-r from-[#E1F5EA] via-[#F0FAF4] to-white shadow-sm">

          {/* Decorative background */}
          <div className="absolute -right-8 -top-16 w-48 h-48 rounded-full bg-[#10B981]/10 pointer-events-none" />
          <div className="absolute right-32 -bottom-20 w-40 h-40 rounded-full bg-[#34D399]/10 pointer-events-none" />

          <div className="relative z-10 px-4 sm:px-6 h-[68px] flex items-center justify-between">

            {/* Brand */}
            <div className="flex items-center gap-3">

              {/* Mobile menu */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-[#142D24] hover:bg-emerald-100 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* CareerCraft AI Logo */}
              <div className="w-10 h-10 bg-[#142D24] rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/15">
                <FileText className="w-5 h-5 text-[#34D399]" strokeWidth={2.2} />
              </div>

              {/* Brand name */}
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#142D24]">
                  CareerCraft <span className="text-[#10B981]">AI</span>
                </h1>
                <p className="text-[11px] text-[#718078]">
                  Your career, your future.
                </p>
              </div>
            </div>

            {/* Plan and avatar */}
            <div className="flex items-center gap-3">

              <div className="flex items-center gap-2 bg-white/80 border border-emerald-100 rounded-xl px-3 py-2 shadow-sm">
                 <div className="w-8 h-8 bg-[#142D24] rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/15">
                <FileText className="w-3 h-3 text-[#34D399]" strokeWidth={2.2} />
              </div>

                <div>
                  <p className="text-[10px] text-[#718078] leading-tight">
                    Current plan
                  </p>
                  <span className="text-xs font-bold text-[#142D24] capitalize">
                    {user?.subscription?.plan?.toLowerCase() ?? 'free'} plan
                  </span>
                </div>
              </div>

              {/* User avatar */}
              <div className="w-10 h-10 rounded-xl bg-[#3a9473] flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                {user?.profile?.photoUrl ? (
                  <img
                    src={user.profile.photoUrl}
                    alt={user?.profile?.firstName || 'Profile'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white text-sm font-bold">
                    {user?.profile?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Layout below header */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 relative transition-all duration-200 ${
            sidebarCollapsed ? 'w-[88px]' : 'w-[268px]'
          }`}
        >
          {/* Collapse button */}
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="absolute -right-0.5 top-8 z-20 hidden lg:flex w-6 h-6 bg-[#10B981] rounded-full items-center justify-center hover:bg-[#059669] transition-colors shadow-md"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronRight
              className={`w-3.5 h-3.5 text-white transition-transform ${
                sidebarCollapsed ? '' : 'rotate-180'
              }`}
            />
          </button>

          <SidebarContent />
        </aside>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />

              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="fixed top-0 left-0 h-full w-60 z-40 flex flex-col lg:hidden"
              >
                <SidebarContent />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 min-w-0 min-h-0 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            {children}
          </div>
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;
