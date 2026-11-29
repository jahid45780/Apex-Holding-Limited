import type { Request, Response } from 'express';
import { deleteFromCloudinary } from '../config/cloudinary';
import type { AuthenticatedRequest } from '../middleware/auth';
import { Product } from '../models/Product';
import { ProductCategory } from '../models/ProductCategory';
import { logAdminActivity } from '../services/activityService';
import { toSlug } from '../utils/slugify';

export async function getPublicCategories(_req: Request, res: Response): Promise<void> {
  const categories = await ProductCategory.find({ isPublished: true }).sort({ order: 1, name: 1 });
  res.json({ success: true, data: categories });
}

export async function getAdminCategories(_req: Request, res: Response): Promise<void> {
  const categories = await ProductCategory.find().sort({ order: 1, name: 1 });
  res.json({ success: true, data: categories });
}

export async function createCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body, slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.name) };
  const category = await ProductCategory.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'ProductCategory',
    targetId: String(category._id),
    summary: `Created category "${category.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: category });
}

export async function updateCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = { ...req.body };
  if (payload.slug) payload.slug = toSlug(payload.slug);
  else if (payload.name) payload.slug = toSlug(payload.name);
  const category = await ProductCategory.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    res.status(404).json({ success: false, message: 'Category not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'ProductCategory',
    targetId: String(category._id),
    summary: `Updated category "${category.name}"`,
    req,
  });
  res.json({ success: true, data: category });
}

export async function deleteCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const category = await ProductCategory.findByIdAndDelete(req.params.id);
  if (!category) {
    res.status(404).json({ success: false, message: 'Category not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'ProductCategory',
    targetId: String(category._id),
    summary: `Deleted category "${category.name}"`,
    req,
  });
  res.json({ success: true, message: 'Category deleted.' });
}

export async function getPublicProducts(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const divisionId = typeof req.query.divisionId === 'string' ? req.query.divisionId : '';
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : '';
  const featured = req.query.featured === 'true';
  const sortKey = typeof req.query.sort === 'string' ? req.query.sort : 'order';

  const filter: Record<string, unknown> = { status: 'published' };
  if (divisionId) filter.divisionId = divisionId;
  if (categoryId) filter.categoryId = categoryId;
  if (featured) filter.isFeatured = true;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { tags: regex }];
  }

  let sort: Record<string, 1 | -1> = { order: 1, createdAt: -1 };
  if (sortKey === 'newest') sort = { createdAt: -1 };
  else if (sortKey === 'name') sort = { name: 1 };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('divisionId', 'name slug shortTitle')
      .populate('subsidiaryId', 'name slug')
      .populate('categoryId', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
}

export async function getPublicProductBySlug(req: Request, res: Response): Promise<void> {
  const product = await Product.findOne({ slug: req.params.slug, status: 'published' })
    .populate('divisionId', 'name slug shortTitle')
    .populate('subsidiaryId', 'name slug websiteUrl')
    .populate('categoryId', 'name slug')
    .lean();

  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return;
  }

  res.json({ success: true, data: product });
}

export async function getAdminProducts(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { tags: regex }];
  }

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('divisionId', 'name slug shortTitle')
      .populate('subsidiaryId', 'name slug')
      .populate('categoryId', 'name slug')
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
}

export async function createProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload = {
    ...req.body,
    slug: req.body.slug ? toSlug(req.body.slug) : toSlug(req.body.name),
    subsidiaryId: req.body.subsidiaryId || null,
    categoryId: req.body.categoryId || null,
  };
  const product = await Product.create(payload);
  await logAdminActivity({
    admin: req.admin,
    action: 'CREATE',
    module: 'Product',
    targetId: String(product._id),
    summary: `Created product "${product.name}"`,
    req,
  });
  res.status(201).json({ success: true, data: product });
}

export async function updateProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  const payload: Record<string, unknown> = { ...req.body };
  if (req.body.subsidiaryId !== undefined) {
    payload.subsidiaryId = req.body.subsidiaryId || null;
  }
  if (req.body.categoryId !== undefined) {
    payload.categoryId = req.body.categoryId || null;
  }
  if (typeof payload.slug === 'string' && payload.slug) {
    payload.slug = toSlug(payload.slug);
  }

  const product = await Product.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return;
  }
  await logAdminActivity({
    admin: req.admin,
    action: 'UPDATE',
    module: 'Product',
    targetId: String(product._id),
    summary: `Updated product "${product.name}"`,
    req,
  });
  res.json({ success: true, data: product });
}

export async function deleteProduct(req: AuthenticatedRequest, res: Response): Promise<void> {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found.' });
    return;
  }
  if (product.thumbnailPublicId) await deleteFromCloudinary(product.thumbnailPublicId, 'image');
  if (product.brochurePublicId) await deleteFromCloudinary(product.brochurePublicId, 'raw');
  for (const img of product.images || []) {
    if (img.publicId) await deleteFromCloudinary(img.publicId, 'image');
  }

  await logAdminActivity({
    admin: req.admin,
    action: 'DELETE',
    module: 'Product',
    targetId: String(product._id),
    summary: `Deleted product "${product.name}"`,
    req,
  });
  res.json({ success: true, message: 'Product deleted.' });
}
