import type { Request, Response } from 'express';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary';
import type { AuthenticatedRequest } from '../middleware/auth';
import {
  About,
  BusinessDivision,
  Certification,
  CSR,
  Gallery,
  HeroSlide,
  Product,
  Service,
  Subsidiary,
  Sustainability,
  TeamMember,
  Testimonial,
} from '../models';
import { logAdminActivity } from '../services/activityService';
import { toSlug } from '../utils/slugify';

// ---------------- HERO SLIDES ----------------
export async function getPublicHeroSlides(_req: Request, res: Response): Promise<void> {
  const slides = await HeroSlide.find({ isEnabled: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: slides });
}

export async function getAdminHeroSlides(_req: Request, res: Response): Promise<void> {
  const slides = await HeroSlide.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: slides });
}

export async function createHeroSlide(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (req.body.isActive) {
    await HeroSlide.updateMany({}, { isActive: false });
  }
  const slide = await HeroSlide.create(req.body);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'HeroSlide',
    targetId: String(slide._id),
    summary: `Created hero slide "${slide.title}"`,
    req,
  });
  res.status(201).json({ success: true, data: slide });
}

export async function updateHeroSlide(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (req.body.isActive) {
    await HeroSlide.updateMany({ _id: { $ne: req.params.id } }, { isActive: false });
  }
  const slide = await HeroSlide.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!slide) {
    res.status(404).json({ success: false, message: 'Hero slide not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'HeroSlide',
    targetId: String(slide._id),
    summary: `Updated hero slide "${slide.title}"`,
    req,
  });
  res.json({ success: true, data: slide });
}

export async function deleteHeroSlide(req: AuthenticatedRequest, res: Response): Promise<void> {
  const slide = await HeroSlide.findByIdAndDelete(req.params.id);
  if (!slide) {
    res.status(404).json({ success: false, message: 'Hero slide not found.' });
    return;
  }
  if (slide.backgroundPublicId) await deleteFromCloudinary(slide.backgroundPublicId, 'image');
  if (slide.mobilePublicId) await deleteFromCloudinary(slide.mobilePublicId, 'image');
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'HeroSlide',
    targetId: String(slide._id),
    summary: `Deleted hero slide "${slide.title}"`,
    req,
  });
  res.json({ success: true, message: 'Hero slide deleted.' });
}

// ---------------- ABOUT PAGE ----------------
export async function getPublicAbout(_req: Request, res: Response): Promise<void> {
  const about = await About.findOne({ isPublished: true }).lean();
  if (!about) {
    res.json({ success: true, data: null });
    return;
  }
  type OrderedPublishedItem = { isPublished?: boolean; order?: number };
  const byPublishedAndOrder = <T extends OrderedPublishedItem>(items: T[] = []) =>
    items
      .filter((i) => i.isPublished !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const filtered = {
    ...about,
    coreValues: byPublishedAndOrder(about.coreValues),
    statistics: byPublishedAndOrder(about.statistics),
    timeline: byPublishedAndOrder(about.timeline),
    achievements: byPublishedAndOrder(about.achievements),
    corporateImages: byPublishedAndOrder(about.corporateImages),
  };
  res.json({ success: true, data: filtered });
}

export async function getAdminAbout(_req: Request, res: Response): Promise<void> {
  const about = await About.findOne();
  res.json({ success: true, data: about });
}

export async function upsertAbout(req: AuthenticatedRequest, res: Response): Promise<void> {
  let about = await About.findOne();
  if (about) {
    Object.assign(about, req.body);
    await about.save();
  } else {
    about = await About.create(req.body);
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'About',
    targetId: String(about._id),
    summary: 'Updated About page content',
    req,
  });
  res.json({ success: true, data: about });
}

