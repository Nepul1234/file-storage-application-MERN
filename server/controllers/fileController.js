import { Op } from 'sequelize';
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
    const newFile = await File.create({
      user_id: userId,
      filename: uniqueFilename,
      original_name: file.originalname,
      size: file.size,
      mime_type: file.mimetype,
      blob_url: blobUrl
    });

    // Update user storage
    const user = await User.findByPk(userId);
    await user.increment('storage_used', { by: file.size });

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

    const whereClause = { user_id: userId };

    // Add search filter
    if (search) {
      whereClause.original_name = { [Op.like]: `%${search}%` };
    }

    // Add type filter
    if (type) {
      whereClause.mime_type = { [Op.like]: `${type}%` };
    }

    // Build order clause
    const order = [];
    if (sortBy) {
      order.push([sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']);
    } else {
      order.push(['created_at', 'DESC']);
    }

    const files = await File.findAll({
      where: whereClause,
      order
    });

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

    const file = await File.findByPk(id);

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

    const file = await File.findByPk(id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // Delete from Azure Blob
    await deleteFromBlob(file.filename);

    // Delete shared links (CASCADE will handle this, but we do it explicitly)
    await SharedLink.destroy({ where: { file_id: id } });

    // Delete from database
    await file.destroy();

    // Update user storage
    const user = await User.findByPk(userId);
    await user.decrement('storage_used', { by: file.size });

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
    const files = await File.findAll({
      where: {
        id: { [Op.in]: ids },
        user_id: userId
      }
    });

    if (files.length === 0) {
      return res.status(404).json({ message: 'No valid files found' });
    }

    // Delete from Azure Blob
    await Promise.all(
      files.map(file => deleteFromBlob(file.filename))
    );

    // Calculate total size
    const totalSize = files.reduce((sum, file) => sum + Number(file.size), 0);

    // Delete from database (CASCADE will handle shared_links)
    const deletedCount = await File.destroy({
      where: {
        id: { [Op.in]: files.map(f => f.id) }
      }
    });

    // Update user storage
    const user = await User.findByPk(userId);
    await user.decrement('storage_used', { by: totalSize });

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

    const file = await File.findByPk(id);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    await file.update({ is_favorite: !file.is_favorite });

    res.json({ message: 'Favorite status updated' });
  } catch (error) {
    next(error);
  }
};

// Get file statistics
export const getFileStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    const totalSize = user.storage_used;

    const fileCount = await File.count({ where: { user_id: userId } });

    // Get type stats with raw query
    const typeStats = await File.findAll({
      attributes: [
        [
          File.sequelize.literal(`
            CASE
              WHEN mime_type LIKE 'image/%' THEN 'Images'
              WHEN mime_type LIKE 'video/%' THEN 'Videos'
              WHEN mime_type LIKE 'audio/%' THEN 'Audio'
              WHEN mime_type = 'application/pdf' THEN 'PDFs'
              WHEN mime_type LIKE 'text/%' THEN 'Documents'
              ELSE 'Others'
            END
          `),
          'type'
        ],
        [File.sequelize.fn('COUNT', File.sequelize.col('*')), 'count'],
        [File.sequelize.fn('SUM', File.sequelize.col('size')), 'total_size']
      ],
      where: { user_id: userId },
      group: ['type'],
      raw: true
    });

    res.json({
      totalSize,
      fileCount,
      typeStats
    });
  } catch (error) {
    next(error);
  }
};
