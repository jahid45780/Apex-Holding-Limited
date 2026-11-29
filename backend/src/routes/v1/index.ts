import { Router } from 'express';
import * as authCtrl from '../../controllers/authController';
import * as contentCtrl from '../../controllers/contentController';
import * as engagementCtrl from '../../controllers/engagementController';
import * as productCtrl from '../../controllers/productController';
import * as systemCtrl from '../../controllers/systemController';
import { getDatabaseStatus } from '../../config/db';
import { requireAuth, requireRole } from '../../middleware/auth';
import { asyncHandler, ensureDbConnection } from '../../middleware/errorHandler';
import { loginRateLimiter, publicSubmissionLimiter } from '../../middleware/rateLimit';
import { uploadMemory } from '../../middleware/upload';
import { validateBody } from '../../middleware/validate';
import {
  aboutSchema,
  careerSchema,
  certificationSchema,
  changePasswordSchema,
  contactInquiryAdminUpdateSchema,
  createAdminUserSchema,
  csrSchema,
  divisionSchema,
  forgotPasswordSchema,
  gallerySchema,
  heroSlideSchema,
  jobApplicationUpdateSchema,
  loginSchema,
  mediaDeleteSchema,
  productCategorySchema,
  productSchema,
  resetPasswordSchema,
  seoSettingsSchema,
  serviceSchema,
  setupAdminSchema,
  subsidiarySchema,
  sustainabilitySchema,
  teamMemberSchema,
  testimonialSchema,
  trackingSettingsSchema,
  updateAdminUserSchema,
  updateProfileSchema,
  websiteSettingsSchema,
} from '../../validators/schemas';

const v1 = Router();

// Health & DB Diagnostics
v1.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Apex Holdings Limited API v1',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Auth setup status does not crash when DB is not connected yet
v1.get('/auth/setup-status', asyncHandler(authCtrl.getSetupStatus));

// All remaining database-backed routes ensure MongoDB is connected
v1.use(ensureDbConnection);

// ---------------- AUTH ----------------
v1.post('/auth/setup', loginRateLimiter, validateBody(setupAdminSchema), asyncHandler(authCtrl.setupInitialAdmin));
v1.post('/auth/login', loginRateLimiter, validateBody(loginSchema), asyncHandler(authCtrl.loginAdmin));
v1.post('/auth/logout', asyncHandler(authCtrl.logoutAdmin));
v1.post('/auth/forgot-password', loginRateLimiter, validateBody(forgotPasswordSchema), asyncHandler(authCtrl.forgotPassword));
v1.post('/auth/reset-password', loginRateLimiter, validateBody(resetPasswordSchema), asyncHandler(authCtrl.resetPassword));
v1.get('/auth/me', requireAuth, asyncHandler(authCtrl.getCurrentAdmin));
v1.patch('/auth/profile', requireAuth, validateBody(updateProfileSchema), asyncHandler(authCtrl.updateProfile));
v1.post('/auth/change-password', requireAuth, validateBody(changePasswordSchema), asyncHandler(authCtrl.changePassword));

