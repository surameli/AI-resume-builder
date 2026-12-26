import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import {
  getAdminDashboard,
  getAdminAnalytics,
  getAdminActivity,
  getAdminUsers,
  getAdminUser,
  updateAdminUserRole,
  updateAdminUserStatus,
  deleteAdminUser,
  getAdminResumes,
  getAdminResume,
  deleteAdminResume,
  getAdminCoverLetters,
  getAdminCoverLetter,
  deleteAdminCoverLetter,
  getAdminJobs,
  getAdminJob,
  deleteAdminJob,
  getAdminTemplates,
  getAdminTemplate,
  createAdminTemplate,
  updateAdminTemplate,
  deleteAdminTemplate,
} from '../controllers/admin.controller.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/analytics', getAdminAnalytics);
router.get('/activity', getAdminActivity);
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUser);
router.patch('/users/:id/role', validate(z.object({ role: z.enum(['USER', 'ADMIN']) })), updateAdminUserRole);
router.patch('/users/:id/status', validate(z.object({ isSuspended: z.boolean() })), updateAdminUserStatus);
router.delete('/users/:id', deleteAdminUser);
router.get('/resumes', getAdminResumes);
router.get('/resumes/:id', getAdminResume);
router.delete('/resumes/:id', deleteAdminResume);
router.get('/cover-letters', getAdminCoverLetters);
router.get('/cover-letters/:id', getAdminCoverLetter);
router.delete('/cover-letters/:id', deleteAdminCoverLetter);
router.get('/jobs', getAdminJobs);
router.get('/jobs/:id', getAdminJob);
router.delete('/jobs/:id', deleteAdminJob);
router.get('/templates', getAdminTemplates);
router.post('/templates', validate(z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(80),
  description: z.string().max(2000).optional().nullable(),
  previewUrl: z.string().url().optional().nullable(),
  configuration: z.record(z.any()).optional().nullable(),
  isPremium: z.boolean().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
})), createAdminTemplate);
router.get('/templates/:id', getAdminTemplate);
router.put('/templates/:id', validate(z.object({
  name: z.string().trim().min(1).max(120).optional(),
  slug: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  description: z.string().max(2000).optional().nullable(),
  previewUrl: z.string().url().optional().nullable(),
  configuration: z.record(z.any()).optional().nullable(),
  isPremium: z.boolean().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
})), updateAdminTemplate);
router.delete('/templates/:id', deleteAdminTemplate);

export default router;
