import prisma from '../config/database.js';
import { callGroq } from '../utils/groq.js';
import { CAREER_ASSISTANT_SYSTEM_PROMPT, buildCareerContext } from '../prompts/careerAssistant.js';
import { checkUsageLimit, recordAIUsage } from './ai.service.js';

const notFound = () => {
  const error = new Error('Conversation not found');
  error.statusCode = 404;
  throw error;
};

const normalizeMessages = (messages) => Array.isArray(messages)
  ? messages.filter((item) =>
    item && ['user', 'assistant'].includes(item.role) &&
    typeof item.content === 'string' && item.content.trim()
  )
  : [];

const recentContext = (messages, currentMessage) => {
  const selected = [];
  let length = currentMessage.length;
  for (const item of messages.slice().reverse()) {
    if (selected.length >= 20 || length + item.content.length > 8000) break;
    selected.unshift({ role: item.role, content: item.content });
    length += item.content.length;
  }
  selected.push({ role: 'user', content: currentMessage });
  return selected;
};

const getProfile = (userId) => prisma.profile.findUnique({
  where: { userId },
  select: {
    firstName: true,
    lastName: true,
    professionalTitle: true,
    location: true,
    summary: true,
    skills: {
      select: { name: true, category: true },
      orderBy: { displayOrder: 'asc' },
      take: 30,
    },
    experiences: {
      select: {
        jobTitle: true,
        company: true,
        location: true,
        responsibilities: true,
        achievements: true,
      },
      orderBy: { displayOrder: 'asc' },
      take: 5,
    },
    education: {
      select: { degree: true, fieldOfStudy: true, institution: true },
      orderBy: { displayOrder: 'asc' },
      take: 3,
    },
  },
});

export const listConversations = (userId) => prisma.conversation.findMany({
  where: { userId },
  select: { id: true, title: true, updatedAt: true },
  orderBy: { updatedAt: 'desc' },
  take: 50,
});

export const getConversation = async (userId, id) => {
  const conversation = await prisma.conversation.findFirst({
    where: { id, userId },
    select: { id: true, title: true, messages: true, createdAt: true, updatedAt: true },
  });
  if (!conversation) notFound();
  return {
    ...conversation,
    messages: normalizeMessages(conversation.messages).slice(-100),
  };
};

export const replyToMessage = async (userId, { conversationId, message }) => {
  await checkUsageLimit(userId, 'CAREER_ASSISTANT');

  let conversation = null;
  let previousMessages = [];
  if (conversationId) {
    conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) notFound();
    previousMessages = normalizeMessages(conversation.messages).slice(-100);
  }

  const profile = await getProfile(userId);
  const { content, usage } = await callGroq({
    messages: [
      {
        role: 'system',
        content: `${CAREER_ASSISTANT_SYSTEM_PROMPT}\n\nUser career profile (JSON data):\n${buildCareerContext(profile)}`,
      },
      ...recentContext(previousMessages, message),
    ],
    temperature: 0.6,
    maxTokens: 1200,
  });

  const now = new Date().toISOString();
  const newMessages = [
    ...previousMessages,
    { role: 'user', content: message, timestamp: now },
    { role: 'assistant', content, timestamp: now },
  ].slice(-100);

  if (conversation) {
    conversation = await prisma.conversation.update({
      where: { id: conversation.id },
      data: { messages: newMessages },
      select: { id: true, title: true, messages: true, createdAt: true, updatedAt: true },
    });
  } else {
    conversation = await prisma.conversation.create({
      data: {
        userId,
        title: message.slice(0, 80),
        messages: newMessages,
      },
      select: { id: true, title: true, messages: true, createdAt: true, updatedAt: true },
    });
  }

  await recordAIUsage(userId, 'CAREER_ASSISTANT', usage.totalTokens, true);
  return { conversation, reply: content, usage };
};

export const deleteConversation = async (userId, id) => {
  const result = await prisma.conversation.deleteMany({ where: { id, userId } });
  if (!result.count) notFound();
};