// ---------------- DIVISIONS & SUBSIDIARIES ----------------
export async function getPublicDivisions(_req: Request, res: Response): Promise<void> {
  const divisions = await BusinessDivision.find({ isPublished: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();
  const subsidiaries = await Subsidiary.find({ isPublished: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  const grouped = divisions.map((div) => ({
    ...div,
    companies: subsidiaries.filter((s) => String(s.divisionId) === String(div._id)),
  }));

  res.json({ success: true, data: grouped });
}

export async function getPublicDivisionBySlug(req: Request, res: Response): Promise<void> {
  const division = await BusinessDivision.findOne({
    slug: req.params.slug,
    isPublished: true,
  }).lean();
  if (!division) {
    res.status(404).json({ success: false, message: 'Business division not found.' });
    return;
  }

  const [subsidiaries, products, services] = await Promise.all([
    Subsidiary.find({ divisionId: division._id, isPublished: true }).sort({ order: 1 }).lean(),
    Product.find({ divisionId: division._id, status: 'published' })
      .populate('categoryId', 'name slug')
      .sort({ order: 1 })
      .lean(),
    Service.find({ divisionId: division._id, isPublished: true }).sort({ order: 1 }).lean(),
  ]);

  res.json({
    success: true,
    data: {
      ...division,
      companies: subsidiaries,
      products,
      services,
    },
  });
}

export async function getAdminDivisions(_req: Request, res: Response): Promise<void> {
  const divisions = await BusinessDivision.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: divisions });
}

export async function createDivision(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body, slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.name) };
  const division = await BusinessDivision.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'BusinessDivision',
    targetId: String(division._id),
    summary: `Created division "${division.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: division });
}

export async function updateDivision(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = toSlug(payload.slug);
  const division = await BusinessDivision.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!division) {
    res.status(404).json({ success: false, message: 'Division not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'BusinessDivision',
    targetId: String(division._id),
    summary: `Updated division "${division.name}"`,
    req,
  });
  res.json({ success: true, data: division });
}

export async function deleteDivision(req: AuthenticatedRequest, res: Response): Promise<void> {
  const division = await BusinessDivision.findByIdAndDelete(req.params.id);
  if (!division) {
    res.status(404).json({ success: false, message: 'Division not found.' });
    return;
  }
  if (division.coverPublicId) await deleteFromCloudinary(division.coverPublicId, 'image');
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'BusinessDivision',
    targetId: String(division._id),
    summary: `Deleted division "${division.name}"`,
    req,
  });
  res.json({ success: true, message: 'Division deleted.' });
}

export async function getPublicSubsidiaries(req: Request, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { isPublished: true };
  if (typeof req.query.divisionId === 'string' && req.query.divisionId) {
    filter.divisionId = req.query.divisionId;
  }
  const items = await Subsidiary.find(filter)
    .populate('divisionId', 'name slug shortTitle')
    .sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: items });
}

export async function getAdminSubsidiaries(_req: Request, res: Response): Promise<void> {
  const items = await Subsidiary.find()
    .populate('divisionId', 'name slug shortTitle')
    .sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: items });
}

export async function createSubsidiary(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body, slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.name) };
  const item = await Subsidiary.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Subsidiary',
    targetId: String(item._id),
    summary: `Created subsidiary "${item.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateSubsidiary(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = toSlug(payload.slug);
  const item = await Subsidiary.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Subsidiary not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Subsidiary',
    targetId: String(item._id),
    summary: `Updated subsidiary "${item.name}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteSubsidiary(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Subsidiary.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Subsidiary not found.' });
    return;
  }
  if (item.coverPublicId) await deleteFromCloudinary(item.coverPublicId, 'image');
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Subsidiary',
    targetId: String(item._id),
    summary: `Deleted subsidiary "${item.name}"`,
    req,
  });
  res.json({ success: true, message: 'Subsidiary deleted.' });
}

// ---------------- SERVICES ----------------
export async function getPublicServices(_req: Request, res: Response): Promise<void> {
  const items = await Service.find({ isPublished: true })
    .populate('divisionId', 'name slug')
    .sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function getAdminServices(_req: Request, res: Response): Promise<void> {
  const items = await Service.find().populate('divisionId', 'name slug').sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function createService(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body, slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.title) };
  const item = await Service.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Service',
    targetId: String(item._id),
    summary: `Created service "${item.title}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateService(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = toSlug(payload.slug);
  const item = await Service.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Service not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Service',
    targetId: String(item._id),
    summary: `Updated service "${item.title}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteService(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Service.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Service not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Service',
    targetId: String(item._id),
    summary: `Deleted service "${item.title}"`,
    req,
  });
  res.json({ success: true, message: 'Service deleted.' });
}

// ---------------- SUSTAINABILITY & CERTIFICATIONS & CSR ----------------
export async function getPublicSustainability(_req: Request, res: Response): Promise<void> {
  const [sustainability, certifications] = await Promise.all([
    Sustainability.findOne({ isPublished: true }).lean(),
    Certification.find({ isPublished: true }).sort({ order: 1 }).lean(),
  ]);
  res.json({ success: true, data: { sustainability, certifications } });
}

export async function getAdminSustainability(_req: Request, res: Response): Promise<void> {
  const sustainability = await Sustainability.findOne();
  res.json({ success: true, data: sustainability });
}

export async function upsertSustainability(req: AuthenticatedRequest, res: Response): Promise<void> {
  let doc = await Sustainability.findOne();
  if (doc) {
    Object.assign(doc, req.body);
    await doc.save();
  } else {
    doc = await Sustainability.create(req.body);
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Sustainability',
    targetId: String(doc._id),
    summary: 'Updated Sustainability module',
    req,
  });
  res.json({ success: true, data: doc });
}

export async function getPublicCertifications(_req: Request, res: Response): Promise<void> {
  const items = await Certification.find({ isPublished: true }).sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function getAdminCertifications(_req: Request, res: Response): Promise<void> {
  const items = await Certification.find().sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function createCertification(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Certification.create(req.body);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Certification',
    targetId: String(item._id),
    summary: `Created certification "${item.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateCertification(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Certification.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Certification not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Certification',
    targetId: String(item._id),
    summary: `Updated certification "${item.name}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteCertification(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Certification.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Certification not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Certification',
    targetId: String(item._id),
    summary: `Deleted certification "${item.name}"`,
    req,
  });
  res.json({ success: true, message: 'Certification deleted.' });
}

export async function getPublicCSR(_req: Request, res: Response): Promise<void> {
  const csr = await CSR.findOne({ isPublished: true }).lean();
  res.json({ success: true, data: csr });
}

export async function getAdminCSR(_req: Request, res: Response): Promise<void> {
  const csr = await CSR.findOne();
  res.json({ success: true, data: csr });
}

export async function upsertCSR(req: AuthenticatedRequest, res: Response): Promise<void> {
  let csr = await CSR.findOne();
  if (csr) {
    Object.assign(csr, req.body);
    await csr.save();
  } else {
    csr = await CSR.create(req.body);
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'CSR',
    targetId: String(csr._id),
    summary: 'Updated CSR module',
    req,
  });
  res.json({ success: true, data: csr });
}

// ---------------- TEAM & TESTIMONIALS & GALLERY / MEDIA ----------------
export async function getPublicTeam(_req: Request, res: Response): Promise<void> {
  const items = await TeamMember.find({ isPublished: true }).sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function getAdminTeam(_req: Request, res: Response): Promise<void> {
  const items = await TeamMember.find().sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function createTeamMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await TeamMember.create(req.body);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'TeamMember',
    targetId: String(item._id),
    summary: `Added team member "${item.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateTeamMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await TeamMember.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Team member not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'TeamMember',
    targetId: String(item._id),
    summary: `Updated team member "${item.name}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteTeamMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await TeamMember.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Team member not found.' });
    return;
  }
  if (item.profilePublicId) await deleteFromCloudinary(item.profilePublicId, 'image');
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'TeamMember',
    targetId: String(item._id),
    summary: `Deleted team member "${item.name}"`,
    req,
  });
  res.json({ success: true, message: 'Team member deleted.' });
}

export async function getPublicTestimonials(_req: Request, res: Response): Promise<void> {
  const items = await Testimonial.find({ isPublished: true }).sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function getAdminTestimonials(_req: Request, res: Response): Promise<void> {
  const items = await Testimonial.find().sort({ order: 1 });
  res.json({ success: true, data: items });
}

export async function createTestimonial(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Testimonial.create(req.body);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Testimonial',
    targetId: String(item._id),
    summary: `Added testimonial from "${item.authorName}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateTestimonial(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Testimonial not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Testimonial',
    targetId: String(item._id),
    summary: `Updated testimonial from "${item.authorName}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteTestimonial(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Testimonial not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Testimonial',
    targetId: String(item._id),
    summary: `Deleted testimonial from "${item.authorName}"`,
    req,
  });
  res.json({ success: true, message: 'Testimonial deleted.' });
}

export async function getPublicGallery(req: Request, res: Response): Promise<void> {
  const filter: Record<string, unknown> = { isPublished: true };
  if (typeof req.query.mediaType === 'string' && req.query.mediaType) {
    filter.mediaType = req.query.mediaType;
  }
  const items = await Gallery.find(filter).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: items });
}

export async function getAdminGallery(_req: Request, res: Response): Promise<void> {
  const items = await Gallery.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: items });
}

export async function createGalleryItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Gallery.create(req.body);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Gallery',
    targetId: String(item._id),
    summary: `Added gallery item "${item.title}"`,
    req,
  });
  res.status(201).json({ success: true, data: item });
}

export async function updateGalleryItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Gallery.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404).json({ success: false, message: 'Gallery item not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Gallery',
    targetId: String(item._id),
    summary: `Updated gallery item "${item.title}"`,
    req,
  });
  res.json({ success: true, data: item });
}

export async function deleteGalleryItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404).json({ success: false, message: 'Gallery item not found.' });
    return;
  }
  if (item.publicId) {
    await deleteFromCloudinary(item.publicId, item.mediaType === 'document' ? 'raw' : 'image');
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Gallery',
    targetId: String(item._id),
    summary: `Deleted gallery item "${item.title}"`,
    req,
  });
  res.json({ success: true, message: 'Gallery item deleted.' });
}

export async function uploadMediaAsset(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file provided.' });
    return;
  }
  const folder = (req.body?.folder as string) || 'general';
  const isPdfOrDoc =
    req.file.mimetype === 'application/pdf' || req.file.mimetype.includes('word');
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
    folder,
    resourceType: isPdfOrDoc ? 'raw' : 'image',
    filename: req.file.originalname,
  });

  await logAdminActivity({
    admin: req.admin,
    action: 'UPLOAD',
    module: 'Media',
    targetId: uploaded.publicId,
    summary: `Uploaded asset ${req.file.originalname} to ${folder}`,
    req,
  });

  res.status(201).json({ success: true, data: uploaded });
}

export async function deleteMediaAsset(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { publicId, resourceType } = req.body as {
    publicId: string;
    resourceType?: 'image' | 'raw' | 'video';
  };
  if (!publicId) {
    res.status(400).json({ success: false, message: 'publicId is required.' });
    return;
  }
  await deleteFromCloudinary(publicId, resourceType || 'image');
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Media',
    targetId: publicId,
    summary: `Removed Cloudinary asset ${publicId}`,
    req,
  });
  res.json({ success: true, message: 'Media asset deleted.' });
}
