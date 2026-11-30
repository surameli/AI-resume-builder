import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Briefcase, CheckCircle2, FileText, Sparkles,
  AlertTriangle, CircleCheck, Lightbulb, Target,
} from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Alert from '../../components/common/Alert.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import * as resumeService from '../../services/resumes.service.js';
import * as jobsService from '../../services/jobs.service.js';

const ATSChecker = () => {
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jobDescriptionId, setJobDescriptionId] = useState('');
  const [rawJobText, setRawJobText] = useState('');
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    Promise.all([resumeService.getResumes(), jobsService.getJobs()])
      .then(([resumeResponse, jobResponse]) => {
        setResumes(resumeResponse.data.data.resumes || []);
        setJobs(jobResponse.data.data.jobs || []);
      })
      .catch(() => setError('Failed to load your resumes and job descriptions.'))
      .finally(() => setLoadingOptions(false));
  }, []);

  const handleAnalyze = async () => {
    if (!resumeId) {
      setError('Select a resume to check.');
      return;
    }
    if (!jobDescriptionId && !rawJobText.trim()) {
      setError('Select a saved job or paste a job description.');
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);
    try {
      const { data } = await resumeService.analyzeATS({
        resumeId,
        jobDescriptionId: jobDescriptionId || null,
        rawJobText: jobDescriptionId ? null : rawJobText,
      });
      setResult(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to analyze this resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-500';
  };

  if (loadingOptions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-text">ATS Resume Checker</h1>
        <p className="text-brand-muted text-sm mt-1">
          Compare your resume against a job and improve its chances of passing ATS screening.
        </p>
      </div>

      {error && <Alert type="error" message={error} dismissible onDismiss={() => setError('')} className="mb-5" />}

      <div className="grid lg:grid-cols-[380px_minmax(0,1fr)] gap-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card h-fit"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-brand-orange" />
            </div>
            <div>
              <h2 className="font-semibold">Analysis details</h2>
              <p className="text-xs text-brand-muted">Choose a resume and target role</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="form-label" htmlFor="resume">Resume</label>
              <select
                id="resume"
                className="form-input"
                value={resumeId}
                onChange={(event) => setResumeId(event.target.value)}
              >
                <option value="">Select a resume...</option>
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>{resume.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="job">Saved job description</label>
              <select
                id="job"
                className="form-input"
                value={jobDescriptionId}
                onChange={(event) => {
                  setJobDescriptionId(event.target.value);
                  if (event.target.value) setRawJobText('');
                }}
              >
                <option value="">Paste a job below...</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}{job.company ? ` - ${job.company}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {!jobDescriptionId && (
              <div>
                <label className="form-label" htmlFor="job-text">Job description</label>
                <textarea
                  id="job-text"
                  className="form-input min-h-[220px] resize-y"
                  placeholder="Paste the full job description here..."
                  value={rawJobText}
                  onChange={(event) => setRawJobText(event.target.value)}
                />
                <p className="form-hint">{rawJobText.length.toLocaleString()} characters</p>
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              loading={analyzing}
              disabled={!resumeId || (!jobDescriptionId && !rawJobText.trim())}
              onClick={handleAnalyze}
            >
              <Sparkles className="w-4 h-4" />
              Analyze Resume
            </Button>
          </div>
        </motion.div>

        <div className="min-h-[430px]">
          {!result && !analyzing && (
            <div className="card h-full min-h-[430px] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-brand-orange/10 flex items-center justify-center mb-4">
                <BarChart3 className="w-8 h-8 text-brand-orange" />
              </div>
              <h2 className="text-lg font-semibold">Ready to check compatibility</h2>
              <p className="text-sm text-brand-muted max-w-sm mt-2">
                Select a resume and target job to see your ATS score, keyword matches, and improvements.
              </p>
            </div>
          )}

          {analyzing && (
            <div className="card h-full min-h-[430px] flex flex-col items-center justify-center">
              <LoadingSpinner size="lg" />
              <p className="mt-4 font-medium">Analyzing your resume...</p>
              <p className="text-sm text-brand-muted mt-1">Matching skills and experience</p>
            </div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              <div className="card flex flex-col sm:flex-row items-center gap-6">
                <div className={`w-28 h-28 rounded-full border-[10px] flex items-center justify-center ${
                  result.score >= 80 ? 'border-green-500/20' : result.score >= 60 ? 'border-yellow-500/20' : 'border-red-500/20'
                }`}>
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${scoreColor(result.score)}`}>{result.score}</div>
                    <div className="text-xs text-brand-muted">/ 100</div>
                  </div>
                </div>
                <div>
                  <span className="badge-blue mb-2">ATS Compatibility</span>
                  <h2 className="text-xl font-bold">
                    {result.score >= 80 ? 'Strong match' : result.score >= 60 ? 'Good starting point' : 'Needs optimization'}
                  </h2>
                  <p className="text-sm text-brand-muted mt-1">
                    Based on keyword alignment, relevant experience, and resume completeness.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <ResultSection
                  icon={CircleCheck}
                  title="Matched keywords"
                  items={result.results.matchedKeywords}
                  empty="No strong keyword matches found"
                  tone="green"
                />
                <ResultSection
                  icon={AlertTriangle}
                  title="Missing keywords"
                  items={result.results.missingKeywords}
                  empty="No obvious missing keywords"
                  tone="orange"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <ResultSection
                  icon={CheckCircle2}
                  title="Strengths"
                  items={result.results.strengths}
                  empty="No strengths identified"
                  tone="green"
                  bullets
                />
                <ResultSection
                  icon={Lightbulb}
                  title="Recommendations"
                  items={result.results.recommendations}
                  empty="No recommendations identified"
                  tone="blue"
                  bullets
                />
              </div>

              {result.results.weaknesses?.length > 0 && (
                <ResultSection
                  icon={Briefcase}
                  title="Areas to improve"
                  items={result.results.weaknesses}
                  empty=""
                  tone="red"
                  bullets
                />
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

const ResultSection = ({ icon: Icon, title, items = [], empty, tone, bullets = false }) => {
  const tones = {
    green: 'bg-green-50 text-green-700',
    orange: 'bg-orange-50 text-orange-700',
    blue: 'bg-blue-50 text-blue-700',
    red: 'bg-red-50 text-red-700',
  };
  return (
    <div className="card">
      <h3 className="flex items-center gap-2 font-semibold mb-4">
        <Icon className="w-4 h-4 text-brand-orange" />
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-brand-muted">{empty}</p>
      ) : bullets ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex gap-2 text-sm text-brand-text">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-brand-orange" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <span key={index} className={`badge ${tones[tone]}`}>{item}</span>
          ))}
        </div>
      )}
    </div>
  );
};


export default ATSChecker;
