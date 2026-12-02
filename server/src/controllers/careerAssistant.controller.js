import * as careerAssistantService from '../services/careerAssistant.service.js';
import { recordAIUsage } from '../services/ai.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const listConversations = async (req, res, next) => {
  try {
    const conversations = await careerAssistantService.listConversations(req.user.id);
    return sendSuccess(res, { conversations });
  } catch (error) { next(error); }
};

export const getConversation = async (req, res, next) => {
  try {
    const conversation = await careerAssistantService.getConversation(req.user.id, req.params.id);
    return sendSuccess(res, { conversation });
  } catch (error) { next(error); }
};

export const sendMessage = async (req, res, next) => {
  try {
    const result = await careerAssistantService.replyToMessage(req.user.id, req.body);
    return sendSuccess(res, result, 'Career assistant replied');
  } catch (error) {
    if (![400, 404, 429].includes(error.statusCode)) {
      await recordAIUsage(req.user.id, 'CAREER_ASSISTANT', 0, false, { error: error.message });
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    await careerAssistantService.deleteConversation(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Conversation deleted');
  } catch (error) { next(error); }
};
