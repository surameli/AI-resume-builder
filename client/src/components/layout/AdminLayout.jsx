import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3, BriefcaseBusiness, ChevronLeft, ChevronRight, FileText,
  LayoutDashboard, LogOut, Mail, Menu, MessageSquareText, Settings,
  ShieldCheck, Sparkles, Users, CreditCard, ClipboardList, LifeBuoy,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/resumes', label: 'Resumes', icon: FileText },
  { to: '/admin/cover-letters', label: 'Cover Letters', icon: Mail },
  { to: '/admin/jobs', label: 'Job Descriptions', icon: BriefcaseBusiness },
  { to: '/admin/templates', label: 'Templates', icon: ClipboardList },
  { to: '/admin/ai-usage', label: 'AI Usage', icon: Sparkles },
  { to: '/admin/applications', label: 'Applications', icon: BarChart3 },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquareText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const AdminLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const Sidebar = () => (
    <div className="flex h-full flex-col bg-brand-dark text-white">
      <div className={`flex h-[68px] items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-accent">
          <ShieldCheck className="h-5 w-5" />
        </div>
        {!collapsed && (
          <div className="ml-3 min-w-0">
            <p className="font-bold leading-tight">CareerCraft AI</p>
            <p className="text-[11px] text-emerald-100/60">Admin console</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200/40">
            Administration
          </p>
        )}
        {navItems.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center rounded-xl py-2.5 text-sm font-medium transition-colors ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3'
              } ${isActive ? 'bg-brand-accent text-white shadow-lg shadow-emerald-950/20' : 'text-emerald-50/70 hover:bg-white/10 hover:text-white'}`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-accent/20 text-sm font-bold text-brand-accent-light">
              {user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.profile?.firstName ? `${user.profile.firstName} ${user.profile.lastName ?? ''}`.trim() : 'Administrator'}
              </p>
              <p className="truncate text-xs text-emerald-100/50">{user?.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium text-emerald-50/70 transition-colors hover:bg-red-500/15 hover:text-red-300 ${
            collapsed ? 'justify-center px-2' : 'gap-3 px-3'
          }`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-brand-bg">
      <aside className={`hidden shrink-0 transition-[width] duration-200 lg:block ${collapsed ? 'w-[78px]' : 'w-[260px]'}`}>
        <Sidebar />
      </aside>

      <button
        onClick={() => setCollapsed((value) => !value)}
        className="fixed bottom-5 z-30 hidden h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-white text-brand-muted shadow-card lg:flex"
        style={{ left: collapsed ? '62px' : '244px' }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] lg:hidden"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-brand-border bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-text lg:hidden"
              aria-label="Open admin navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-brand-text">CareerCraft AI</p>
              <p className="text-xs text-brand-muted">Administration</p>
            </div>
          </div>
          <LifeBuoy className="h-5 w-5 text-brand-muted" />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
