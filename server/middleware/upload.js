import multer from 'multer';
import path from 'path';

// Use memory storage for Azure Blob upload
const storage = multer.memoryStorage();

// File filter - accept all file types
const fileFilter = (req, file, cb) => {
  // Accept any file type
  cb(null, true);
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

export default upload;
