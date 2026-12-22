import { useEffect, useState } from 'react';
import { Eye, Search, Trash2 } from 'lucide-react';
import {
  deleteAdminResume,
  getAdminResume,
  getAdminResumes,
} from '../../services/admin.service.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

const personName = (user) => {
  const name = [user?.profile?.firstName, user?.profile?.lastName].filter(Boolean).join(' ');
  return name || '—';
};

const AdminResumes = () => {
  const [resumes, setResumes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [visibility, setVisibility] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadResumes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminResumes({
        page,
        limit: 20,
        search,
        templateId,
        visibility,
        from,
        to,
      });
      setResumes(response.data.data.resumes);
      setTemplates(response.data.data.templates);
      setPagination(response.data.data.pagination);
    } catch {
      setError('Failed to load resumes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadResumes(); }, [page, templateId, visibility, from, to]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    loadResumes();
  };

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      const response = await getAdminResume(id);
      setSelected(response.data.data.resume);
    } catch {
      setError('Failed to load resume details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const removeResume = async (resume) => {
    if (!window.confirm(`Delete "${resume.title}"? This action cannot be undone.`)) return;
    try {
      await deleteAdminResume(resume.id);
      setMessage('Resume deleted.');
      await loadResumes();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to delete resume.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-accent">Stage 3</p>
        <h1 className="mt-1 text-2xl font-bold text-brand-text sm:text-3xl">Resume management</h1>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card p-4">
        <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_150px_150px_150px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or user" className="h-10 w-full rounded-xl border border-brand-border pl-9 pr-3 text-sm outline-none focus:border-brand-accent" />
          </div>
          <select value={templateId} onChange={(event) => setTemplateId(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All templates</option>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
          <select value={visibility} onChange={(event) => setVisibility(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All visibility</option>
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private</option>
          </select>
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} aria-label="Created from" className="h-10 rounded-xl border border-brand-border px-3 text-sm" />
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} aria-label="Created to" className="h-10 rounded-xl border border-brand-border px-3 text-sm" />
          <button type="submit" className="btn-primary h-10 px-4">Search</button>
        </form>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-brand-border bg-brand-bg/60 text-xs uppercase tracking-wide text-brand-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Resume</th>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Template</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {resumes.map((resume) => (
                  <tr key={resume.id} className="text-sm">
                    <td className="px-5 py-4 font-medium text-brand-text">{resume.title}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-brand-text">{personName(resume.user)}</p>
                      <p className="text-xs text-brand-muted">{resume.user.email}</p>
                    </td>
                    <td className="px-5 py-4 text-brand-muted">{resume.template?.name || 'Default'}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${resume.isPublic ? 'bg-blue-100 text-blue-700' : 'bg-brand-bg text-brand-muted'}`}>
                        {resume.isPublic ? 'Public' : 'Private'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-brand-muted">{new Date(resume.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <button onClick={() => openDetails(resume.id)} className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-accent" title="View details"><Eye className="h-4 w-4" /></button>
                        <button onClick={() => removeResume(resume)} className="rounded-lg p-2 text-brand-muted hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!resumes.length && <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-brand-muted">No resumes match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-brand-border px-5 py-3">
          <p className="text-xs text-brand-muted">{pagination.total} resumes</p>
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
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-modal" onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-brand-text">{selected.title}</h2>
                <p className="text-sm text-brand-muted">{personName(selected.user)} · {selected.user.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg px-3 py-1 text-brand-muted hover:bg-brand-bg">Close</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Template</p><p className="mt-1 font-semibold">{selected.template?.name || 'Default'}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Visibility</p><p className="mt-1 font-semibold">{selected.isPublic ? 'Public' : 'Private'}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Created</p><p className="mt-1 font-semibold">{new Date(selected.createdAt).toLocaleString()}</p></div>
              <div className="rounded-xl border border-brand-border p-4"><p className="text-xs text-brand-muted">Versions / ATS analyses / Applications</p><p className="mt-1 font-semibold">{selected._count.versions} / {selected._count.atsAnalyses} / {selected._count.applications}</p></div>
            </div>
            <div className="mt-5 rounded-xl border border-brand-border p-4">
              <p className="mb-2 text-sm font-semibold text-brand-text">Authorized resume content preview</p>
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-brand-bg p-3 text-xs text-brand-muted">{JSON.stringify(selected.content, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminResumes;
