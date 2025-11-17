import express from 'express';
import {
  uploadFile,
  getUserFiles,
  getFileById,
  deleteFile,
  bulkDeleteFiles,
  toggleFavorite,
  getFileStats
} from '../controllers/fileController.js';
import { authenticateToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post('/upload', authenticateToken, upload.single('file'), uploadFile);
router.get('/', authenticateToken, getUserFiles);
router.get('/stats', authenticateToken, getFileStats);
router.get('/:id', authenticateToken, getFileById);
router.delete('/:id', authenticateToken, deleteFile);
router.post('/bulk-delete', authenticateToken, bulkDeleteFiles);
router.patch('/:id/favorite', authenticateToken, toggleFavorite);

export default router;
