import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import {
  ActivityLog,
  Admin,
  BusinessDivision,
  Career,
  ContactInquiry,
  Gallery,
  HeroSlide,
  JobApplication,
  Product,
  SEOSettings,
  Subsidiary,
  TeamMember,
  Testimonial,
  TrackingSettings,
  WebsiteSettings,
} from '../models';
import { logAdminActivity } from '../services/activityService';

// ---------------- WEBSITE SETTINGS & NAVBAR ----------------
export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  const settings = await WebsiteSettings.findOne().lean();
  if (!settings) {
    res.json({ success: true, data: null });
    return;
  }
  const filteredNav = (settings.navbarLinks || [])
    .filter((l: { isEnabled?: boolean }) => l.isEnabled)
    .sort((a: { order?: number }, b: { order?: number }) => (a.order ?? 0) - (b.order ?? 0));

  res.json({
    success: true,
    data: {
      ...settings,
      navbarLinks: filteredNav,
    },
  });
}

export async function getAdminSettings(_req: Request, res: Response): Promise<void> {
  const settings = await WebsiteSettings.findOne();
  res.json({ success: true, data: settings });
}

export async function updateAdminSettings(req: AuthenticatedRequest, res: Response): Promise<void> {
  let settings = await WebsiteSettings.findOne();
  if (settings) {
    Object.assign(settings, req.body);
    await settings.save();
  } else {
    settings = await WebsiteSettings.create(req.body);
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'WebsiteSettings',
    targetId: String(settings._id),
    summary: 'Updated Website & Navigation settings',
    req,
  });
  res.json({ success: true, data: settings });
}

// ---------------- TRACKING SETTINGS (GTM / GA4 / META PIXEL) ----------------
export async function getPublicTracking(_req: Request, res: Response): Promise<void> {
  const tracking = await TrackingSettings.findOne().lean();
  if (!tracking) {
    res.json({ success: true, data: null });
    return;
  }
  // Expose strictly public client measurement IDs and event flags (never secrets)
  res.json({
    success: true,
    data: {
      gtmEnabled: tracking.gtmEnabled,
      gtmContainerId: tracking.gtmEnabled ? tracking.gtmContainerId : '',
      ga4Enabled: tracking.ga4Enabled,
      ga4MeasurementId: tracking.ga4Enabled ? tracking.ga4MeasurementId : '',
      preferGtmOverDirectGa4: tracking.preferGtmOverDirectGa4,
      ga4TrackPageViews: tracking.ga4TrackPageViews,
      ga4TrackEvents: tracking.ga4TrackEvents,
      metaPixelEnabled: tracking.metaPixelEnabled,
      metaPixelId: tracking.metaPixelEnabled ? tracking.metaPixelId : '',
      metaStandardEvents: tracking.metaStandardEvents,
      metaCustomEvents: (tracking.metaCustomEvents || []).filter(
        (e: { isEnabled?: boolean }) => e.isEnabled
      ),
      requireCookieConsent: tracking.requireCookieConsent,
    },
  });
}

export async function getAdminTracking(_req: Request, res: Response): Promise<void> {
  const tracking = await TrackingSettings.findOne();
  res.json({ success: true, data: tracking });
}

export async function updateAdminTracking(req: AuthenticatedRequest, res: Response): Promise<void> {
  let tracking = await TrackingSettings.findOne();
  if (tracking) {
    Object.assign(tracking, req.body);
    await tracking.save();
  } else {
    tracking = await TrackingSettings.create(req.body);
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'TrackingSettings',
    targetId: String(tracking._id),
    summary: `Updated tracking config (GTM: ${tracking.gtmEnabled ? tracking.gtmContainerId : 'Off'}, GA4: ${tracking.ga4Enabled ? tracking.ga4MeasurementId : 'Off'}, Meta Pixel: ${tracking.metaPixelEnabled ? tracking.metaPixelId : 'Off'})`,
    req,
  });
  res.json({ success: true, data: tracking });
}

export async function testTrackingConfig(_req: Request, res: Response): Promise<void> {
  const tracking = await TrackingSettings.findOne().lean();
  if (!tracking) {
    res.json({
      success: true,
      data: { gtmReady: false, ga4Ready: false, metaPixelReady: false },
    });
    return;
  }
  res.json({
    success: true,
    data: {
      gtmReady: Boolean(tracking.gtmEnabled && /^GTM-[A-Z0-9]{4,12}$/i.test(tracking.gtmContainerId)),
      ga4Ready: Boolean(tracking.ga4Enabled && /^G-[A-Z0-9]{6,14}$/i.test(tracking.ga4MeasurementId)),
      metaPixelReady: Boolean(tracking.metaPixelEnabled && /^\d{10,20}$/.test(tracking.metaPixelId)),
      deduplicationActive: tracking.gtmEnabled && tracking.ga4Enabled && tracking.preferGtmOverDirectGa4,
    },
  });
}

// ---------------- SEO SETTINGS ----------------
export async function getPublicSeo(req: Request, res: Response): Promise<void> {
  if (typeof req.query.pageKey === 'string' && req.query.pageKey) {
    const doc = await SEOSettings.findOne({ pageKey: req.query.pageKey.toLowerCase() }).lean();
    res.json({ success: true, data: doc });
    return;
  }
  const all = await SEOSettings.find().lean();
  res.json({ success: true, data: all });
}

