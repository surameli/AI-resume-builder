/**
 * Export routes — download endpoints for PDFs and DOCX files.
 * All routes require authentication.
 *
 *   GET /api/resumes/:id/pdf       → PDF of a resume
 *   GET /api/resumes/:id/docx      → DOCX of a resume
 *   GET /api/cover-letters/:id/pdf  → PDF of a cover letter
 *   GET /api/cover-letters/:id/docx → DOCX of a cover letter
 *
 * These are mounted separately so they don't conflict with the CRUD
 * routes for resumes and cover-letters (which handle /:id already).
 * We use a dedicated /api/exports prefix to keep routing clean.
 */
import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  downloadResumePdf,
  downloadResumeDocx,
  downloadCoverLetterPdf,
  downloadCoverLetterDocx,
} from '../controllers/exports.controller.js';

const router = Router();
router.use(authenticate);

// Resume exports
router.get('/resumes/:id/pdf',       downloadResumePdf);
router.get('/resumes/:id/docx',      downloadResumeDocx);

// Cover letter exports
router.get('/cover-letters/:id/pdf',  downloadCoverLetterPdf);
router.get('/cover-letters/:id/docx', downloadCoverLetterDocx);

export default router;
