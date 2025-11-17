import File from '../models/File.js';
import User from '../models/User.js';
import SharedLink from '../models/SharedLink.js';
import { uploadToBlob, deleteFromBlob } from '../config/azure.js';
import crypto from 'crypto';

// Upload file
export const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const userId = req.user.id;
    const file = req.file;

    // Generate unique filename
    const uniqueFilename = `${userId}/${crypto.randomBytes(16).toString('hex')}-${file.originalname}`;

    // Upload to Azure Blob
    const blobUrl = await uploadToBlob(uniqueFilename, file.buffer, file.mimetype);

    // Save to database
    const fileId = await File.create({
      userId,
      filename: uniqueFilename,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
      blobUrl
    });

    // Update user storage
    await User.updateStorageUsed(userId, file.size);

    const newFile = await File.findById(fileId);

    res.status(201).json({
      message: 'File uploaded successfully',
      file: newFile
    });
  } catch (error) {
    next(error);
  }
};

// Get all user files
export const getUserFiles = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { sortBy, sortOrder, type, search } = req.query;

    let files;

    if (search) {
      files = await File.search(userId, search);
    } else if (type) {
      files = await File.findByUserIdAndType(userId, type);
    } else {
      files = await File.findByUserId(userId, { sortBy, sortOrder });
    }

    res.json({
      files,
      count: files.length
    });
  } catch (error) {
    next(error);
  }
};

// Get file by ID
export const getFileById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await File.findById(id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    res.json({ file });
  } catch (error) {
    next(error);
  }
};

// Delete file
export const deleteFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await File.findById(id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // Delete from Azure Blob
    await deleteFromBlob(file.filename);

    // Delete shared links
    await SharedLink.deleteByFileId(id);

    // Delete from database
    await File.delete(id, userId);

    // Update user storage
    await User.updateStorageUsed(userId, -file.size);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Bulk delete files
export const bulkDeleteFiles = async (req, res, next) => {
  try {
    const { ids } = req.body;
    const userId = req.user.id;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'File IDs are required' });
    }

    // Get all files to verify ownership and get blob names
    const files = await Promise.all(
      ids.map(id => File.findById(id))
    );

    // Verify all files exist and belong to user
    const validFiles = files.filter(file => file && file.user_id === userId);

    if (validFiles.length === 0) {
      return res.status(404).json({ message: 'No valid files found' });
    }

    // Delete from Azure Blob
    await Promise.all(
      validFiles.map(file => deleteFromBlob(file.filename))
    );

    // Delete shared links
    await Promise.all(
      validFiles.map(file => SharedLink.deleteByFileId(file.id))
    );

    // Delete from database
    const deletedCount = await File.bulkDelete(
      validFiles.map(f => f.id),
      userId
    );

    // Update user storage
    const totalSize = validFiles.reduce((sum, file) => sum + file.size, 0);
    await User.updateStorageUsed(userId, -totalSize);

    res.json({
      message: `${deletedCount} file(s) deleted successfully`,
      deletedCount
    });
  } catch (error) {
    next(error);
  }
};

// Toggle favorite
export const toggleFavorite = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await File.findById(id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    await File.toggleFavorite(id, userId);

    res.json({ message: 'Favorite status updated' });
  } catch (error) {
    next(error);
  }
};

// Get file statistics
export const getFileStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const totalSize = await File.getTotalSize(userId);
    const fileCount = await File.getFileCount(userId);
    const typeStats = await File.getTypeStats(userId);

    res.json({
      totalSize,
      fileCount,
      typeStats
    });
  } catch (error) {
    next(error);
  }
};
