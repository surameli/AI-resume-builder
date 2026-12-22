import { useEffect, useState } from 'react';
import { Eye, Search, ShieldCheck, Trash2, UserX } from 'lucide-react';
import {
  deleteAdminUser,
  getAdminUser,
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../../services/admin.service.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

const nameFor = (user) => {
  const name = [user.profile?.firstName, user.profile?.lastName].filter(Boolean).join(' ');
  return name || '—';
};

const StatusBadge = ({ suspended }) => (
  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
    suspended ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
  }`}>
    {suspended ? 'Suspended' : 'Active'}
  </span>
);

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('createdAt-desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminUsers({ page, limit: 20, search, role, status, sort });
      setUsers(response.data.data.users);
      setPagination(response.data.data.pagination);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, [page, role, status, sort]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    loadUsers();
  };

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      const response = await getAdminUser(id);
      setSelected(response.data.data);
    } catch {
      setError('Failed to load user details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const act = async (action, successMessage) => {
    try {
      setError('');
      await action();
      setMessage(successMessage);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Action failed.');
    }
  };

  const changeRole = (user) => {
    const nextRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!window.confirm(`Change ${user.email}'s role to ${nextRole}?`)) return;
    act(() => updateAdminUserRole(user.id, nextRole), 'User role updated.');
  };

  const changeStatus = (user) => {
    const action = user.isSuspended ? 'reactivate' : 'suspend';
    if (!window.confirm(`${action === 'suspend' ? 'Suspend' : 'Reactivate'} ${user.email}?`)) return;
    act(() => updateAdminUserStatus(user.id, !user.isSuspended), `User ${action}d.`);
  };

  const removeUser = (user) => {
    if (!window.confirm(`Delete ${user.email}? This action cannot be undone.`)) return;
    act(() => deleteAdminUser(user.id), 'User deleted.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-accent">Stage 2</p>
        <h1 className="mt-1 text-2xl font-bold text-brand-text sm:text-3xl">User management</h1>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card p-4">
        <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_160px_160px_180px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email"
              className="h-10 w-full rounded-xl border border-brand-border pl-9 pr-3 text-sm outline-none focus:border-brand-accent"
            />
          </div>
          <select value={role} onChange={(event) => setRole(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All roles</option>
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="createdAt-desc">Newest first</option>
            <option value="createdAt-asc">Oldest first</option>
          </select>
          <button type="submit" className="btn-primary h-10 px-4">Search</button>
        </form>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="border-b border-brand-border bg-brand-bg/60 text-xs uppercase tracking-wide text-brand-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Registered</th>
                  <th className="px-5 py-3 font-semibold">Resumes</th>
                  <th className="px-5 py-3 font-semibold">Subscription</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {users.map((user) => (
                  <tr key={user.id} className="text-sm">
                    <td className="px-5 py-4 font-medium text-brand-text">{nameFor(user)}</td>
                    <td className="px-5 py-4 text-brand-muted">{user.email}</td>
                    <td className="px-5 py-4">{user.role}</td>
                    <td className="px-5 py-4"><StatusBadge suspended={user.isSuspended} /></td>
                    <td className="px-5 py-4 text-brand-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">{user._count.resumes}</td>
                    <td className="px-5 py-4">{user.subscription?.plan || '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openDetails(user.id)} className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-accent" title="View details"><Eye className="h-4 w-4" /></button>
                        <button onClick={() => changeRole(user)} className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-accent" title="Change role"><ShieldCheck className="h-4 w-4" /></button>
                        <button onClick={() => changeStatus(user)} className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-amber-700" title={user.isSuspended ? 'Reactivate' : 'Suspend'}><UserX className="h-4 w-4" /></button>
                        <button onClick={() => removeUser(user)} className="rounded-lg p-2 text-brand-muted hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr><td colSpan={8} className="px-5 py-16 text-center text-sm text-brand-muted">No users match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-brand-border px-5 py-3">
          <p className="text-xs text-brand-muted">{pagination.total} users</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="btn-secondary btn-sm disabled:opacity-50">Previous</button>
            <span className="text-xs text-brand-muted">Page {pagination.page} of {pagination.pages || 1}</span>
            <button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="btn-secondary btn-sm disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {detailLoading && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/20"><LoadingSpinner size="lg" /></div>}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-modal" onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-brand-text">{nameFor(selected.user)}</h2>
                <p className="text-sm text-brand-muted">{selected.user.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-3 py-1 text-brand-muted hover:bg-brand-bg">Close</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Role</p><p className="mt-1 font-semibold">{selected.user.role}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Account status</p><div className="mt-2"><StatusBadge suspended={selected.user.isSuspended} /></div></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Subscription</p><p className="mt-1 font-semibold">{selected.user.subscription?.plan || '—'} · {selected.user.subscription?.status || '—'}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Registered</p><p className="mt-1 font-semibold">{new Date(selected.user.createdAt).toLocaleString()}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Resumes / Cover letters / Applications</p><p className="mt-1 font-semibold">{selected.user._count.resumes} / {selected.user._count.coverLetters} / {selected.user._count.applications}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">AI requests</p><p className="mt-1 font-semibold">{selected.aiUsage.successfulRequests} successful · {selected.aiUsage.failedRequests} failed</p></div>
            </div>
            {selected.aiUsage.byFeature.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-sm font-semibold text-brand-text">Usage by feature</h3>
                <div className="space-y-2">
                  {selected.aiUsage.byFeature.map((item) => (
                    <div key={item.action} className="flex items-center justify-between rounded-lg bg-brand-bg px-3 py-2 text-sm">
                      <span>{item.action}</span><span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
