import { useEffect, useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Activity, Briefcase, CreditCard, FileText, Mail, Sparkles, UserPlus, Users,
} from 'lucide-react';
import { getAdminAnalytics, getAdminDashboard } from '../../services/admin.service.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import Alert from '../../components/common/Alert.jsx';

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <p className="text-2xl font-bold text-brand-text">{value?.toLocaleString?.() ?? 0}</p>
      <p className="text-sm text-brand-muted">{label}</p>
    </div>
  </div>
);

const COLORS = ['#10B981', '#142D24', '#34D399', '#F59E0B', '#718078'];

const AdminOverview = () => {
  const [dashboard, setDashboard] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [dashboardResponse, analyticsResponse] = await Promise.all([
          getAdminDashboard(),
          getAdminAnalytics(range),
        ]);
        setDashboard(dashboardResponse.data.data);
        setAnalytics(analyticsResponse.data.data);
        setError('');
      } catch {
        setError('Failed to load admin dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [range]);

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = dashboard?.stats;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-accent">Platform control center</p>
          <h1 className="mt-1 text-2xl font-bold text-brand-text sm:text-3xl">Overview</h1>
        </div>
        <select
          value={range}
          onChange={(event) => setRange(event.target.value)}
          className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text outline-none focus:border-brand-accent"
          aria-label="Analytics range"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="12m">Last 12 months</option>
        </select>
      </div>

      {error && <Alert type="error" message={error} />}

      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Users} label="Registered users" value={stats.totalUsers} accent="bg-emerald-50 text-emerald-700" />
          <StatCard icon={Activity} label="Active users" value={stats.activeUsers} accent="bg-green-100 text-green-700" />
          <StatCard icon={FileText} label="Resumes generated" value={stats.totalResumes} accent="bg-[#142D24]/10 text-[#142D24]" />
          <StatCard icon={Mail} label="Cover letters" value={stats.totalCoverLetters} accent="bg-brand-accent/10 text-brand-accent" />
          <StatCard icon={Sparkles} label="AI requests" value={stats.totalAiRequests} accent="bg-violet-100 text-violet-700" />
          <StatCard icon={CreditCard} label="Subscriptions" value={stats.totalSubscriptions} accent="bg-amber-100 text-amber-700" />
          <StatCard icon={UserPlus} label="New users this month" value={stats.newUsersThisMonth} accent="bg-blue-100 text-blue-700" />
          <StatCard icon={Briefcase} label="Applications tracked" value={stats.totalApplications} accent="bg-sky-100 text-sky-700" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <h2 className="section-title mb-5">Platform growth</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.timeline || []}>
                <defs>
                  <linearGradient id="adminUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E8E1" />
                <XAxis dataKey="name" tick={{ fill: '#718078', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#718078', fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#10B981" fill="url(#adminUsers)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-5">Subscription distribution</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.subscriptions || []}
                  dataKey="count"
                  nameKey="plan"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {(analytics?.subscriptions || []).map((entry, index) => (
                    <Cell key={entry.plan} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <h2 className="section-title mb-5">Generation activity</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.timeline || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E8E1" />
                <XAxis dataKey="name" tick={{ fill: '#718078', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#718078', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="resumes" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="coverLetters" fill="#142D24" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="section-title mb-5">Most-used templates</h2>
          {dashboard?.popularTemplates?.length ? (
            <div className="space-y-3">
              {dashboard.popularTemplates.map((template) => (
                <div key={template.id} className="flex items-center justify-between rounded-xl border border-brand-border px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-brand-text">{template.name}</p>
                    <p className="text-xs text-brand-muted">{template.category}</p>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    {template.usageCount} uses
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-brand-muted">No active templates yet.</p>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">Recent activity</h2>
          <span className="text-xs text-brand-muted">Live database events</span>
        </div>
        {dashboard?.recentActivity?.length ? (
          <div className="divide-y divide-brand-border">
            {dashboard.recentActivity.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-text">{item.title}</p>
                  <p className="truncate text-xs text-brand-muted">{item.description}</p>
                </div>
                <time className="shrink-0 text-xs text-brand-muted">
                  {new Date(item.createdAt).toLocaleString()}
                </time>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-brand-muted">No recent platform activity.</p>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
