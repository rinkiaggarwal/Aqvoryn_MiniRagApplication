import multer from 'multer';
import { config } from '../config/gemini.js';

// Use memory storage for fast processing and zero disk-leakage
const storage = multer.memoryStorage();

const MAX_BYTES = (config.maxUploadSizeMB || 10) * 1024 * 1024;

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.pdf', '.txt'];
  const allowedMimes = ['application/pdf', 'text/plain', 'text/octet-stream'];

  const originalName = (file.originalname || '').toLowerCase();
  const hasValidExt = allowedExtensions.some((ext) => originalName.endsWith(ext));
  const hasValidMime = allowedMimes.includes(file.mimetype);

  if (hasValidExt || hasValidMime) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Unsupported file type (${file.mimetype || 'unknown'}). Only PDF (.pdf) and Plain Text (.txt) files up to ${config.maxUploadSizeMB}MB are permitted.`
      ),
      false
    );
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_BYTES,
    files: 1,
  },
  fileFilter,
});
