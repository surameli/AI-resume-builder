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

const userListSelect = {
  id: true,
  email: true,
  role: true,
  isSuspended: true,
  isEmailVerified: true,
  createdAt: true,
  profile: {
    select: {
      firstName: true,
      lastName: true,
      professionalTitle: true,
    },
  },
  subscription: {
    select: {
      plan: true,
      status: true,
    },
  },
  _count: {
    select: {
      resumes: true,
      aiUsage: true,
    },
  },
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || '').trim();
    const role = String(req.query.role || '');
    const status = String(req.query.status || '');
    const sort = String(req.query.sort || 'createdAt-desc');

    const where = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { is: { firstName: { contains: search, mode: 'insensitive' } } } },
        { profile: { is: { lastName: { contains: search, mode: 'insensitive' } } } },
      ];
    }
    if (role === 'USER' || role === 'ADMIN') where.role = role;
    if (status === 'ACTIVE') where.isSuspended = false;
    if (status === 'SUSPENDED') where.isSuspended = true;

    const [direction, field] = sort === 'createdAt-asc'
      ? ['asc', 'createdAt']
      : ['desc', 'createdAt'];

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: userListSelect,
        orderBy: { [field]: direction },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return sendSuccess(res, {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminUser = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        role: true,
        isSuspended: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
        profile: true,
        subscription: true,
        _count: {
          select: {
            resumes: true,
            coverLetters: true,
            applications: true,
            aiUsage: true,
          },
        },
      },
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const [successfulAiRequests, failedAiRequests, aiUsageByAction] = await Promise.all([
      prisma.aIUsage.count({ where: { userId: user.id, success: true } }),
      prisma.aIUsage.count({ where: { userId: user.id, success: false } }),
      prisma.aIUsage.groupBy({
        by: ['action'],
        where: { userId: user.id },
        _count: { action: true },
      }),
    ]);

    return sendSuccess(res, {
      user,
      aiUsage: {
        successfulRequests: successfulAiRequests,
        failedRequests: failedAiRequests,
        byFeature: aiUsageByAction.map((item) => ({
          action: item.action,
          count: item._count.action,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

const ensureNotLastAdminRemoval = async (targetId, nextRole) => {
  const target = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, role: true },
  });
  if (!target) return { error: 'User not found.', status: 404 };
  if (target.role === 'ADMIN' && nextRole !== 'ADMIN') {
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    if (adminCount <= 1) return { error: 'Cannot remove the last administrator.', status: 400 };
  }
  return { target };
};

export const updateAdminUserRole = async (req, res, next) => {
  try {
    const check = await ensureNotLastAdminRemoval(req.params.id, req.body.role);
    if (check.error) return res.status(check.status).json({ success: false, message: check.error });

    if (req.params.id === req.user.id && req.body.role !== 'ADMIN') {
      const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot remove your own last administrator access.' });
      }
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: req.body.role },
      select: { id: true, email: true, role: true },
    });
    console.log(`ADMIN_AUDIT role_changed admin=${req.user.id} target=${user.id} role=${user.role}`);
    return sendSuccess(res, { user }, 'User role updated.');
  } catch (error) {
    next(error);
  }
};

export const updateAdminUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot change your own account status.' });
    }
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isSuspended: req.body.isSuspended },
      select: { id: true, email: true, isSuspended: true },
    });
    console.log(`ADMIN_AUDIT status_changed admin=${req.user.id} target=${user.id} suspended=${user.isSuspended}`);
    return sendSuccess(res, { user }, user.isSuspended ? 'User suspended.' : 'User reactivated.');
  } catch (error) {
    next(error);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }
    const target = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, role: true },
    });
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });
    if (target.role === 'ADMIN') {
      const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, message: 'Cannot delete the last administrator.' });
      }
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    console.log(`ADMIN_AUDIT user_deleted admin=${req.user.id} target=${req.params.id}`);
    return sendSuccess(res, null, 'User deleted.');
  } catch (error) {
    next(error);
  }
};