// ---------------- HERO SLIDES ----------------
v1.get('/hero', asyncHandler(contentCtrl.getPublicHeroSlides));
v1.get('/hero/admin', requireAuth, asyncHandler(contentCtrl.getAdminHeroSlides));
v1.post('/hero', requireAuth, requireRole('super_admin', 'editor'), validateBody(heroSlideSchema), asyncHandler(contentCtrl.createHeroSlide));
v1.put('/hero/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(heroSlideSchema.partial()), asyncHandler(contentCtrl.updateHeroSlide));
v1.patch('/hero/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(heroSlideSchema.partial()), asyncHandler(contentCtrl.updateHeroSlide));
v1.delete('/hero/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteHeroSlide));

// ---------------- ABOUT ----------------
v1.get('/about', asyncHandler(contentCtrl.getPublicAbout));
v1.get('/about/admin', requireAuth, asyncHandler(contentCtrl.getAdminAbout));
v1.put('/about', requireAuth, requireRole('super_admin', 'editor'), validateBody(aboutSchema), asyncHandler(contentCtrl.upsertAbout));
v1.patch('/about', requireAuth, requireRole('super_admin', 'editor'), validateBody(aboutSchema.partial()), asyncHandler(contentCtrl.upsertAbout));

// ---------------- DIVISIONS ----------------
v1.get('/divisions', asyncHandler(contentCtrl.getPublicDivisions));
v1.get('/divisions/admin', requireAuth, asyncHandler(contentCtrl.getAdminDivisions));
v1.get('/divisions/:slug', asyncHandler(contentCtrl.getPublicDivisionBySlug));
v1.post('/divisions', requireAuth, requireRole('super_admin', 'editor'), validateBody(divisionSchema), asyncHandler(contentCtrl.createDivision));
v1.put('/divisions/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(divisionSchema.partial()), asyncHandler(contentCtrl.updateDivision));
v1.patch('/divisions/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(divisionSchema.partial()), asyncHandler(contentCtrl.updateDivision));
v1.delete('/divisions/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteDivision));

// ---------------- SUBSIDIARIES ----------------
v1.get('/subsidiaries', asyncHandler(contentCtrl.getPublicSubsidiaries));
v1.get('/subsidiaries/admin', requireAuth, asyncHandler(contentCtrl.getAdminSubsidiaries));
v1.post('/subsidiaries', requireAuth, requireRole('super_admin', 'editor'), validateBody(subsidiarySchema), asyncHandler(contentCtrl.createSubsidiary));
v1.put('/subsidiaries/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(subsidiarySchema.partial()), asyncHandler(contentCtrl.updateSubsidiary));
v1.patch('/subsidiaries/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(subsidiarySchema.partial()), asyncHandler(contentCtrl.updateSubsidiary));
v1.delete('/subsidiaries/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteSubsidiary));

// ---------------- PRODUCTS & CATEGORIES ----------------
v1.get('/products/categories', asyncHandler(productCtrl.getPublicCategories));
v1.get('/products/categories/admin', requireAuth, asyncHandler(productCtrl.getAdminCategories));
v1.post('/products/categories', requireAuth, requireRole('super_admin', 'editor'), validateBody(productCategorySchema), asyncHandler(productCtrl.createCategory));
v1.put('/products/categories/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(productCategorySchema.partial()), asyncHandler(productCtrl.updateCategory));
v1.patch('/products/categories/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(productCategorySchema.partial()), asyncHandler(productCtrl.updateCategory));
v1.delete('/products/categories/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(productCtrl.deleteCategory));

v1.get('/products', asyncHandler(productCtrl.getPublicProducts));
v1.get('/products/admin', requireAuth, asyncHandler(productCtrl.getAdminProducts));
v1.get('/products/:slug', asyncHandler(productCtrl.getPublicProductBySlug));
v1.post('/products', requireAuth, requireRole('super_admin', 'editor'), validateBody(productSchema), asyncHandler(productCtrl.createProduct));
v1.put('/products/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(productSchema.partial()), asyncHandler(productCtrl.updateProduct));
v1.patch('/products/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(productSchema.partial()), asyncHandler(productCtrl.updateProduct));
v1.delete('/products/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(productCtrl.deleteProduct));

// ---------------- SERVICES ----------------
v1.get('/services', asyncHandler(contentCtrl.getPublicServices));
v1.get('/services/admin', requireAuth, asyncHandler(contentCtrl.getAdminServices));
v1.post('/services', requireAuth, requireRole('super_admin', 'editor'), validateBody(serviceSchema), asyncHandler(contentCtrl.createService));
v1.put('/services/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(serviceSchema.partial()), asyncHandler(contentCtrl.updateService));
v1.patch('/services/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(serviceSchema.partial()), asyncHandler(contentCtrl.updateService));
v1.delete('/services/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteService));

// ---------------- SUSTAINABILITY, CERTIFICATIONS & CSR ----------------
v1.get('/sustainability', asyncHandler(contentCtrl.getPublicSustainability));
v1.get('/sustainability/admin', requireAuth, asyncHandler(contentCtrl.getAdminSustainability));
v1.put('/sustainability', requireAuth, requireRole('super_admin', 'editor'), validateBody(sustainabilitySchema), asyncHandler(contentCtrl.upsertSustainability));
v1.patch('/sustainability', requireAuth, requireRole('super_admin', 'editor'), validateBody(sustainabilitySchema.partial()), asyncHandler(contentCtrl.upsertSustainability));

v1.get('/certifications', asyncHandler(contentCtrl.getPublicCertifications));
v1.get('/certifications/admin', requireAuth, asyncHandler(contentCtrl.getAdminCertifications));
v1.post('/certifications', requireAuth, requireRole('super_admin', 'editor'), validateBody(certificationSchema), asyncHandler(contentCtrl.createCertification));
v1.put('/certifications/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(certificationSchema.partial()), asyncHandler(contentCtrl.updateCertification));
v1.patch('/certifications/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(certificationSchema.partial()), asyncHandler(contentCtrl.updateCertification));
v1.delete('/certifications/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteCertification));

v1.get('/csr', asyncHandler(contentCtrl.getPublicCSR));
v1.get('/csr/admin', requireAuth, asyncHandler(contentCtrl.getAdminCSR));
v1.put('/csr', requireAuth, requireRole('super_admin', 'editor'), validateBody(csrSchema), asyncHandler(contentCtrl.upsertCSR));
v1.patch('/csr', requireAuth, requireRole('super_admin', 'editor'), validateBody(csrSchema.partial()), asyncHandler(contentCtrl.upsertCSR));

// ---------------- TEAM & TESTIMONIALS ----------------
v1.get('/team', asyncHandler(contentCtrl.getPublicTeam));
v1.get('/team/admin', requireAuth, asyncHandler(contentCtrl.getAdminTeam));
v1.post('/team', requireAuth, requireRole('super_admin', 'editor'), validateBody(teamMemberSchema), asyncHandler(contentCtrl.createTeamMember));
v1.put('/team/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(teamMemberSchema.partial()), asyncHandler(contentCtrl.updateTeamMember));
v1.patch('/team/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(teamMemberSchema.partial()), asyncHandler(contentCtrl.updateTeamMember));
v1.delete('/team/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteTeamMember));

v1.get('/testimonials', asyncHandler(contentCtrl.getPublicTestimonials));
v1.get('/testimonials/admin', requireAuth, asyncHandler(contentCtrl.getAdminTestimonials));
v1.post('/testimonials', requireAuth, requireRole('super_admin', 'editor'), validateBody(testimonialSchema), asyncHandler(contentCtrl.createTestimonial));
v1.put('/testimonials/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(testimonialSchema.partial()), asyncHandler(contentCtrl.updateTestimonial));
v1.patch('/testimonials/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(testimonialSchema.partial()), asyncHandler(contentCtrl.updateTestimonial));
v1.delete('/testimonials/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteTestimonial));

// ---------------- GALLERY & MEDIA ----------------
v1.get('/gallery', asyncHandler(contentCtrl.getPublicGallery));
v1.get('/gallery/admin', requireAuth, asyncHandler(contentCtrl.getAdminGallery));
v1.post('/gallery', requireAuth, requireRole('super_admin', 'editor'), validateBody(gallerySchema), asyncHandler(contentCtrl.createGalleryItem));
v1.put('/gallery/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(gallerySchema.partial()), asyncHandler(contentCtrl.updateGalleryItem));
v1.patch('/gallery/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(gallerySchema.partial()), asyncHandler(contentCtrl.updateGalleryItem));
v1.delete('/gallery/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(contentCtrl.deleteGalleryItem));

v1.post('/media/upload', requireAuth, requireRole('super_admin', 'editor'), uploadMemory.single('file'), asyncHandler(contentCtrl.uploadMediaAsset));
v1.post('/media/delete', requireAuth, requireRole('super_admin', 'editor'), validateBody(mediaDeleteSchema), asyncHandler(contentCtrl.deleteMediaAsset));

// ---------------- CAREERS & APPLICATIONS ----------------
v1.get('/career', asyncHandler(engagementCtrl.getPublicCareers));
v1.get('/career/admin', requireAuth, asyncHandler(engagementCtrl.getAdminCareers));
v1.post('/career', requireAuth, requireRole('super_admin', 'editor'), validateBody(careerSchema), asyncHandler(engagementCtrl.createCareer));
v1.put('/career/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(careerSchema.partial()), asyncHandler(engagementCtrl.updateCareer));
v1.patch('/career/:id', requireAuth, requireRole('super_admin', 'editor'), validateBody(careerSchema.partial()), asyncHandler(engagementCtrl.updateCareer));
v1.delete('/career/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(engagementCtrl.deleteCareer));

v1.post('/career/apply', publicSubmissionLimiter, uploadMemory.single('resume'), asyncHandler(engagementCtrl.submitJobApplication));
v1.get('/career/applications/admin', requireAuth, asyncHandler(engagementCtrl.getAdminApplications));
v1.patch('/career/applications/:id', requireAuth, requireRole('super_admin', 'editor', 'moderator'), validateBody(jobApplicationUpdateSchema), asyncHandler(engagementCtrl.updateAdminApplication));
v1.delete('/career/applications/:id', requireAuth, requireRole('super_admin', 'moderator'), asyncHandler(engagementCtrl.deleteAdminApplication));

// ---------------- CONTACT & INQUIRIES ----------------
v1.get('/contact', asyncHandler(engagementCtrl.getPublicContactInfo));
v1.post('/inquiries', publicSubmissionLimiter, uploadMemory.single('attachment'), asyncHandler(engagementCtrl.submitPublicInquiry));
v1.get('/inquiries', requireAuth, asyncHandler(engagementCtrl.getAdminInquiries));
v1.get('/inquiries/export/csv', requireAuth, asyncHandler(engagementCtrl.exportInquiriesCsv));
v1.patch('/inquiries/:id', requireAuth, requireRole('super_admin', 'editor', 'moderator'), validateBody(contactInquiryAdminUpdateSchema), asyncHandler(engagementCtrl.updateAdminInquiry));
v1.delete('/inquiries/:id', requireAuth, requireRole('super_admin', 'moderator'), asyncHandler(engagementCtrl.deleteAdminInquiry));

// ---------------- SETTINGS, SEO, TRACKING, ANALYTICS, ADMINS, LOGS ----------------
v1.get('/settings', asyncHandler(systemCtrl.getPublicSettings));
v1.get('/settings/admin', requireAuth, asyncHandler(systemCtrl.getAdminSettings));
v1.put('/settings', requireAuth, requireRole('super_admin', 'editor'), validateBody(websiteSettingsSchema), asyncHandler(systemCtrl.updateAdminSettings));
v1.patch('/settings', requireAuth, requireRole('super_admin', 'editor'), validateBody(websiteSettingsSchema.partial()), asyncHandler(systemCtrl.updateAdminSettings));

v1.get('/tracking', asyncHandler(systemCtrl.getPublicTracking));
v1.get('/tracking/admin', requireAuth, asyncHandler(systemCtrl.getAdminTracking));
v1.put('/tracking', requireAuth, requireRole('super_admin', 'editor'), validateBody(trackingSettingsSchema.partial()), asyncHandler(systemCtrl.updateAdminTracking));
v1.patch('/tracking', requireAuth, requireRole('super_admin', 'editor'), validateBody(trackingSettingsSchema.partial()), asyncHandler(systemCtrl.updateAdminTracking));
v1.get('/tracking/test', requireAuth, asyncHandler(systemCtrl.testTrackingConfig));

v1.get('/seo', asyncHandler(systemCtrl.getPublicSeo));
v1.get('/seo/admin', requireAuth, asyncHandler(systemCtrl.getAdminSeo));
v1.put('/seo', requireAuth, requireRole('super_admin', 'editor'), validateBody(seoSettingsSchema), asyncHandler(systemCtrl.upsertAdminSeo));
v1.patch('/seo', requireAuth, requireRole('super_admin', 'editor'), validateBody(seoSettingsSchema), asyncHandler(systemCtrl.upsertAdminSeo));
v1.delete('/seo/:id', requireAuth, requireRole('super_admin', 'editor'), asyncHandler(systemCtrl.deleteAdminSeo));

v1.get('/analytics', requireAuth, asyncHandler(systemCtrl.getDashboardAnalytics));
v1.get('/dashboard', requireAuth, asyncHandler(systemCtrl.getDashboardAnalytics));

v1.get('/admins', requireAuth, requireRole('super_admin'), asyncHandler(systemCtrl.getAdminUsers));
v1.post('/admins', requireAuth, requireRole('super_admin'), validateBody(createAdminUserSchema), asyncHandler(systemCtrl.createAdminUser));
v1.patch('/admins/:id', requireAuth, requireRole('super_admin'), validateBody(updateAdminUserSchema), asyncHandler(systemCtrl.updateAdminUser));
v1.delete('/admins/:id', requireAuth, requireRole('super_admin'), asyncHandler(systemCtrl.deleteAdminUser));

v1.get('/activity-logs', requireAuth, asyncHandler(systemCtrl.getActivityLogs));

export default v1;
