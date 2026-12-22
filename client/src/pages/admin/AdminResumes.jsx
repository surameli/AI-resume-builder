
import { useEffect, useState } from 'react';
import {
  Eye,
  Search,
  Trash2,
  X,
  FileText,
  UserRound,
  BriefcaseBusiness,
  GraduationCap,
  FolderOpen,
  Award,
  Code2,
  CalendarDays,
  Globe,
  Lock,
  ExternalLink,
} from 'lucide-react';

import {
  deleteAdminResume,
  getAdminResume,
  getAdminResumes,
} from '../../services/admin.service.js';

import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';

// ============================================
// HELPERS
// ============================================

const personName = (user) => {
  const name = [
    user?.profile?.firstName,
    user?.profile?.lastName,
  ].filter(Boolean).join(' ');

  return name || 'Unknown User';
};

const formatDate = (date) => {
  if (!date) return '';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const formatFullDate = (date) => {
  if (!date) return 'Not available';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return 'Not available';

  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const getResumeContent = (content) => {
  if (!content) return {};

  if (typeof content === 'string') {
    try {
      const parsed = JSON.parse(content);

      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  return typeof content === 'object' && !Array.isArray(content)
    ? content
    : {};
};

// ============================================
// REUSABLE COMPONENTS
// ============================================

const EmptyState = ({ text = 'No information provided.' }) => (
  <p className="text-sm italic text-brand-muted">{text}</p>
);

const SkillTags = ({ skills }) => {
  if (!Array.isArray(skills) || skills.length === 0) {
    return <EmptyState text="No skills added." />;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill, index) => (
        <span
          key={`${skill}-${index}`}
          className="rounded-lg bg-brand-accent/10 px-3 py-1.5 text-sm font-medium text-brand-accent"
        >
          {skill}
        </span>
      ))}
    </div>
  );
};

const Section = ({ title, icon: Icon, children }) => (
  <section className="space-y-4">
    <div className="flex items-center gap-2 border-b border-brand-border pb-3">
      {Icon && (
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent">
          <Icon size={17} />
        </div>
      )}

      <h3 className="text-base font-bold text-brand-text">
        {title}
      </h3>
    </div>

    {children}
  </section>
);

const InfoCard = ({ label, value, icon: Icon }) => (
  <div className="rounded-xl border border-brand-border bg-white p-4">
    <div className="flex items-center gap-2 text-brand-muted">
      {Icon && <Icon size={15} />}

      <p className="text-xs font-medium">{label}</p>
    </div>

    <p className="mt-2 break-words text-sm font-semibold text-brand-text">
      {value}
    </p>
  </div>
);

// ============================================
// RESUME CONTENT PREVIEW
// ============================================

const ResumeContentPreview = ({ content }) => {
  const data = getResumeContent(content);

  const skills = Array.isArray(data.skills) ? data.skills : [];
  const experiences = Array.isArray(data.experiences) ? data.experiences : [];
  const education = Array.isArray(data.education) ? data.education : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const certifications = Array.isArray(data.certifications)
    ? data.certifications
    : [];
  const customSections = Array.isArray(data.customSections)
    ? data.customSections
    : [];

  return (
    <div className="space-y-8">

      {/* PROFESSIONAL SUMMARY */}
      <Section title="Professional Summary" icon={FileText}>
        {data.summary ? (
          <p className="text-sm leading-7 text-brand-muted">
            {data.summary}
          </p>
        ) : (
          <EmptyState text="No professional summary provided." />
        )}
      </Section>

      {/* SKILLS */}
      <Section title="Skills & Expertise" icon={Code2}>
        <SkillTags skills={skills} />
      </Section>

      {/* WORK EXPERIENCE */}
      <Section title="Work Experience" icon={BriefcaseBusiness}>
        {experiences.length > 0 ? (
          <div className="space-y-6">
            {experiences.map((experience, index) => (
              <div
                key={index}
                className="relative border-l-2 border-brand-accent/30 pl-5"
              >
                <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-brand-accent bg-white" />

                <h4 className="font-semibold text-brand-text">
                  {experience.jobTitle || 'Position not specified'}
                </h4>

                <p className="mt-1 text-sm font-medium text-brand-accent">
                  {experience.company || 'Company not specified'}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-muted">
                  {experience.location && (
                    <span>{experience.location}</span>
                  )}

                  <span>
                    {formatDate(experience.startDate) || 'Start date not specified'}
                    {' – '}
                    {experience.isCurrent
                      ? 'Present'
                      : formatDate(experience.endDate) || 'End date not specified'}
                  </span>

                  {experience.isCurrent && (
                    <span className="rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
                      Current Position
                    </span>
                  )}
                </div>

                {Array.isArray(experience.bulletPoints) &&
                  experience.bulletPoints.length > 0 && (
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-brand-muted">
                      {experience.bulletPoints.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="No work experience added." />
        )}
      </Section>

      {/* EDUCATION */}
      <Section title="Education" icon={GraduationCap}>
        {education.length > 0 ? (
          <div className="space-y-5">
            {education.map((item, index) => (
              <div key={index}>
                <h4 className="font-semibold text-brand-text">
                  {item.degree || 'Degree not specified'}
                </h4>

                <p className="mt-1 text-sm font-medium text-brand-accent">
                  {item.institution || 'Institution not specified'}
                </p>

                <p className="mt-1 text-sm text-brand-muted">
                  {item.fieldOfStudy || 'Field of study not specified'}
                </p>

                <p className="mt-1 text-xs text-brand-muted">
                  {formatDate(item.startDate) || 'Start date not specified'}
                  {' – '}
                  {formatDate(item.graduationDate) || 'Graduation date not specified'}
                </p>

                {item.description && (
                  <p className="mt-3 text-sm leading-6 text-brand-muted">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="No education information added." />
        )}
      </Section>

      {/* PROJECTS */}
      <Section title="Projects & Portfolio" icon={FolderOpen}>
        {projects.length > 0 ? (
          <div className="space-y-5">
            {projects.map((project, index) => (
              <div
                key={index}
                className="rounded-xl border border-brand-border p-4"
              >
                <h4 className="font-semibold text-brand-text">
                  {project.name || 'Untitled Project'}
                </h4>

                {project.description && (
                  <p className="mt-2 text-sm leading-6 text-brand-muted">
                    {project.description}
                  </p>
                )}

                {Array.isArray(project.technologies) &&
                  project.technologies.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold text-brand-muted">
                        TECHNOLOGIES
                      </p>

                      <SkillTags skills={project.technologies} />
                    </div>
                  )}

                {project.projectUrl && (
                  <a
                    href={project.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-accent hover:underline"
                  >
                    Visit Project
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="No projects added." />
        )}
      </Section>

      {/* CERTIFICATIONS */}
      <Section title="Certifications" icon={Award}>
        {certifications.length > 0 ? (
          <div className="space-y-4">
            {certifications.map((cert, index) => (
              <div key={index}>
                <h4 className="font-semibold text-brand-text">
                  {cert.name || cert.title || 'Certification'}
                </h4>

                <p className="mt-1 text-sm text-brand-muted">
                  {cert.issuer || cert.organization || 'Issuer not specified'}
                </p>

                {cert.date && (
                  <p className="mt-1 text-xs text-brand-muted">
                    {formatDate(cert.date)}
                  </p>
                )}

                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-brand-accent hover:underline"
                  >
                    View Certificate
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState text="No certifications added." />
        )}
      </Section>

      {/* CUSTOM SECTIONS */}
      {customSections.length > 0 && (
        <Section title="Additional Information" icon={FileText}>
          <div className="space-y-5">
            {customSections.map((section, index) => (
              <div key={index}>
                <h4 className="font-semibold text-brand-text">
                  {section.title || section.name || 'Additional Section'}
                </h4>

                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-brand-muted">
                  {section.content || section.description || 'No details provided.'}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

    </div>
  );
};

// ============================================
// MAIN ADMIN RESUMES PAGE
// ============================================

const AdminResumes = () => {
  const [resumes, setResumes] = useState([]);
  const [templates, setTemplates] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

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

  // ============================================
  // LOAD RESUMES
  // ============================================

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

  useEffect(() => {
    loadResumes();
  }, [page, templateId, visibility, from, to]);

  // ============================================
  // SEARCH
  // ============================================

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);

    if (page === 1) {
      loadResumes();
    }
  };

  // ============================================
  // VIEW RESUME DETAILS
  // ============================================

  const openDetails = async (id) => {
    try {
      setDetailLoading(true);
      setError('');

      const response = await getAdminResume(id);

      setSelected(response.data.data.resume);

    } catch {
      setError('Failed to load resume details.');
    } finally {
      setDetailLoading(false);
    }
  };

  // ============================================
  // DELETE RESUME
  // ============================================

  const removeResume = async (resume) => {
    if (
      !window.confirm(
        `Delete "${resume.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await deleteAdminResume(resume.id);

      setMessage('Resume deleted successfully.');
      setError('');

      await loadResumes();

    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        'Failed to delete resume.'
      );
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div>
        <p className="text-sm font-medium text-brand-accent">
          Stage 3
        </p>

        <h1 className="mt-1 text-2xl font-bold text-brand-text sm:text-3xl">
          Resume Management
        </h1>

        <p className="mt-2 text-sm text-brand-muted">
          Manage, review, and monitor user resumes.
        </p>
      </div>

      {/* NOTIFICATIONS */}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="card p-4">
        <form
          onSubmit={submitSearch}
          className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_180px_150px_150px_150px_auto]"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or user"
              className="h-10 w-full rounded-xl border border-brand-border pl-9 pr-3 text-sm outline-none focus:border-brand-accent"
            />
          </div>

          <select
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value)}
            className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm"
          >
            <option value="">All templates</option>

            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>

          <select
            value={visibility}
            onChange={(event) => setVisibility(event.target.value)}
            className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm"
          >
            <option value="">All visibility</option>
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private</option>
          </select>

          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            aria-label="Created from"
            className="h-10 rounded-xl border border-brand-border px-3 text-sm"
          />

          <input
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            aria-label="Created to"
            className="h-10 rounded-xl border border-brand-border px-3 text-sm"
          />

          <button type="submit" className="btn-primary h-10 px-4">
            Search
          </button>
        </form>
      </div>

      {/* RESUMES TABLE */}
      <div className="card overflow-hidden p-0">

        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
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

                    <td className="px-5 py-4 font-medium text-brand-text">
                      {resume.title}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-brand-text">
                        {personName(resume.user)}
                      </p>

                      <p className="text-xs text-brand-muted">
                        {resume.user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-brand-muted">
                      {resume.template?.name || 'Default'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          resume.isPublic
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-brand-bg text-brand-muted'
                        }`}
                      >
                        {resume.isPublic ? 'Public' : 'Private'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-brand-muted">
                      {formatFullDate(resume.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-1">

                        <button
                          onClick={() => openDetails(resume.id)}
                          className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-accent"
                          title="View details"
                          aria-label="View resume details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => removeResume(resume)}
                          className="rounded-lg p-2 text-brand-muted hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                          aria-label="Delete resume"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}

                {!resumes.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-16 text-center text-sm text-brand-muted"
                    >
                      No resumes match these filters.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex items-center justify-between border-t border-brand-border px-5 py-3">

          <p className="text-xs text-brand-muted">
            {pagination.total} resumes
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => value - 1)}
              className="btn-secondary btn-sm disabled:opacity-50"
            >
              Previous
            </button>

            <span className="text-xs text-brand-muted">
              Page {pagination.page} of {pagination.pages || 1}
            </span>

            <button
              disabled={page >= pagination.pages || loading}
              onClick={() => setPage((value) => value + 1)}
              className="btn-secondary btn-sm disabled:opacity-50"
            >
              Next
            </button>

          </div>
        </div>

      </div>

      {/* DETAIL LOADING */}
      {detailLoading && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/30">
          <div className="rounded-2xl bg-white p-6 shadow-modal items-center justify-center">
            <LoadingSpinner size="lg" />
            <p className="mt-3 text-sm text-brand-muted">
              Loading resume details...
            </p>
          </div>
        </div>
      )}

      {/* RESUME DETAILS MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-modal"
            onClick={(event) => event.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between gap-4 border-b border-brand-border p-5 sm:p-6">

              <div className="flex min-w-0 items-start gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
                  <FileText size={24} />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-brand-text sm:text-xl">
                    {selected.title}
                  </h2>

                  <p className="mt-1 text-sm text-brand-muted">
                    {personName(selected.user)}
                  </p>

                  <p className="text-xs text-brand-muted">
                    {selected.user?.email}
                  </p>
                </div>

              </div>

              <button
                onClick={() => setSelected(null)}
                className="shrink-0 rounded-lg p-2 text-brand-muted transition hover:bg-brand-bg hover:text-brand-text"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

            </div>

            {/* MODAL BODY */}
            <div className="overflow-y-auto p-5 sm:p-6">

              {/* RESUME INFORMATION */}
              <div className="mb-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                <InfoCard
                  label="Template"
                  value={selected.template?.name || 'Default'}
                  icon={FileText}
                />

                <InfoCard
                  label="Visibility"
                  value={selected.isPublic ? 'Public' : 'Private'}
                  icon={selected.isPublic ? Globe : Lock}
                />

                <InfoCard
                  label="Created"
                  value={formatFullDate(selected.createdAt)}
                  icon={CalendarDays}
                />

                <InfoCard
                  label="Resume Versions"
                  value={selected._count?.versions ?? 0}
                  icon={FileText}
                />

              </div>

              {/* CANDIDATE INFORMATION */}
              <div className="mb-7 rounded-xl border border-brand-border bg-brand-bg/40 p-4">

                <div className="mb-4 flex items-center gap-2">
                  <UserRound size={18} className="text-brand-accent" />

                  <h3 className="font-bold text-brand-text">
                    Candidate Information
                  </h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <p className="text-xs text-brand-muted">
                      Full Name
                    </p>

                    <p className="mt-1 text-sm font-semibold text-brand-text">
                      {personName(selected.user)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-brand-muted">
                      Email Address
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-brand-text">
                      {selected.user?.email || 'Not available'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-brand-muted">
                      Professional Title
                    </p>

                    <p className="mt-1 text-sm font-semibold text-brand-text">
                      {selected.user?.profile?.professionalTitle || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-brand-muted">
                      Account Status
                    </p>

                    <p className="mt-1 text-sm font-semibold text-brand-text">
                      {selected.user?.isSuspended ? 'Suspended' : 'Active'}
                    </p>
                  </div>

                </div>
              </div>

              {/* RESUME CONTENT */}
              <div className="rounded-xl border border-brand-border p-4 sm:p-6">

                <div className="mb-7">
                  <h3 className="text-lg font-bold text-brand-text">
                    Resume Content
                  </h3>

                  <p className="mt-1 text-sm text-brand-muted">
                    Organized overview of the candidate's professional information.
                  </p>
                </div>

                <ResumeContentPreview content={selected.content} />

              </div>

              {/* USAGE STATISTICS */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">

                <InfoCard
                  label="ATS Analyses"
                  value={selected._count?.atsAnalyses ?? 0}
                  icon={Code2}
                />

                <InfoCard
                  label="Job Applications"
                  value={selected._count?.applications ?? 0}
                  icon={BriefcaseBusiness}
                />

              </div>

            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-brand-border bg-white p-4">
              <button
                onClick={() => setSelected(null)}
                className="btn-secondary px-5 py-2"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminResumes;
