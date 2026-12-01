import prisma from '../config/database.js';

const notFound = () => {
  const error = new Error('Application not found');
  error.statusCode = 404;
  throw error;
};

const verifyOwnership = async (userId, id) => {
  const application = await prisma.application.findUnique({ where: { id } });
  if (!application || application.userId !== userId) notFound();
  return application;
};

const normalizeDate = (value) => value ? new Date(value) : null;
const normalizeOptional = (value) => value === '' ? null : value;

export const getAllApplications = (userId, status) =>
  prisma.application.findMany({
    where: {
      userId,
      ...(status ? { status } : {}),
    },
    orderBy: [{ applicationDate: 'desc' }, { updatedAt: 'desc' }],
  });

export const getApplicationById = async (userId, id) => {
  await verifyOwnership(userId, id);
  return prisma.application.findUnique({ where: { id } });
};

export const createApplication = (userId, data) =>
  prisma.application.create({
    data: {
      userId,
      company: data.company,
      jobTitle: data.jobTitle,
      jobUrl: normalizeOptional(data.jobUrl),
      status: data.status ?? 'INTERESTED',
      applicationDate: normalizeDate(data.applicationDate),
      deadline: normalizeDate(data.deadline),
      interviewDate: normalizeDate(data.interviewDate),
      resumeId: data.resumeId ?? null,
      coverLetterId: data.coverLetterId ?? null,
      jobDescriptionId: data.jobDescriptionId ?? null,
      notes: data.notes ?? null,
    },
  });

export const updateApplication = async (userId, id, data) => {
  await verifyOwnership(userId, id);
  const patch = {};
  ['company', 'jobTitle', 'status', 'resumeId', 'coverLetterId', 'jobDescriptionId', 'notes'].forEach((key) => {
    if (data[key] !== undefined) patch[key] = data[key];
  });
  if (data.jobUrl !== undefined) patch.jobUrl = normalizeOptional(data.jobUrl);
  ['applicationDate', 'deadline', 'interviewDate'].forEach((key) => {
    if (data[key] !== undefined) patch[key] = normalizeDate(normalizeOptional(data[key]));
  });
  return prisma.application.update({ where: { id }, data: patch });
};

export const deleteApplication = async (userId, id) => {
  await verifyOwnership(userId, id);
  await prisma.application.delete({ where: { id } });
};
