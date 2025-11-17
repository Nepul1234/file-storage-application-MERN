import express from 'express';
import {
  createSharedLink,
  getUserSharedLinks,
  getSharedFile,
  deleteSharedLink,
  getFileSharedLinks
} from '../controllers/sharedLinkController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.post('/', authenticateToken, createSharedLink);
router.get('/', authenticateToken, getUserSharedLinks);
router.delete('/:id', authenticateToken, deleteSharedLink);
router.get('/file/:fileId', authenticateToken, getFileSharedLinks);

// Public route
router.post('/public/:token', getSharedFile);

export default router;
