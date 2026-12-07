import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    let ext = path.extname(file.originalname).toLowerCase();
    if (!ext) {
      if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/pjpeg') ext = '.jpg';
      else if (file.mimetype === 'image/png' || file.mimetype === 'image/x-png') ext = '.png';
      else if (file.mimetype === 'image/webp') ext = '.webp';
      else if (file.mimetype === 'image/gif') ext = '.gif';
      else if (file.mimetype === 'application/pdf') ext = '.pdf';
      else ext = '.jpg';
    }
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  },
});

// File Filter - Images & PDFs with broad browser compatibility
const fileFilter = (req, file, cb) => {
  const allowedExtensions = [
    '.jpg', '.jpeg', '.png', '.webp', '.svg', '.gif', '.pdf',
    '.jfif', '.pjpeg', '.pjp', '.avif', '.bmp', '.ico'
  ];

  const ext = (path.extname(file.originalname) || '').toLowerCase();
  const isImageOrPdf = file.mimetype?.startsWith('image/') || file.mimetype === 'application/pdf';

  if (allowedExtensions.includes(ext) || isImageOrPdf) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${ext || file.mimetype}. Allowed formats: JPG, PNG, WEBP, SVG, GIF, PDF.`), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB maximum limit
    files: 10,
  },
});
