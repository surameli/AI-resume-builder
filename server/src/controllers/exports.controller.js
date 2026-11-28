/**
 * Export Controller
 *
 * Handles PDF and DOCX download requests for resumes and cover letters.
 * Each handler:
 *   1. Fetches the record + ownership check
 *   2. Fetches the user's profile (for name/contact rendering)
 *   3. Builds the document
 *   4. Streams the buffer as a downloadable file
 *
 * Content-Disposition is set to `attachment` so browsers trigger a download.
 */
import prisma from '../config/database.js';
import { htmlToPdf } from '../exports/pdf.service.js';
import { buildResumeDocx } from '../exports/docx.service.js';
import { renderResumeHtml } from '../exports/resumeHtml.js';
import { renderCoverLetterHtml, buildCoverLetterDocx } from '../exports/coverLetterHtml.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const slugify = (s) =>
  (s ?? 'document').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const getResume = async (userId, resumeId) => {
  const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
  if (!resume || resume.userId !== userId) {
    const e = new Error('Resume not found'); e.statusCode = 404; throw e;
  }
  return resume;
};

const getCoverLetter = async (userId, coverId) => {
  const cl = await prisma.coverLetter.findUnique({ where: { id: coverId } });
  if (!cl || cl.userId !== userId) {
    const e = new Error('Cover letter not found'); e.statusCode = 404; throw e;
  }
  return cl;
};

const getProfile = async (userId) => {
  return prisma.profile.findUnique({
    where: { userId },
    include: {
      experiences:    { orderBy: { displayOrder: 'asc' } },
      education:      { orderBy: { displayOrder: 'asc' } },
      skills:         { orderBy: { displayOrder: 'asc' } },
      projects:       { orderBy: { displayOrder: 'asc' } },
      certifications: { orderBy: { displayOrder: 'asc' } },
    },
  });
};

// ─── Resume PDF ────────────────────────────────────────────────────────────────

export const downloadResumePdf = async (req, res, next) => {
  try {
    const [resume, profile] = await Promise.all([
      getResume(req.user.id, req.params.id),
      getProfile(req.user.id),
    ]);

    const html   = renderResumeHtml(resume, profile);
    const buffer = await htmlToPdf(html);
    const filename = `${slugify(resume.title)}-resume.pdf`;

    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length':      buffer.length,
    });
    res.end(buffer);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
};

// ─── Resume DOCX ───────────────────────────────────────────────────────────────

export const downloadResumeDocx = async (req, res, next) => {
  try {
    const [resume, profile] = await Promise.all([
      getResume(req.user.id, req.params.id),
      getProfile(req.user.id),
    ]);

    const buffer   = await buildResumeDocx(resume, profile);
    const filename = `${slugify(resume.title)}-resume.docx`;

    res.set({
      'Content-Type':        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length':      buffer.length,
    });
    res.end(buffer);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
};

// ─── Cover Letter PDF ──────────────────────────────────────────────────────────

export const downloadCoverLetterPdf = async (req, res, next) => {
  try {
    const [cl, profile] = await Promise.all([
      getCoverLetter(req.user.id, req.params.id),
      getProfile(req.user.id),
    ]);

    const html   = renderCoverLetterHtml(cl, profile);
    const buffer = await htmlToPdf(html);
    const filename = `${slugify(cl.title)}-cover-letter.pdf`;

    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length':      buffer.length,
    });
    res.end(buffer);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
};

// ─── Cover Letter DOCX ─────────────────────────────────────────────────────────

export const downloadCoverLetterDocx = async (req, res, next) => {
  try {
    const [cl, profile] = await Promise.all([
      getCoverLetter(req.user.id, req.params.id),
      getProfile(req.user.id),
    ]);

    const buffer   = await buildCoverLetterDocx(cl, profile);
    const filename = `${slugify(cl.title)}-cover-letter.docx`;

    res.set({
      'Content-Type':        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length':      buffer.length,
    });
    res.end(buffer);
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
};
