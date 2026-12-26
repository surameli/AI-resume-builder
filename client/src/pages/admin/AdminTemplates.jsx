import { useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  createAdminTemplate,
  deleteAdminTemplate,
  getAdminTemplate,
  getAdminTemplates,
  updateAdminTemplate,
} from '../../services/admin.service.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

const emptyForm = {
  name: '',
  slug: '',
  category: '',
  description: '',
  previewUrl: '',
  configurationText: '{}',
  isPremium: false,
  isActive: true,
  displayOrder: 0,
};

const AdminTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [access, setAccess] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminTemplates({ page, limit: 20, search, category, access, status });
      setTemplates(response.data.data.templates);
      setCategories(response.data.data.categories);
      setPagination(response.data.data.pagination);
    } catch {
      setError('Failed to load templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTemplates(); }, [page, category, access, status]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    loadTemplates();
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = async (template) => {
    try {
      const response = await getAdminTemplate(template.id);
      const item = response.data.data.template;
      setEditingId(item.id);
      setForm({
        name: item.name || '',
        slug: item.slug || '',
        category: item.category || '',
        description: item.description || '',
        previewUrl: item.previewUrl || '',
        configurationText: JSON.stringify(item.configuration || {}, null, 2),
        isPremium: item.isPremium,
        isActive: item.isActive,
        displayOrder: item.displayOrder,
      });
      setFormOpen(true);
    } catch {
      setError('Failed to load template.');
    }
  };

  const saveTemplate = async (event) => {
    event.preventDefault();
    let configuration;
    try {
      configuration = JSON.parse(form.configurationText || '{}');
    } catch {
      setError('Configuration must be valid JSON.');
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      category: form.category,
      description: form.description || null,
      previewUrl: form.previewUrl || null,
      configuration,
      isPremium: form.isPremium,
      isActive: form.isActive,
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      setError('');
      if (editingId) await updateAdminTemplate(editingId, payload);
      else await createAdminTemplate(payload);
      setMessage(editingId ? 'Template updated.' : 'Template created.');
      setFormOpen(false);
      await loadTemplates();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save template.');
    }
  };

  const removeTemplate = async (template) => {
    if (!window.confirm(`Delete "${template.name}"? Existing resumes will become unassigned from this template.`)) return;
    try {
      await deleteAdminTemplate(template.id);
      setMessage('Template deleted.');
      await loadTemplates();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to delete template.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-accent">Stage 4</p>
          <h1 className="mt-1 text-2xl font-bold text-brand-text sm:text-3xl">Template management</h1>
        </div>
        <button onClick={openCreate} className="btn-primary inline-flex h-10 items-center gap-2 px-4"><Plus className="h-4 w-4" />Add template</button>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card p-4">
        <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_150px_150px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search templates" className="h-10 w-full rounded-xl border border-brand-border pl-9 pr-3 text-sm outline-none focus:border-brand-accent" />
          </div>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select value={access} onChange={(event) => setAccess(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All access</option>
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm">
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <button type="submit" className="btn-primary h-10 px-4">Search</button>
        </form>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? <div className="flex min-h-[260px] items-center justify-center"><LoadingSpinner size="lg" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-brand-border bg-brand-bg/60 text-xs uppercase tracking-wide text-brand-muted">
                <tr>
                  <th className="px-5 py-3">Template</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Access</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Uses</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {templates.map((template) => (
                  <tr key={template.id} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-medium text-brand-text">{template.name}</p>
                      <p className="text-xs text-brand-muted">{template.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-brand-muted">{template.category}</td>
                    <td className="px-5 py-4">{template.isPremium ? 'Premium' : 'Free'}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${template.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-bg text-brand-muted'}`}>
                        {template.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">{template._count.resumes}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(template)} className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-accent" title="Edit"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => removeTemplate(template)} className="rounded-lg p-2 text-brand-muted hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!templates.length && <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-brand-muted">No templates match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-brand-border px-5 py-3">
          <p className="text-xs text-brand-muted">{pagination.total} templates</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="btn-secondary btn-sm disabled:opacity-50">Previous</button>
            <span className="text-xs text-brand-muted">Page {pagination.page} of {pagination.pages || 1}</span>
            <button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="btn-secondary btn-sm disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setFormOpen(false)}>
          <form onSubmit={saveTemplate} onClick={(event) => event.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-modal">
            <h2 className="mb-5 text-xl font-bold text-brand-text">{editingId ? 'Edit template' : 'Add template'}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-brand-text">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 h-10 w-full rounded-xl border border-brand-border px-3" /></label>
              <label className="text-sm font-medium text-brand-text">Slug<input value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} placeholder="Generated from name" className="mt-1 h-10 w-full rounded-xl border border-brand-border px-3" /></label>
              <label className="text-sm font-medium text-brand-text">Category<input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-1 h-10 w-full rounded-xl border border-brand-border px-3" /></label>
              <label className="text-sm font-medium text-brand-text">Display order<input type="number" value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: event.target.value })} className="mt-1 h-10 w-full rounded-xl border border-brand-border px-3" /></label>
              <label className="text-sm font-medium text-brand-text sm:col-span-2">Preview URL<input type="url" value={form.previewUrl} onChange={(event) => setForm({ ...form, previewUrl: event.target.value })} className="mt-1 h-10 w-full rounded-xl border border-brand-border px-3" /></label>
              <label className="text-sm font-medium text-brand-text sm:col-span-2">Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-brand-border px-3 py-2" /></label>
              <label className="text-sm font-medium text-brand-text sm:col-span-2">Configuration (JSON)<textarea value={form.configurationText} onChange={(event) => setForm({ ...form, configurationText: event.target.value })} rows={8} className="mt-1 w-full rounded-xl border border-brand-border px-3 py-2 font-mono text-xs" /></label>
              <label className="flex items-center gap-2 text-sm text-brand-text"><input type="checkbox" checked={form.isPremium} onChange={(event) => setForm({ ...form, isPremium: event.target.checked })} />Premium template</label>
              <label className="flex items-center gap-2 text-sm text-brand-text"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />Active</label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary btn-sm">Cancel</button>
              <button type="submit" className="btn-primary btn-sm">Save template</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminTemplates;
