import { z } from 'zod';

export const sendCareerAssistantMessageSchema = z.object({
  conversationId: z.string().uuid().optional().nullable(),
  message: z.string().trim().min(1, 'Enter a message').max(2000, 'Message must be under 2000 characters'),
});
