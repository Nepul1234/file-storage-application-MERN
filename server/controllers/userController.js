import User from '../models/User.js';
import File from '../models/File.js';
import { uploadToBlob, deleteFromBlob } from '../config/azure.js';
import crypto from 'crypto';

// Get user profile
export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: user.toJSON() });
  } catch (error) {
    next(error);
  }
};

// Update user profile
export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, email } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    const user = await User.findByPk(userId);
    await user.update(updateData);

    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

// Upload profile picture
export const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.id;
    const file = req.file;

    // Validate file type
    if (!file.mimetype.startsWith('image/')) {
      return res.status(400).json({ message: 'Only image files are allowed' });
    }

    // Get current user to check if they have an existing profile picture
    const user = await User.findByPk(userId);

    // Delete old profile picture from blob if exists
    if (user.profile_pic_url) {
      try {
        const oldFilename = user.profile_pic_url.split('/').pop();
        await deleteFromBlob(`profile-pics/${userId}/${oldFilename}`);
      } catch (error) {
        console.log('Error deleting old profile picture:', error.message);
      }
    }

    // Generate unique filename
    const uniqueFilename = `profile-pics/${userId}/${crypto.randomBytes(8).toString('hex')}-${file.originalname}`;

    // Upload to Azure Blob
    const blobUrl = await uploadToBlob(uniqueFilename, file.buffer, file.mimetype);

    // Update user
    await user.update({ profile_pic_url: blobUrl });

    res.json({
      message: 'Profile picture uploaded successfully',
      profile_pic_url: blobUrl
    });
  } catch (error) {
    next(error);
  }
};

// Change password
export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new passwords are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Get user with password
    const user = await User.findOne({
      where: { email: req.user.email },
      attributes: { include: ['password'] }
    });

    // Verify current password
    const isValidPassword = await user.comparePassword(currentPassword);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

// Delete account
export const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // Get user with password
    const user = await User.findOne({
      where: { email: req.user.email },
      attributes: { include: ['password'] }
    });

    // Verify password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    // Get all user files
    const files = await File.findAll({ where: { user_id: userId } });

    // Delete all files from blob storage
    await Promise.all(
      files.map(file => deleteFromBlob(file.filename))
    );

    // Delete profile picture if exists
    if (user.profile_pic_url) {
      try {
        const filename = user.profile_pic_url.split('/').pop();
        await deleteFromBlob(`profile-pics/${userId}/${filename}`);
      } catch (error) {
        console.log('Error deleting profile picture:', error.message);
      }
    }

    // Delete user (CASCADE will handle files and shared_links)
    await user.destroy();

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};
