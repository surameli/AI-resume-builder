/**
 * Resume HTML Renderer
 *
 * Converts resume content + profile + settings into a fully self-contained
 * HTML string suitable for Puppeteer to render as a PDF.
 *
 * All CSS is inlined — no external fonts or assets, so it renders
 * correctly in a headless browser with no network access.
 *
 * Template styles are replicated here from the frontend ResumePreview
 * component so the exported document matches what the user sees.
 */

// ─── Helpers ───────────────────────────────────────────────────────────────────

const esc = (s) => (s ?? '').toString()
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch { return ''; }
};

const dateRange = (start, end, isCurrent) => {
  const s = fmtDate(start);
  const e = isCurrent ? 'Present' : fmtDate(end);
  return [s, e].filter(Boolean).join(' – ');
};

// ─── Section renderers ──────────────────────────────────────────────────────────

const renderSummary = (summary, accent) => {
  if (!summary) return '';
  return `
    <div class="section">
      <h3 class="section-title" style="border-color: ${esc(accent)};">PROFESSIONAL SUMMARY</h3>
      <p class="summary-text">${esc(summary)}</p>
    </div>`;
};

const renderSkills = (skills) => {
  if (!skills?.length) return '';
  return `
    <div class="section">
      <h3 class="section-title">SKILLS</h3>
      <div class="skills-list">
        ${skills.map(s => `<span class="skill-tag">${esc(s)}</span>`).join('')}
      </div>
    </div>`;
};

const renderExperiences = (experiences) => {
  if (!experiences?.length) return '';
  return `
    <div class="section">
      <h3 class="section-title">WORK EXPERIENCE</h3>
      ${experiences.map(exp => `
        <div class="exp-block">
          <div class="exp-header">
            <div>
              <span class="exp-title">${esc(exp.jobTitle)}</span>
              <span class="exp-company">${esc(exp.company)}${exp.location ? ` &middot; ${esc(exp.location)}` : ''}</span>
            </div>
            <span class="exp-date">${esc(dateRange(exp.startDate, exp.endDate, exp.isCurrent))}</span>
          </div>
          ${exp.bulletPoints?.length ? `
            <ul class="bullet-list">
              ${exp.bulletPoints.filter(Boolean).map(bp => `<li>${esc(bp)}</li>`).join('')}
            </ul>` : ''}
        </div>`).join('')}
    </div>`;
};

const renderEducation = (education) => {
  if (!education?.length) return '';
  return `
    <div class="section">
      <h3 class="section-title">EDUCATION</h3>
      ${education.map(ed => `
        <div class="edu-block">
          <div class="exp-header">
            <div>
              <span class="exp-title">${esc(ed.degree)}${ed.fieldOfStudy ? `, ${esc(ed.fieldOfStudy)}` : ''}</span>
              <span class="exp-company">${esc(ed.institution)}</span>
            </div>
            <span class="exp-date">${esc(dateRange(ed.startDate, ed.graduationDate, !ed.graduationDate))}</span>
          </div>
          ${ed.gpa ? `<p class="edu-gpa">GPA: ${esc(ed.gpa)}</p>` : ''}
        </div>`).join('')}
    </div>`;
};

const renderProjects = (projects) => {
  if (!projects?.length) return '';
  return `
    <div class="section">
      <h3 class="section-title">PROJECTS</h3>
      ${projects.map(p => `
        <div class="project-block">
          <div class="project-header">
            <span class="exp-title">${esc(p.name)}</span>
            ${p.projectUrl ? `<span class="project-url">${esc(p.projectUrl)}</span>` : ''}
          </div>
          ${p.description ? `<p class="project-desc">${esc(p.description)}</p>` : ''}
          ${p.technologies?.length ? `
            <div class="tech-tags">
              ${p.technologies.map(t => `<span class="tech-tag">${esc(t)}</span>`).join('')}
            </div>` : ''}
        </div>`).join('')}
    </div>`;
};

const renderCertifications = (certifications) => {
  if (!certifications?.length) return '';
  return `
    <div class="section">
      <h3 class="section-title">CERTIFICATIONS</h3>
      ${certifications.map(c => `
        <div class="cert-block">
          <span class="exp-title">${esc(c.name)}</span>
          <span class="cert-issuer"> &mdash; ${esc(c.issuingOrg)}</span>
          ${c.issueDate ? `<span class="cert-date"> &middot; ${esc(fmtDate(c.issueDate))}</span>` : ''}
        </div>`).join('')}
    </div>`;
};

const renderCustomSections = (customSections) => {
  if (!customSections?.length) return '';
  return customSections.map(sec => `
    <div class="section">
      <h3 class="section-title">${esc(sec.title?.toUpperCase())}</h3>
      <ul class="bullet-list">
        ${(sec.content ?? []).map(item => `<li>${esc(item)}</li>`).join('')}
      </ul>
    </div>`).join('');
};

// ─── Template-specific CSS ──────────────────────────────────────────────────────

