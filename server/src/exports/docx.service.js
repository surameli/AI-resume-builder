/**
 * DOCX Export Service — builds .docx files using the `docx` package.
 *
 * The `docx` package constructs Word-compatible XML programmatically.
 * We build the same sections as the PDF export but as Word paragraphs,
 * which makes the output fully editable in Microsoft Word / LibreOffice.
 *
 * ATS note: DOCX files are generally more ATS-friendly than PDFs because
 * the text is natively parseable without OCR or PDF extraction.
 */
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, BorderStyle, TableCell, TableRow, Table,
  WidthType, ShadingType, UnderlineType,
  LevelFormat, NumberFormat,
} from 'docx';

// ─── Helpers ───────────────────────────────────────────────────────────────────

const fmtDate = (d) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch { return ''; }
};

const dateRange = (start, end, isCurrent) =>
  [fmtDate(start), isCurrent ? 'Present' : fmtDate(end)].filter(Boolean).join(' – ');

/** Empty paragraph used for vertical spacing */
const spacer = (before = 100) => new Paragraph({
  text: '',
  spacing: { before, after: 0 },
});

/** Section heading with a bottom border */
const sectionHeading = (text, accentColor) => new Paragraph({
  children: [
    new TextRun({
      text: text.toUpperCase(),
      bold: true,
      size: 20,          // 10pt in docx half-points
      color: '374151',
    }),
  ],
  spacing: { before: 240, after: 80 },
  border: {
    bottom: {
      style: BorderStyle.SINGLE,
      size: 6,
      color: accentColor?.replace('#', '') ?? 'D1D5DB',
    },
  },
});

/** Bullet paragraph */
const bullet = (text) => new Paragraph({
  text,
  bullet: { level: 0 },
  spacing: { before: 40, after: 40 },
});

// ─── Section builders ──────────────────────────────────────────────────────────

const buildSummary = (summary, accent) => {
  if (!summary) return [];
  return [
    sectionHeading('Professional Summary', accent),
    new Paragraph({
      children: [new TextRun({ text: summary, size: 22, color: '374151' })],
      spacing: { after: 80 },
    }),
  ];
};

const buildSkills = (skills) => {
  if (!skills?.length) return [];
  return [
    sectionHeading('Skills'),
    new Paragraph({
      children: skills.map((s, i) => new TextRun({
        text: i < skills.length - 1 ? `${s}  •  ` : s,
        size: 20,
        color: '374151',
      })),
      spacing: { after: 80 },
    }),
  ];
};

const buildExperiences = (experiences) => {
  if (!experiences?.length) return [];
  const paras = [sectionHeading('Work Experience')];

  experiences.forEach(exp => {
    // Job title + date on same line
    paras.push(new Paragraph({
      children: [
        new TextRun({ text: exp.jobTitle ?? '', bold: true, size: 24, color: '111827' }),
        new TextRun({ text: `  ${dateRange(exp.startDate, exp.endDate, exp.isCurrent)}`, size: 20, color: '9CA3AF' }),
      ],
      spacing: { before: 160, after: 20 },
    }));

    // Company + location
    if (exp.company) {
      paras.push(new Paragraph({
        children: [new TextRun({ text: exp.company + (exp.location ? `  ·  ${exp.location}` : ''), size: 20, color: '6B7280', italics: true })],
        spacing: { after: 60 },
      }));
    }

    // Bullet points
    (exp.bulletPoints ?? []).filter(Boolean).forEach(bp => {
      paras.push(bullet(bp));
    });
  });

  return paras;
};

const buildEducation = (education) => {
  if (!education?.length) return [];
  const paras = [sectionHeading('Education')];

  education.forEach(ed => {
    const degree = [ed.degree, ed.fieldOfStudy].filter(Boolean).join(', ');
    paras.push(new Paragraph({
      children: [
        new TextRun({ text: degree, bold: true, size: 24, color: '111827' }),
        new TextRun({ text: `  ${dateRange(ed.startDate, ed.graduationDate, !ed.graduationDate)}`, size: 20, color: '9CA3AF' }),
      ],
      spacing: { before: 160, after: 20 },
    }));
    if (ed.institution) {
      paras.push(new Paragraph({
        children: [new TextRun({ text: ed.institution, size: 20, color: '6B7280', italics: true })],
        spacing: { after: 60 },
      }));
    }
    if (ed.gpa) {
      paras.push(new Paragraph({
        children: [new TextRun({ text: `GPA: ${ed.gpa}`, size: 20, color: '9CA3AF' })],
        spacing: { after: 60 },
      }));
    }
  });

  return paras;
};

