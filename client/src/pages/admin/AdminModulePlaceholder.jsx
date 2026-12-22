import { Construction } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const moduleDetails = {
  users: { label: 'User management', stage: 'Stage 2' },
  resumes: { label: 'Resume management', stage: 'Stage 3' },
  'cover-letters': { label: 'Cover letter management', stage: 'Stage 3' },
  jobs: { label: 'Job description management', stage: 'Stage 3' },
  templates: { label: 'Template management', stage: 'Stage 4' },
  'ai-usage': { label: 'AI usage monitoring', stage: 'Stage 5' },
  subscriptions: { label: 'Subscription management', stage: 'Stage 6' },
  applications: { label: 'Application management', stage: 'Stage 6' },
  feedback: { label: 'Feedback management', stage: 'Stage 7' },
  analytics: { label: 'Analytics', stage: 'Stage 7' },
  settings: { label: 'Admin settings', stage: 'Stage 8' },
};

const AdminModulePlaceholder = () => {
  const location = useLocation();
  const routeKey = location.pathname.split('/').filter(Boolean)[1];
  const details = moduleDetails[routeKey] || {
    label: 'Admin management module',
    stage: 'a later stage',
  };

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <Construction className="h-8 w-8" />
      </div>
      <h1 className="text-xl font-semibold text-brand-text">{details.label}</h1>
      <p className="max-w-sm text-sm text-brand-muted">
        This module is planned for {details.stage}. It is not included in the completed Stage 1 scope.
      </p>
      <Link to="/admin" className="btn-secondary btn-sm mt-2">
        ← Back to overview
      </Link>
    </div>
  );
};

export default AdminModulePlaceholder;
