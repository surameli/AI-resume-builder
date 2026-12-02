import { describe, expect, test } from '@jest/globals';
import { sendCareerAssistantMessageSchema } from '../src/validators/careerAssistant.validator.js';

describe('career assistant message validation', () => {
  test('trims messages and accepts a new conversation', () => {
    expect(sendCareerAssistantMessageSchema.parse({
      message: '  Help me prepare for an interview  ',
    })).toEqual({ message: 'Help me prepare for an interview' });
  });

  test('rejects empty or oversized messages', () => {
    expect(sendCareerAssistantMessageSchema.safeParse({ message: '   ' }).success).toBe(false);
    expect(sendCareerAssistantMessageSchema.safeParse({ message: 'x'.repeat(2001) }).success).toBe(false);
  });
});
