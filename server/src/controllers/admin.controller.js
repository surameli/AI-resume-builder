import prisma from '../config/database.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setHours(0, 0, 0, 0);
    startOfMonth.setDate(1);

    const [
      totalUsers,
      activeUsers,
      totalResumes,
      totalCoverLetters,
      totalAiRequests,
      totalSubscriptions,
      newUsersThisMonth,
      totalApplications,
      subscriptionsByPlan,
      templates,
      recentUsers,
      recentResumes,
      recentCoverLetters,
      recentSubscriptions,
      recentFeedback,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isSuspended: false } }),
      prisma.resume.count(),
      prisma.coverLetter.count(),
      prisma.aIUsage.count(),
      prisma.subscription.count(),
      prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.application.count(),
      prisma.subscription.groupBy({
        by: ['plan'],
        _count: { plan: true },
      }),
      prisma.template.findMany({
        where: { isActive: true },
        take: 6,
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        select: {
          id: true,
          name: true,
          category: true,
          _count: { select: { resumes: true } },
        },
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          createdAt: true,
          profile: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.resume.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          createdAt: true,
          user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
        },
      }),
      prisma.coverLetter.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          createdAt: true,
          user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
        },
      }),
      prisma.subscription.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          plan: true,
          status: true,
          createdAt: true,
          user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
        },
      }),
      prisma.feedback.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          subject: true,
          rating: true,
          createdAt: true,
          user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
        },
      }),
    ]);

    const recentActivity = [
      ...recentUsers.map((item) => ({
        id: `user-${item.id}`,
        type: 'USER_REGISTERED',
        title: 'New user registered',
        description: item.profile?.firstName
          ? `${item.profile.firstName} ${item.profile.lastName ?? ''}`.trim()
          : item.email,
        createdAt: item.createdAt,
      })),
      ...recentResumes.map((item) => ({
        id: `resume-${item.id}`,
        type: 'RESUME_GENERATED',
        title: 'Resume generated',
        description: item.title,
        createdAt: item.createdAt,
      })),
      ...recentCoverLetters.map((item) => ({
        id: `cover-${item.id}`,
        type: 'COVER_LETTER_GENERATED',
        title: 'Cover letter generated',
        description: item.title,
        createdAt: item.createdAt,
      })),
      ...recentSubscriptions.map((item) => ({
        id: `subscription-${item.id}`,
        type: 'SUBSCRIPTION_CREATED',
        title: 'Subscription created',
        description: `${item.plan} subscription`,
        createdAt: item.createdAt,
      })),
      ...recentFeedback.map((item) => ({
        id: `feedback-${item.id}`,
        type: 'FEEDBACK_SUBMITTED',
        title: 'Feedback submitted',
        description: item.subject || (item.rating ? `${item.rating}/5 rating` : 'Feedback'),
        createdAt: item.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

    return sendSuccess(res, {
      stats: {
        totalUsers,
        activeUsers,
        totalResumes,
        totalCoverLetters,
        totalAiRequests,
        totalSubscriptions,
        newUsersThisMonth,
        totalApplications,
      },
      subscriptionsByPlan: subscriptionsByPlan.map((item) => ({
        plan: item.plan,
        count: item._count.plan,
      })),
      popularTemplates: templates.map((template) => ({
        id: template.id,
        name: template.name,
        category: template.category,
        usageCount: template._count.resumes,
      })),
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const allowedRanges = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '12m': 365,
    };
    const range = allowedRanges[req.query.range] ? req.query.range : '30d';
    const days = allowedRanges[range];
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - days + 1);

    const [users, resumes, coverLetters, aiUsage, subscriptions] = await Promise.all([
      prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.resume.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.coverLetter.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.aIUsage.findMany({
        where: { createdAt: { gte: since } },
        select: { action: true, success: true, tokensUsed: true, createdAt: true },
      }),
      prisma.subscription.groupBy({
        by: ['plan'],
        _count: { plan: true },
      }),
    ]);

    const bucketCount = range === '12m' ? 12 : Math.min(days, 30);
    const buckets = [];
    const now = new Date();

    for (let i = bucketCount - 1; i >= 0; i -= 1) {
      const date = new Date(now);
      if (range === '12m') {
        date.setMonth(date.getMonth() - i);
        date.setDate(1);
        buckets.push({
          key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
          label: date.toLocaleDateString('en-US', { month: 'short' }),
        });
      } else {
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        buckets.push({
          key: date.toISOString().slice(0, 10),
          label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        });
      }
    }

    const aggregateByBucket = (records) => {
      const totals = Object.fromEntries(buckets.map((bucket) => [bucket.key, 0]));
      records.forEach((record) => {
        const date = new Date(record.createdAt);
        const key = range === '12m'
          ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          : date.toISOString().slice(0, 10);
        if (key in totals) totals[key] += 1;
      });
      return totals;
    };

    const userTotals = aggregateByBucket(users);
    const resumeTotals = aggregateByBucket(resumes);
    const coverLetterTotals = aggregateByBucket(coverLetters);
    const aiTotals = aggregateByBucket(aiUsage);

    const featureUsage = aiUsage.reduce((acc, item) => {
      acc[item.action] = (acc[item.action] || 0) + 1;
      return acc;
    }, {});

    return sendSuccess(res, {
      range,
      timeline: buckets.map((bucket) => ({
        name: bucket.label,
        users: userTotals[bucket.key],
        resumes: resumeTotals[bucket.key],
        coverLetters: coverLetterTotals[bucket.key],
        aiRequests: aiTotals[bucket.key],
      })),
      featureUsage: Object.entries(featureUsage).map(([feature, count]) => ({ feature, count })),
      subscriptions: subscriptions.map((item) => ({
        plan: item.plan,
        count: item._count.plan,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminActivity = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const [users, resumes, coverLetters, subscriptions, feedback] = await Promise.all([
      prisma.user.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, createdAt: true, profile: { select: { firstName: true, lastName: true } } },
      }),
      prisma.resume.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, createdAt: true },
      }),
      prisma.coverLetter.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, createdAt: true },
      }),
      prisma.subscription.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, plan: true, createdAt: true },
      }),
      prisma.feedback.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, subject: true, rating: true, createdAt: true },
      }),
    ]);

    const activity = [
      ...users.map((item) => ({
        id: `user-${item.id}`, type: 'USER_REGISTERED', title: 'New user registered',
        description: item.profile?.firstName ? `${item.profile.firstName} ${item.profile.lastName ?? ''}`.trim() : item.email,
        createdAt: item.createdAt,
      })),
      ...resumes.map((item) => ({
        id: `resume-${item.id}`, type: 'RESUME_GENERATED', title: 'Resume generated',
        description: item.title, createdAt: item.createdAt,
      })),
      ...coverLetters.map((item) => ({
        id: `cover-${item.id}`, type: 'COVER_LETTER_GENERATED', title: 'Cover letter generated',
        description: item.title, createdAt: item.createdAt,
      })),
      ...subscriptions.map((item) => ({
        id: `subscription-${item.id}`, type: 'SUBSCRIPTION_CREATED', title: 'Subscription created',
        description: `${item.plan} subscription`, createdAt: item.createdAt,
      })),
      ...feedback.map((item) => ({
        id: `feedback-${item.id}`, type: 'FEEDBACK_SUBMITTED', title: 'Feedback submitted',
        description: item.subject || (item.rating ? `${item.rating}/5 rating` : 'Feedback'), createdAt: item.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit);

    return sendSuccess(res, { activity });
  } catch (error) {
    next(error);
  }
};
