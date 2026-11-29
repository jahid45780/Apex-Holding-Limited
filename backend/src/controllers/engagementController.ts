import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  deleteFromCloudinary,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from '../config/cloudinary';
import { isDatabaseConnected } from '../config/db';
import type { AuthenticatedRequest } from '../middleware/auth';
import { Career } from '../models/Career';
import { ContactInquiry } from '../models/ContactInquiry';
import { JobApplication } from '../models/JobApplication';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { logAdminActivity } from '../services/activityService';
import { sendInquiryNotificationEmail } from '../services/emailService';
import {
  handleOfflineInquiry,
  handleOfflineJobApplication,
} from '../services/offlineFallback';
import { toSlug } from '../utils/slugify';
import { contactInquiryPublicSchema } from '../validators/schemas';

// ---------------- CONTACT INFO & INQUIRIES ----------------
export async function getPublicContactInfo(_req: Request, res: Response): Promise<void> {
  const settings = await WebsiteSettings.findOne().lean();
  if (!settings) {
    res.json({ success: true, data: null });
    return;
  }
  res.json({
    success: true,
    data: {
      contactTitle: settings.contactTitle,
      contactDescription: settings.contactDescription,
      officeAddress: settings.officeAddress,
      phones: settings.phones,
      emails: settings.emails,
      mapEmbedUrl: settings.mapEmbedUrl,
      workingHours: settings.workingHours,
      socialLinks: settings.socialLinks,
    },
  });
}

export async function submitPublicInquiry(req: Request, res: Response): Promise<void> {
  if (!isDatabaseConnected()) {
    handleOfflineInquiry(req, res);
    return;
  }
  const parsed = contactInquiryPublicSchema.parse(req.body);

  let attachmentUrl = '';
  let attachmentPublicId = '';
  let attachmentName = '';

  if (req.file) {
    attachmentName = req.file.originalname;
    if (isCloudinaryConfigured()) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'inquiries',
        resourceType: 'raw',
        filename: req.file.originalname,
      });
      attachmentUrl = uploaded.url;
      attachmentPublicId = uploaded.publicId;
    }
  }

  const inquiry = await ContactInquiry.create({
    ...parsed,
    attachmentUrl,
    attachmentPublicId,
    attachmentName,
    status: 'New',
  });

  // Fire-and-forget SMTP notification if configured
  void sendInquiryNotificationEmail(parsed);

  res.status(201).json({
    success: true,
    message: 'Your inquiry has been submitted and recorded.',
    data: {
      id: inquiry._id,
      status: inquiry.status,
      createdAt: inquiry.createdAt,
    },
  });
}

function buildInquiryFilter(query: Request['query']): Record<string, unknown> {
  const filter: Record<string, unknown> = {};
  if (typeof query.status === 'string' && query.status && query.status !== 'All') {
    filter.status = query.status;
  }
  if (typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { fullName: regex },
      { companyName: regex },
      { email: regex },
      { subject: regex },
      { interestedDivision: regex },
      { interestedProduct: regex },
    ];
  }
  const dateFilter: Record<string, Date> = {};
  if (typeof query.from === 'string' && query.from) {
    const d = new Date(query.from);
    if (!Number.isNaN(d.getTime())) dateFilter.$gte = d;
  }
  if (typeof query.to === 'string' && query.to) {
    const d = new Date(query.to);
    if (!Number.isNaN(d.getTime())) {
      d.setHours(23, 59, 59, 999);
      dateFilter.$lte = d;
    }
  }
  if (Object.keys(dateFilter).length > 0) {
    filter.createdAt = dateFilter;
  }
  return filter;
}