export async function getAdminSeo(_req: Request, res: Response): Promise<void> {
  const items = await SEOSettings.find().sort({ pageKey: 1 });
  res.json({ success: true, data: items });
}

export async function upsertAdminSeo(req: AuthenticatedRequest, res: Response): Promise<void> {
  const pageKey = String(req.body.pageKey).toLowerCase().trim();
  const doc = await SEOSettings.findOneAndUpdate(
    { pageKey },
    { ...req.body, pageKey },
    { new: true, upsert: true, runValidators: true }
  );
  await logAdminActivity({
    admin: req.admin,
    action: 'UPSERT',
    module: 'SEOSettings',
    targetId: String(doc._id),
    summary: `Updated SEO metadata for "${pageKey}"`,
    req,
  });
  res.json({ success: true, data: doc });
}

export async function deleteAdminSeo(req: AuthenticatedRequest, res: Response): Promise<void> {
  const doc = await SEOSettings.findByIdAndDelete(req.params.id);
  if (!doc) {
    res.status(404).json({ success: false, message: 'SEO entry not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'SEOSettings',
    targetId: String(doc._id),
    summary: `Deleted SEO metadata for "${doc.pageKey}"`,
    req,
  });
  res.json({ success: true, message: 'SEO entry deleted.' });
}

// ---------------- REAL MONGODB DASHBOARD ANALYTICS ----------------
export async function getDashboardAnalytics(_req: Request, res: Response): Promise<void> {
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  fourteenDaysAgo.setHours(0, 0, 0, 0);

  const [
    divisionsCount,
    subsidiariesCount,
    productsCount,
    publishedProductsCount,
    heroSlidesCount,
    openCareersCount,
    applicationsCount,
    teamCount,
    galleryCount,
    testimonialsCount,
    totalInquiries,
    inquiriesByStatus,
    inquiriesTimeline,
    recentInquiries,
    recentActivities,
  ] = await Promise.all([
    BusinessDivision.countDocuments(),
    Subsidiary.countDocuments(),
    Product.countDocuments(),
    Product.countDocuments({ status: 'published' }),
    HeroSlide.countDocuments(),
    Career.countDocuments({ status: 'open', isPublished: true }),
    JobApplication.countDocuments(),
    TeamMember.countDocuments(),
    Gallery.countDocuments(),
    Testimonial.countDocuments(),
    ContactInquiry.countDocuments(),
    ContactInquiry.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ContactInquiry.aggregate([
      { $match: { createdAt: { $gte: fourteenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ContactInquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        divisions: divisionsCount,
        subsidiaries: subsidiariesCount,
        products: productsCount,
        publishedProducts: publishedProductsCount,
        heroSlides: heroSlidesCount,
        openCareers: openCareersCount,
        jobApplications: applicationsCount,
        teamMembers: teamCount,
        galleryItems: galleryCount,
        testimonials: testimonialsCount,
        totalInquiries,
      },
      inquiriesByStatus: inquiriesByStatus.map((row) => ({
        status: String(row._id),
        count: Number(row.count),
      })),
      inquiriesTimeline: inquiriesTimeline.map((row) => ({
        date: String(row._id),
        count: Number(row.count),
      })),
      recentInquiries,
      recentActivities,
    },
  });
}

// ---------------- ADMIN USERS & ACTIVITY LOGS ----------------
export async function getAdminUsers(_req: Request, res: Response): Promise<void> {
  const admins = await Admin.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: admins });
}

export async function createAdminUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, email, password, role, designation } = req.body as {
    name: string;
    email: string;
    password: string;
    role: 'super_admin' | 'editor' | 'moderator' | 'viewer';
    designation?: string;
  };
  const exists = await Admin.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409).json({ success: false, message: 'An admin with this email already exists.' });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const created = await Admin.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    status: 'active',
    designation: designation || 'CMS Editor',
  });
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'AdminUser',
    targetId: String(created._id),
    summary: `Created admin user ${created.email} (${created.role})`,
    req,
  });
  res.status(201).json({
    success: true,
    data: {
      _id: created._id,
      name: created.name,
      email: created.email,
      role: created.role,
      status: created.status,
      designation: created.designation,
      createdAt: created.createdAt,
    },
  });
}

export async function updateAdminUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  const target = await Admin.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!target) {
    res.status(404).json({ success: false, message: 'Admin user not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'AdminUser',
    targetId: String(target._id),
    summary: `Updated admin ${target.email} (role: ${target.role}, status: ${target.status})`,
    req,
  });
  res.json({ success: true, data: target });
}

export async function deleteAdminUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (req.admin && String(req.admin._id) === req.params.id) {
    res.status(400).json({ success: false, message: 'Cannot delete your own active session account.' });
    return;
  }
  const deleted = await Admin.findByIdAndDelete(req.params.id);
  if (!deleted) {
    res.status(404).json({ success: false, message: 'Admin user not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'AdminUser',
    targetId: String(deleted._id),
    summary: `Deleted admin account ${deleted.email}`,
    req,
  });
  res.json({ success: true, message: 'Admin user deleted.' });
}

export async function getActivityLogs(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
  const moduleFilter = typeof req.query.module === 'string' ? req.query.module.trim() : '';

  const filter: Record<string, unknown> = {};
  if (moduleFilter && moduleFilter !== 'All') {
    filter.module = moduleFilter;
  }

  const [items, total] = await Promise.all([
    ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ActivityLog.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
}
