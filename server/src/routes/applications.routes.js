import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import * as ctrl from '../controllers/applications.controller.js';
import { createApplicationSchema, updateApplicationSchema } from '../validators/applications.validator.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.getAllApplications);
router.post('/', validate(createApplicationSchema), ctrl.createApplication);
router.get('/:id', ctrl.getApplication);
router.put('/:id', validate(updateApplicationSchema), ctrl.updateApplication);
router.delete('/:id', ctrl.deleteApplication);

export default router;