const buildProjects = (projects) => {
  if (!projects?.length) return [];
  const paras = [sectionHeading('Projects')];

  projects.forEach(p => {
    paras.push(new Paragraph({
      children: [new TextRun({ text: p.name ?? '', bold: true, size: 24, color: '111827' })],
      spacing: { before: 160, after: 20 },
    }));
    if (p.description) {
      paras.push(new Paragraph({
        children: [new TextRun({ text: p.description, size: 20, color: '374151' })],
        spacing: { after: 40 },
      }));
    }
    if (p.technologies?.length) {
      paras.push(new Paragraph({
        children: [new TextRun({ text: `Technologies: ${p.technologies.join(', ')}`, size: 20, color: '6B7280', italics: true })],
        spacing: { after: 60 },
      }));
    }
  });

  return paras;
};

const buildCertifications = (certifications) => {
  if (!certifications?.length) return [];
  const paras = [sectionHeading('Certifications')];

  certifications.forEach(c => {
    paras.push(new Paragraph({
      children: [
        new TextRun({ text: c.name ?? '', bold: true, size: 22, color: '111827' }),
        new TextRun({ text: ` — ${c.issuingOrg ?? ''}`, size: 20, color: '6B7280' }),
        c.issueDate ? new TextRun({ text: `  ·  ${fmtDate(c.issueDate)}`, size: 20, color: '9CA3AF' }) : new TextRun(''),
      ],
      spacing: { before: 80, after: 40 },
    }));
  });

  return paras;
};

const buildCustomSections = (customSections) => {
  if (!customSections?.length) return [];
  return customSections.flatMap(sec => [
    sectionHeading(sec.title ?? 'Additional'),
    ...(sec.content ?? []).map(item => bullet(item)),
  ]);
};

// ─── Main function ──────────────────────────────────────────────────────────────

/**
 * Builds a resume DOCX file and returns it as a Buffer.
 *
 * @param {Object} resume   - Resume record (content, settings, title)
 * @param {Object} profile  - User's profile from DB
 * @returns {Promise<Buffer>}
 */
export const buildResumeDocx = async (resume, profile) => {
  const content  = resume.content  ?? {};
  const settings = resume.settings ?? {};
  const accent   = settings.accentColor ?? '#E58A45';

  const defaultOrder = ['summary', 'skills', 'experiences', 'education', 'projects', 'certifications', 'customSections'];
  const sectionOrder = settings.sectionsOrder?.length ? settings.sectionsOrder : defaultOrder;

  const sectionBuilders = {
    summary:        () => buildSummary(content.summary, accent),
    skills:         () => buildSkills(content.skills),
    experiences:    () => buildExperiences(content.experiences),
    education:      () => buildEducation(content.education),
    projects:       () => buildProjects(content.projects),
    certifications: () => buildCertifications(content.certifications),
    customSections: () => buildCustomSections(content.customSections),
  };

  // ── Header (name, title, contacts) ─────────────────────────────────────────
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Candidate';
  const contacts = [profile?.email, profile?.phone, profile?.location, profile?.linkedinUrl, profile?.githubUrl].filter(Boolean);

  const headerParas = [
    new Paragraph({
      children: [new TextRun({ text: fullName, bold: true, size: 36, color: '111827' })],
      spacing: { after: 40 },
    }),
    ...(profile?.professionalTitle ? [new Paragraph({
      children: [new TextRun({ text: profile.professionalTitle, size: 24, color: '6B7280' })],
      spacing: { after: 40 },
    })] : []),
    new Paragraph({
      children: contacts.map((c, i) => new TextRun({
        text: i < contacts.length - 1 ? `${c}   |   ` : c,
        size: 20, color: '6B7280',
      })),
      spacing: { after: 40 },
    }),
  ];

  // ── Sections ────────────────────────────────────────────────────────────────
  const sectionParas = sectionOrder.flatMap(k => sectionBuilders[k]?.() ?? []);

  // ── Assemble Document ───────────────────────────────────────────────────────
  const doc = new Document({
    creator: 'CareerCraft AI',
    title:   resume.title ?? 'Resume',
    description: 'Generated by CareerCraft AI',
    sections: [{
      properties: {
        page: {
          margin: { top: 720, bottom: 720, left: 900, right: 900 }, // 0.5" / 0.625" margins
        },
      },
      children: [...headerParas, ...sectionParas],
    }],
  });

  return Packer.toBuffer(doc);
};