export const getAdminResumes = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || '').trim();
    const templateId = String(req.query.templateId || '');
    const visibility = String(req.query.visibility || '');
    const from = req.query.from ? new Date(String(req.query.from)) : null;
    const to = req.query.to ? new Date(String(req.query.to)) : null;

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { user: { is: { email: { contains: search, mode: 'insensitive' } } } },
        { user: { is: { profile: { is: { firstName: { contains: search, mode: 'insensitive' } } } } } },
        { user: { is: { profile: { is: { lastName: { contains: search, mode: 'insensitive' } } } } } },
      ];
    }
    if (templateId) where.templateId = templateId;
    if (visibility === 'PUBLIC') where.isPublic = true;
    if (visibility === 'PRIVATE') where.isPublic = false;
    if ((from && !Number.isNaN(from.getTime())) || (to && !Number.isNaN(to.getTime()))) {
      where.createdAt = {};
      if (from && !Number.isNaN(from.getTime())) where.createdAt.gte = from;
      if (to && !Number.isNaN(to.getTime())) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [resumes, total, templates] = await Promise.all([
      prisma.resume.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          isPublic: true,
          language: true,
          tone: true,
          createdAt: true,
          updatedAt: true,
          template: { select: { id: true, name: true, category: true } },
          user: {
            select: {
              id: true,
              email: true,
              profile: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.resume.count({ where }),
      prisma.template.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, category: true },
      }),
    ]);

    return sendSuccess(res, {
      resumes,
      templates,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        title: true,
        content: true,
        settings: true,
        language: true,
        tone: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true,
        template: { select: { id: true, name: true, category: true, description: true } },
        jobDescription: { select: { id: true, title: true, company: true, createdAt: true } },
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isSuspended: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                professionalTitle: true,
              },
            },
          },
        },
        _count: { select: { versions: true, atsAnalyses: true, applications: true } },
      },
    });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });
    return sendSuccess(res, { resume });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminResume = async (req, res, next) => {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
      select: { id: true, title: true },
    });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found.' });

    await prisma.resume.delete({ where: { id: req.params.id } });
    console.log(`ADMIN_AUDIT resume_deleted admin=${req.user.id} resume=${resume.id}`);
    return sendSuccess(res, null, 'Resume deleted.');
  } catch (error) {
    next(error);
  }
};

export const getAdminCoverLetters = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || '').trim();
    const tone = String(req.query.tone || '');
    const from = req.query.from ? new Date(String(req.query.from)) : null;
    const to = req.query.to ? new Date(String(req.query.to)) : null;

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { jobDescription: { is: { title: { contains: search, mode: 'insensitive' } } } },
        { jobDescription: { is: { company: { contains: search, mode: 'insensitive' } } } },
        { user: { is: { email: { contains: search, mode: 'insensitive' } } } },
        { user: { is: { profile: { is: { firstName: { contains: search, mode: 'insensitive' } } } } } },
        { user: { is: { profile: { is: { lastName: { contains: search, mode: 'insensitive' } } } } } },
      ];
    }
    if (tone) where.tone = tone;
    if ((from && !Number.isNaN(from.getTime())) || (to && !Number.isNaN(to.getTime()))) {
      where.createdAt = {};
      if (from && !Number.isNaN(from.getTime())) where.createdAt.gte = from;
      if (to && !Number.isNaN(to.getTime())) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [coverLetters, total] = await Promise.all([
      prisma.coverLetter.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          tone: true,
          createdAt: true,
          updatedAt: true,
          jobDescription: { select: { id: true, title: true, company: true } },
          user: {
            select: {
              id: true,
              email: true,
              profile: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.coverLetter.count({ where }),
    ]);

    return sendSuccess(res, {
      coverLetters,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminCoverLetter = async (req, res, next) => {
  try {
    const coverLetter = await prisma.coverLetter.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        title: true,
        content: true,
        tone: true,
        createdAt: true,
        updatedAt: true,
        resume: { select: { id: true, title: true } },
        jobDescription: { select: { id: true, title: true, company: true } },
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isSuspended: true,
            profile: { select: { firstName: true, lastName: true, professionalTitle: true } },
          },
        },
        _count: { select: { applications: true } },
      },
    });
    if (!coverLetter) return res.status(404).json({ success: false, message: 'Cover letter not found.' });
    return sendSuccess(res, { coverLetter });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminCoverLetter = async (req, res, next) => {
  try {
    const coverLetter = await prisma.coverLetter.findUnique({
      where: { id: req.params.id },
      select: { id: true, title: true },
    });
    if (!coverLetter) return res.status(404).json({ success: false, message: 'Cover letter not found.' });

    await prisma.coverLetter.delete({ where: { id: req.params.id } });
    console.log(`ADMIN_AUDIT cover_letter_deleted admin=${req.user.id} coverLetter=${coverLetter.id}`);
    return sendSuccess(res, null, 'Cover letter deleted.');
  } catch (error) {
    next(error);
  }
};

export const getAdminJobs = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || '').trim();
    const analyzed = String(req.query.analyzed || '');
    const from = req.query.from ? new Date(String(req.query.from)) : null;
    const to = req.query.to ? new Date(String(req.query.to)) : null;

    const where = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { user: { is: { email: { contains: search, mode: 'insensitive' } } } },
        { user: { is: { profile: { is: { firstName: { contains: search, mode: 'insensitive' } } } } } },
        { user: { is: { profile: { is: { lastName: { contains: search, mode: 'insensitive' } } } } } },
      ];
    }
    if (analyzed === 'ANALYZED') where.isAnalyzed = true;
    if (analyzed === 'NOT_ANALYZED') where.isAnalyzed = false;
    if ((from && !Number.isNaN(from.getTime())) || (to && !Number.isNaN(to.getTime()))) {
      where.createdAt = {};
      if (from && !Number.isNaN(from.getTime())) where.createdAt.gte = from;
      if (to && !Number.isNaN(to.getTime())) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [jobs, total] = await Promise.all([
      prisma.jobDescription.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          company: true,
          isAnalyzed: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              email: true,
              profile: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.jobDescription.count({ where }),
    ]);

    return sendSuccess(res, {
      jobs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminJob = async (req, res, next) => {
  try {
    const job = await prisma.jobDescription.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        title: true,
        company: true,
        rawText: true,
        extractedData: true,
        isAnalyzed: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isSuspended: true,
            profile: { select: { firstName: true, lastName: true, professionalTitle: true } },
          },
        },
        _count: {
          select: { resumes: true, coverLetters: true, applications: true, atsAnalyses: true },
        },
      },
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job description not found.' });
    return sendSuccess(res, { job });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminJob = async (req, res, next) => {
  try {
    const job = await prisma.jobDescription.findUnique({
      where: { id: req.params.id },
      select: { id: true, title: true },
    });
    if (!job) return res.status(404).json({ success: false, message: 'Job description not found.' });

    await prisma.jobDescription.delete({ where: { id: req.params.id } });
    console.log(`ADMIN_AUDIT job_deleted admin=${req.user.id} job=${job.id}`);
    return sendSuccess(res, null, 'Job description deleted.');
  } catch (error) {
    next(error);
  }
};

const makeSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const getAdminTemplates = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = String(req.query.search || '').trim();
    const category = String(req.query.category || '');
    const access = String(req.query.access || '');
    const status = String(req.query.status || '');

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) where.category = category;
    if (access === 'PREMIUM') where.isPremium = true;
    if (access === 'FREE') where.isPremium = false;
    if (status === 'ACTIVE') where.isActive = true;
    if (status === 'INACTIVE') where.isActive = false;

    const [templates, total, categories] = await Promise.all([
      prisma.template.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          description: true,
          previewUrl: true,
          configuration: true,
          isActive: true,
          isPremium: true,
          displayOrder: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { resumes: true } },
        },
      }),
      prisma.template.count({ where }),
      prisma.template.findMany({
        distinct: ['category'],
        select: { category: true },
        orderBy: { category: 'asc' },
      }),
    ]);

    return sendSuccess(res, {
      templates,
      categories: categories.map((item) => item.category),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminTemplate = async (req, res, next) => {
  try {
    const template = await prisma.template.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { resumes: true } } },
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found.' });
    return sendSuccess(res, { template });
  } catch (error) {
    next(error);
  }
};

