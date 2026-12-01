import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Building2, CalendarDays, ExternalLink, Plus, Search, Trash2, X } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import ConfirmDialog from '../../components/profile/ConfirmDialog.jsx';
import * as applicationService from '../../services/applications.service.js';

const STATUSES = ['INTERESTED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'REJECTED', 'ACCEPTED'];
const STATUS_LABELS = {
  INTERESTED: 'Interested',
  PREPARING: 'Preparing',
  APPLIED: 'Applied',
  INTERVIEW: 'Interview',
  REJECTED: 'Rejected',
  ACCEPTED: 'Accepted',
};
const STATUS_BADGES = {
  INTERESTED: 'badge-blue',
  PREPARING: 'badge-yellow',
  APPLIED: 'badge-orange',
  INTERVIEW: 'badge-green',
  REJECTED: 'badge-red',
  ACCEPTED: 'badge-green',
};

const emptyForm = {
  company: '', jobTitle: '', jobUrl: '', status: 'INTERESTED',
  applicationDate: '', deadline: '', interviewDate: '', notes: '',
};

const formatDate = (value) => value
  ? new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  : '';
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';

const ApplicationTracker = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await applicationService.getApplications(filter);
      setApplications(data.data.applications);
    } catch {
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
    
  };

  const openEdit = (application) => {
    setEditing(application);
    setForm({
      company: application.company,
      jobTitle: application.jobTitle,
      jobUrl: application.jobUrl || '',
      status: application.status,
      applicationDate: dateValue(application.applicationDate),
      deadline: dateValue(application.deadline),
      interviewDate: dateValue(application.interviewDate),
      notes: application.notes || '',
    });
    setModalOpen(true);
  };

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        applicationDate: form.applicationDate || null,
        deadline: form.deadline || null,
        interviewDate: form.interviewDate || null,
        jobUrl: form.jobUrl || null,
      };
      if (editing) {
        await applicationService.updateApplication(editing.id, payload);
        setSuccess('Application updated.');
      } else {
        await applicationService.createApplication(payload);
        setSuccess('Application added.');
      }
      setModalOpen(false);
      await load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save application.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await applicationService.deleteApplication(deleting.id);
      setApplications((current) => current.filter((item) => item.id !== deleting.id));
      setSuccess('Application deleted.');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete application.');
    } finally {
      setDeleteLoading(false);
      setDeleting(null);
    }
  };

  const visible = applications.filter((item) =>
    `${item.company} ${item.jobTitle}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-brand-text">Job Application Tracker</h1>
          <p className="text-brand-muted text-sm mt-1">{applications.length} applications</p>
        </div>
        <Button variant="primary" onClick={openCreate} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Application
        </Button>
      </div>

      {error && <Alert type="error" message={error} dismissible className="mb-4" />}
      {success && <Alert type="success" message={success} dismissible className="mb-4" />}

      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search company or job title..."
            className="form-input pl-9"
          />
        </div>
        <select value={filter} onChange={(event) => setFilter(event.target.value)} className="form-input md:w-44">
          <option value="">All statuses</option>
          {STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center min-h-[300px] items-center"><LoadingSpinner size="lg" /></div>
      ) : visible.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-16 h-16 bg-brand-orange/10 rounded-2xl flex items-center justify-center">
            <Briefcase className="w-8 h-8 text-brand-orange" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-brand-text">No applications yet</h2>
            <p className="text-sm text-brand-muted mt-1 max-w-xs">Track roles, deadlines, interviews, and application progress.</p>
          </div>
          <Button variant="primary" onClick={openCreate} className="flex items-center gap-2 mt-2">
            <Plus className="w-4 h-4" /> Add your first application
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map((application, index) => (
            <motion.div
              key={application.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
              className="card-hover"
              onClick={() => openEdit(application)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-brand-text truncate">{application.jobTitle}</p>
                  <p className="text-sm text-brand-muted flex items-center gap-1.5 mt-1 truncate">
                    <Building2 className="w-3.5 h-3.5 shrink-0" /> {application.company}
                  </p>
                </div>
                <span className={`badge ${STATUS_BADGES[application.status] ?? 'badge-gray'} shrink-0`}>
                  {STATUS_LABELS[application.status] ?? application.status}
                </span>
              </div>
              <div className="mt-4 space-y-2 text-xs text-brand-muted">
                {application.applicationDate && (
                  <p className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" /> Applied {formatDate(application.applicationDate)}</p>
                )}
                {application.deadline && (
                  <p className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" /> Deadline {formatDate(application.deadline)}</p>
                )}
                {application.interviewDate && (
                  <p className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" /> Interview {formatDate(application.interviewDate)}</p>
                )}
              </div>
              <div className="flex justify-end gap-1 mt-4 pt-3 border-t border-brand-border">
                {application.jobUrl && (
                  <a href={application.jobUrl} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()} className="btn-ghost btn-sm" title="Open job posting">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button onClick={(event) => { event.stopPropagation(); setDeleting(application); }} className="btn-ghost btn-sm hover:text-red-500" title="Delete application">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50" onClick={() => !saving && setModalOpen(false)} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} className="w-full max-w-xl max-h-[calc(100vh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-modal p-5 sm:p-6 pointer-events-auto" role="dialog" aria-modal="true">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-brand-text">{editing ? 'Edit application' : 'Add application'}</h2>
                  <button onClick={() => setModalOpen(false)} className="btn-ghost btn-sm" disabled={saving}><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Company *</label><input className="form-input" value={form.company} onChange={(event) => updateForm('company', event.target.value)} required /></div>
                    <div><label className="form-label">Job title *</label><input className="form-input" value={form.jobTitle} onChange={(event) => updateForm('jobTitle', event.target.value)} required /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Status</label><select className="form-input" value={form.status} onChange={(event) => updateForm('status', event.target.value)}>{STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}</select></div>
                    <div><label className="form-label">Job URL</label><input type="url" className="form-input" value={form.jobUrl} onChange={(event) => updateForm('jobUrl', event.target.value)} placeholder="https://" /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div><label className="form-label">Applied</label><input type="date" className="form-input" value={form.applicationDate} onChange={(event) => updateForm('applicationDate', event.target.value)} /></div>
                    <div><label className="form-label">Deadline</label><input type="date" className="form-input" value={form.deadline} onChange={(event) => updateForm('deadline', event.target.value)} /></div>
                    <div><label className="form-label">Interview</label><input type="date" className="form-input" value={form.interviewDate} onChange={(event) => updateForm('interviewDate', event.target.value)} /></div>
                  </div>
                  <div><label className="form-label">Notes</label><textarea className="form-input min-h-20 max-h-32 resize-y" value={form.notes} onChange={(event) => updateForm('notes', event.target.value)} placeholder="Contacts, preparation, follow-ups..." /></div>
                  <div className="sticky bottom-0 bg-white flex justify-end gap-3 pt-3 pb-1 border-t border-brand-border mt-1">
                    <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>Cancel</button>
                    <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Add application'}</Button>
                  </div>
                </form>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      <ConfirmDialog open={!!deleting} title="Delete application?" message={deleting ? `Remove ${deleting.jobTitle} at ${deleting.company}?` : ''} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={deleteLoading} />
    </div>
  );
};

export default ApplicationTracker;
