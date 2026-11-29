import multer from 'multer';
import path from 'path';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_DOC_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
  '.doc',
  '.docx',
]);

export const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImage = ALLOWED_IMAGE_MIME.has(file.mimetype);
    const isDoc = ALLOWED_DOC_MIME.has(file.mimetype);
    if ((isImage || isDoc) && ALLOWED_EXTENSIONS.has(ext)) {
      cb(null, true);
      return;
    }
    cb(new Error('Unsupported file type. Allowed formats: JPG, PNG, WEBP, PDF, DOC, DOCX.'));
  },
});