export const createAdminTemplate = async (req, res, next) => {
  try {
    const slug = makeSlug(req.body.slug || req.body.name);
    if (!slug) return res.status(400).json({ success: false, message: 'A valid slug could not be generated.' });
    const template = await prisma.template.create({
      data: {
        name: req.body.name,
        slug,
        category: req.body.category,
        description: req.body.description || null,
        previewUrl: req.body.previewUrl || null,
        configuration: req.body.configuration || null,
        isPremium: req.body.isPremium ?? false,
        isActive: req.body.isActive ?? true,
        displayOrder: req.body.displayOrder ?? 0,
      },
    });
    console.log(`ADMIN_AUDIT template_created admin=${req.user.id} template=${template.id}`);
    return sendSuccess(res, { template }, 'Template created.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateAdminTemplate = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (data.slug !== undefined) data.slug = makeSlug(data.slug);
    if (data.name !== undefined && data.slug === undefined) {
      const existing = await prisma.template.findUnique({
        where: { id: req.params.id },
        select: { slug: true },
      });
      if (!existing) return res.status(404).json({ success: false, message: 'Template not found.' });
    }
    if (data.slug === '') return res.status(400).json({ success: false, message: 'A valid slug is required.' });

    const template = await prisma.template.update({
      where: { id: req.params.id },
      data,
    });
    console.log(`ADMIN_AUDIT template_updated admin=${req.user.id} template=${template.id}`);
    return sendSuccess(res, { template }, 'Template updated.');
  } catch (error) {
    next(error);
  }
};

export const deleteAdminTemplate = async (req, res, next) => {
  try {
    const template = await prisma.template.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true },
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found.' });

    await prisma.template.delete({ where: { id: req.params.id } });
    console.log(`ADMIN_AUDIT template_deleted admin=${req.user.id} template=${template.id}`);
    return sendSuccess(res, null, 'Template deleted.');
  } catch (error) {
    next(error);
  }
};
