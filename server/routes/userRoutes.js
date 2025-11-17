import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  changePassword,
  deleteAccount
} from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfile);
router.post('/profile/picture', authenticateToken, upload.single('picture'), uploadProfilePicture);
router.put('/password', authenticateToken, changePassword);
router.delete('/account', authenticateToken, deleteAccount);

export default router;