const getTemplateCSS = (template, accent, font, fontSize, margins) => {
  const m = margins ?? { top: 48, bottom: 48, left: 48, right: 48 };
  const f = font ?? 'Arial';
  const fs = fontSize ?? 11;
  const a = accent ?? '#E58A45';

  const base = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: '${esc(f)}', Arial, sans-serif;
      font-size: ${fs}pt;
      color: #1f2937;
      background: white;
      padding: ${m.top}px ${m.right}px ${m.bottom}px ${m.left}px;
      line-height: 1.5;
    }
    h1.name { font-size: ${fs + 9}pt; font-weight: 700; letter-spacing: -0.02em; }
    h2.title { font-size: ${fs + 1}pt; color: #6b7280; margin-top: 2px; }
    .contact-row { display: flex; flex-wrap: wrap; gap: 10px; color: #6b7280; font-size: ${fs - 1}pt; margin-top: 5px; }
    .section { margin-top: 18px; }
    .section-title { font-size: ${fs - 1}pt; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.08em; color: #374151; padding-bottom: 4px;
      margin-bottom: 10px; }
    .summary-text { color: #374151; line-height: 1.6; }
    .skills-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .skill-tag { background: #f3f4f6; padding: 2px 10px; border-radius: 999px; font-size: ${fs - 1}pt; }
    .exp-block, .edu-block, .project-block, .cert-block { margin-bottom: 12px; }
    .exp-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .exp-title { font-weight: 600; display: block; }
    .exp-company { color: #6b7280; font-size: ${fs - 0.5}pt; display: block; margin-top: 1px; }
    .exp-date { color: #9ca3af; font-size: ${fs - 1}pt; white-space: nowrap; flex-shrink: 0; }
    .bullet-list { margin-top: 5px; padding-left: 18px; }
    .bullet-list li { margin-bottom: 3px; color: #374151; line-height: 1.55; }
    .edu-gpa { color: #9ca3af; font-size: ${fs - 1}pt; margin-top: 2px; }
    .project-header { display: flex; justify-content: space-between; }
    .project-desc { color: #4b5563; margin-top: 3px; font-size: ${fs - 0.5}pt; }
    .project-url { color: #9ca3af; font-size: ${fs - 1.5}pt; }
    .tech-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
    .tech-tag { background: #eff6ff; color: #3b82f6; padding: 1px 7px; border-radius: 999px; font-size: ${fs - 1.5}pt; }
    .cert-issuer { color: #6b7280; }
    .cert-date { color: #9ca3af; font-size: ${fs - 1}pt; }
  `;

  const templateExtras = {
    professional: `.section-title { border-bottom: 1px solid #d1d5db; }`,
    modern:       `.section-title { border-bottom: 2px solid ${a}; color: ${a}; }
                   .header-wrap { border-left: 4px solid ${a}; padding-left: 12px; }`,
    minimalist:   `body { font-family: 'Georgia', serif; }
                   .section-title { font-size: ${fs - 1.5}pt; letter-spacing: 0.15em; }`,
    technical:    `.skills-list { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 20px; }
                   .skill-tag { background: none; padding: 0; border-radius: 0; }
                   .skill-tag::before { content: "▸ "; color: ${a}; }`,
    creative:     `.header-wrap { background: ${a}18; border-radius: 8px; padding: 12px; margin-bottom: 4px; }
                   .section-title { color: ${a}; border-bottom: 2px solid ${a}40; }
                   .skill-tag { background: ${a}18; color: ${a}; }`,
    executive:    `body { font-family: 'Georgia', serif; }
                   .header-wrap { text-align: center; }
                   .contact-row { justify-content: center; }
                   .section-title { text-align: center; border-bottom: 1px solid #d1d5db; }`,
    graduate:     `.section-title { border-bottom: 1px solid #d1d5db; }
                   .header-wrap { border-bottom: 2px solid ${a}; padding-bottom: 10px; }`,
    academic:     `body { font-family: 'Georgia', serif; }
                   .section-title { border-bottom: 1px solid #9ca3af; font-size: ${fs}pt; }`,
  };

  return base + (templateExtras[template] ?? templateExtras.professional);
};

// ─── Main render function ───────────────────────────────────────────────────────

/**
 * Renders a resume as a fully self-contained HTML string.
 *
 * @param {Object} resume   - Resume record from DB (includes content, settings)
 * @param {Object} profile  - User's profile from DB
 * @returns {string}        - Complete HTML document
 */
export const renderResumeHtml = (resume, profile) => {
  const content  = resume.content  ?? {};
  const settings = resume.settings ?? {};
  const template = settings.templateSlug ?? 'professional';
  const accent   = settings.accentColor  ?? '#E58A45';
  const font     = settings.font         ?? 'Arial';
  const fontSize = settings.fontSize     ?? 11;
  const margins  = settings.margins;

  // Section order
  const defaultOrder = ['summary', 'skills', 'experiences', 'education', 'projects', 'certifications', 'customSections'];
  const sectionOrder = settings.sectionsOrder?.length ? settings.sectionsOrder : defaultOrder;

  const sectionMap = {
    summary:        () => renderSummary(content.summary, accent),
    skills:         () => renderSkills(content.skills),
    experiences:    () => renderExperiences(content.experiences),
    education:      () => renderEducation(content.education),
    projects:       () => renderProjects(content.projects),
    certifications: () => renderCertifications(content.certifications),
    customSections: () => renderCustomSections(content.customSections),
  };

  const sections = sectionOrder.map(k => sectionMap[k]?.() ?? '').join('');

  // Header
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Candidate';
  const jobTitle = profile?.professionalTitle ?? '';
  const contacts = [
    profile?.email,
    profile?.phone,
    profile?.location,
    profile?.linkedinUrl  ? 'LinkedIn' : null,
    profile?.githubUrl    ? 'GitHub'   : null,
    profile?.portfolioUrl ? 'Portfolio': null,
  ].filter(Boolean);

  const headerClass = template === 'modern' ? 'header-wrap' : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(fullName)} — Resume</title>
  <style>
    @page { margin: 0; size: A4; }
    ${getTemplateCSS(template, accent, font, fontSize, margins)}
  </style>
</head>
<body>
  <div class="header ${headerClass}">
    <h1 class="name">${esc(fullName)}</h1>
    ${jobTitle ? `<h2 class="title">${esc(jobTitle)}</h2>` : ''}
    <div class="contact-row">
      ${contacts.map(c => `<span>${esc(c)}</span>`).join('<span class="sep">|</span>')}
    </div>
  </div>
  ${sections}
</body>
</html>`;
};
