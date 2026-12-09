
/**
 * DashboardLayout — persistent shell for all authenticated pages.
 * Contains: separate collapsible sidebar, colored top navbar, main content.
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

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#142D24] rounded-2xl overflow-hidden">

      {/* Logo */}
      <div
        className={`flex items-center gap-2.5 px-4 py-5 border-b border-white/10 ${
          sidebarCollapsed ? 'justify-center' : ''
        }`}
      >
        <div className="w-9 h-9 bg-[#10B981] rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/20">
          <Sparkles className="w-5 h-5 text-white" />
        </div>

        {!sidebarCollapsed && (
          <span className="font-bold text-white text-base tracking-tight">
            CareerCraft <span className="text-[#34D399]">AI</span>
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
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
            <Icon className="shrink-0" style={{ width: '18px', height: '18px' }} />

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
              <Shield className="shrink-0" style={{ width: '18px', height: '18px' }} />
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
          <LogOut style={{ width: '18px', height: '18px' }} className="shrink-0" />
          {!sidebarCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F7F2]">

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 relative p-3
          transition-all duration-200
          ${sidebarCollapsed ? 'w-[88px]' : 'w-[268px]'}`}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed((v) => !v)}
          className="absolute -right-0.5 top-20 z-20 hidden lg:flex w-6 h-6 bg-[#10B981] rounded-full items-center justify-center hover:bg-[#059669] transition-colors cursor-pointer shadow-md"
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

      {/* Mobile sidebar overlay */}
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
              className="fixed top-0 left-0 h-full w-60 z-40 flex flex-col p-3 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Separate top header */}
        <div className="px-4 sm:px-6 pt-3 sm:pt-4 shrink-0">
          <header className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-r from-[#E1F5EA] via-[#F0FAF4] to-white shadow-sm">

            {/* Decorative background shapes */}
            <div className="absolute -right-8 -top-16 w-48 h-48 rounded-full bg-[#10B981]/10 pointer-events-none" />
            <div className="absolute right-32 -bottom-20 w-40 h-40 rounded-full bg-[#34D399]/10 pointer-events-none" />

            <div className="relative z-10 px-4 sm:px-6 h-[68px] flex items-center justify-between">

              {/* Mobile hamburger */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-[#142D24] hover:bg-emerald-100 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Header title */}
              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-[#142D24]">
                  Welcome back, {user?.profile?.firstName || 'there'}!
                </p>
                <p className="text-xs text-[#718078] mt-0.5">
                  Let's make progress on your career today.
                </p>
              </div>

              <div className="flex-1 lg:hidden" />

              {/* Right side actions */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white/80 border border-emerald-100 rounded-xl px-3 py-2 shadow-sm">
                  <div className="w-7 h-7 rounded-lg bg-[#10B981] flex items-center justify-center shadow-sm">
                    <Sparkles className="w-4 h-4 text-white" />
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
                <div className="w-10 h-10 rounded-xl bg-[#142D24] flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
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

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