export async function getAdminInquiries(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const filter = buildInquiryFilter(req.query);

  const [items, total] = await Promise.all([
    ContactInquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ContactInquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
}

export async function updateAdminInquiry(req: AuthenticatedRequest, res: Response): Promise<void> {
  const inquiry = await ContactInquiry.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!inquiry) {
    res.status(404).json({ success: false, message: 'Inquiry not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'ContactInquiry',
    targetId: String(inquiry._id),
    summary: `Updated inquiry from ${inquiry.fullName} to status ${inquiry.status}`,
    req,
  });
  res.json({ success: true, data: inquiry });
}

export async function deleteAdminInquiry(req: AuthenticatedRequest, res: Response): Promise<void> {
  const inquiry = await ContactInquiry.findByIdAndDelete(req.params.id);
  if (!inquiry) {
    res.status(404).json({ success: false, message: 'Inquiry not found.' });
    return;
  }
  if (inquiry.attachmentPublicId) {
    await deleteFromCloudinary(inquiry.attachmentPublicId, 'raw');
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'ContactInquiry',
    targetId: String(inquiry._id),
    summary: `Deleted inquiry from ${inquiry.fullName}`,
    req,
  });
  res.json({ success: true, message: 'Inquiry deleted.' });
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

export async function exportInquiriesCsv(req: Request, res: Response): Promise<void> {
  const filter = buildInquiryFilter(req.query);
  const items = await ContactInquiry.find(filter).sort({ createdAt: -1 }).lean();

  const headers = [
    'ID',
    'Date',
    'Full Name',
    'Company',
    'Email',
    'Phone',
    'Country',
    'Inquiry Type',
    'Division',
    'Product',
    'Subject',
    'Status',
    'Message',
    'Admin Notes',
  ];

  const rows = items.map((item) =>
    [
      item._id,
      item.createdAt ? new Date(item.createdAt).toISOString() : '',
      item.fullName,
      item.companyName,
      item.email,
      item.phone,
      item.country,
      item.inquiryType,
      item.interestedDivision,
      item.interestedProduct,
      item.subject,
      item.status,
      item.message,
      item.adminNotes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="apex-inquiries-export.csv"');
  res.send(csv);
}

// ---------------- CAREERS & JOB APPLICATIONS ----------------
export async function getPublicCareers(req: Request, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { isPublished: true, status: 'open' };
  if (typeof req.query.department === 'string' && req.query.department) {
    filter.department = req.query.department;
  }
  const jobs = await Career.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: jobs });
}

export async function getAdminCareers(_req: Request, res: Response): Promise<void> {
  const jobs = await Career.find().sort({ createdAt: -1 });
  res.json({ success: true, data: jobs });
}

export async function createCareer(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = {
    ...req.body,
    slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.title),
    deadline: req.body.deadline ? new Date(req.body.deadline) : null,
  };
  const job = await Career.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Career',
    targetId: String(job._id),
    summary: `Published job listing "${job.title}"`,
    req,
  });
  res.status(201).json({ success: true, data: job });
}

export async function updateCareer(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = toSlug(payload.slug);
  if (payload.deadline) payload.deadline = new Date(payload.deadline);

  const job = await Career.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!job) {
    res.status(404).json({ success: false, message: 'Job listing not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Career',
    targetId: String(job._id),
    summary: `Updated job listing "${job.title}"`,
    req,
  });
  res.json({ success: true, data: job });
}

export async function deleteCareer(req: AuthenticatedRequest, res: Response): Promise<void> {
  const job = await Career.findByIdAndDelete(req.params.id);
  if (!job) {
    res.status(404).json({ success: false, message: 'Job listing not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Career',
    targetId: String(job._id),
    summary: `Deleted job listing "${job.title}"`,
    req,
  });
  res.json({ success: true, message: 'Job listing deleted.' });
}

export async function submitJobApplication(req: Request, res: Response): Promise<void> {
  if (!isDatabaseConnected()) {
    handleOfflineJobApplication(req, res);
    return;
  }
  const candidateName = String(req.body.candidateName || '').trim();
  const candidateEmail = String(req.body.candidateEmail || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();
  const rawGender = String(req.body.gender || 'Male').trim();
  const gender: 'Male' | 'Female' | 'Other' =
    rawGender === 'Female' || rawGender === 'Other' ? rawGender : 'Male';
  const category = String(req.body.category || '').trim();
  const rawCareerId = req.body.careerId ? String(req.body.careerId).trim() : '';
  const careerId = rawCareerId && mongoose.Types.ObjectId.isValid(rawCareerId) ? rawCareerId : null;
  const coverNote = String(req.body.coverNote || '').trim();

  if (candidateName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail) || !category) {
    res.status(400).json({
      success: false,
      message: 'Candidate name, valid email, and job category are required.',
    });
    return;
  }

  let resumeUrl = '';
  let resumePublicId = '';
  const resumeOriginalName = req.file?.originalname || String(req.body.resumeOriginalName || 'resume.pdf');

  if (req.file && isCloudinaryConfigured()) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'resumes',
      resourceType: 'raw',
      filename: req.file.originalname,
    });
    resumeUrl = uploaded.url;
    resumePublicId = uploaded.publicId;
  }

  const application = await JobApplication.create({
    careerId,
    candidateName,
    candidateEmail,
    phone,
    gender,
    category,
    resumeUrl,
    resumePublicId,
    resumeOriginalName,
    coverNote,
    status: 'new',
  });

  res.status(201).json({
    success: true,
    message: 'Candidate application received.',
    data: { id: application._id, createdAt: application.createdAt },
  });
}

export async function getAdminApplications(req: Request, res: Response): Promise<void> {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.status === 'string' && req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }
  const items = await JobApplication.find(filter)
    .populate('careerId', 'title department')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: items });
}

export async function updateAdminApplication(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const updates: Record<string, unknown> = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.adminNotes !== undefined) updates.adminNotes = req.body.adminNotes;

  const item = await JobApplication.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'JobApplication',
    targetId: String(item._id),
    summary: `Updated applicant ${item.candidateName} status to ${item.status}`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteAdminApplication(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const item = await JobApplication.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }
  if (item.resumePublicId) {
    await deleteFromCloudinary(item.resumePublicId, 'raw');
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'JobApplication',
    targetId: String(item._id),
    summary: `Deleted application from ${item.candidateName}`,
    req,
  });
  res.json({ success: true, message: 'Application deleted.' });
}
