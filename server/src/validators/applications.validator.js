import { z } from 'zod';

const statusEnum = z.enum(['INTERESTED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'REJECTED', 'ACCEPTED']);

export const createApplicationSchema = z.object({
  company: z.string({ required_error: 'Company is required' }).min(1).max(200).trim(),
  jobTitle: z.string({ required_error: 'Job title is required' }).min(1).max(200).trim(),
  jobUrl: z.string().url('Enter a valid URL').optional().nullable().or(z.literal('')),
  status: statusEnum.default('INTERESTED'),
  applicationDate: z.string().optional().nullable().or(z.literal('')),
  deadline: z.string().optional().nullable().or(z.literal('')),
  interviewDate: z.string().optional().nullable().or(z.literal('')),
  resumeId: z.string().uuid().optional().nullable(),
  coverLetterId: z.string().uuid().optional().nullable(),
  jobDescriptionId: z.string().uuid().optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
});

export const updateApplicationSchema = z.object({
  company: z.string().min(1).max(200).trim().optional(),
  jobTitle: z.string().min(1).max(200).trim().optional(),
  jobUrl: z.string().url('Enter a valid URL').optional().nullable().or(z.literal('')),
  status: statusEnum.optional(),
  applicationDate: z.string().optional().nullable().or(z.literal('')),
  deadline: z.string().optional().nullable().or(z.literal('')),
  interviewDate: z.string().optional().nullable().or(z.literal('')),
  resumeId: z.string().uuid().optional().nullable(),
  coverLetterId: z.string().uuid().optional().nullable(),
  jobDescriptionId: z.string().uuid().optional().nullable(),
  notes: z.string().max(5000).optional().nullable(),
});
