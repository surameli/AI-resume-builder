import * as applicationService from '../services/applications.service.js';
import { sendSuccess, sendCreated } from '../utils/apiResponse.js';

export const getAllApplications = async (req, res, next) => {
  try {
    const applications = await applicationService.getAllApplications(req.user.id, req.query.status);
    return sendSuccess(res, { applications });
  } catch (error) { next(error); }
};

export const getApplication = async (req, res, next) => {
  try {
    const application = await applicationService.getApplicationById(req.user.id, req.params.id);
    return sendSuccess(res, { application });
  } catch (error) { next(error); }
};

export const createApplication = async (req, res, next) => {
  try {
    const application = await applicationService.createApplication(req.user.id, req.body);
    return sendCreated(res, { application }, 'Application added');
  } catch (error) { next(error); }
};

export const updateApplication = async (req, res, next) => {
  try {
    const application = await applicationService.updateApplication(req.user.id, req.params.id, req.body);
    return sendSuccess(res, { application }, 'Application updated');
  } catch (error) { next(error); }
};

export const deleteApplication = async (req, res, next) => {
  try {
    await applicationService.deleteApplication(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Application deleted');
  } catch (error) { next(error); }
};
