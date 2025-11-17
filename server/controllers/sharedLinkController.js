import SharedLink from '../models/SharedLink.js';
import File from '../models/File.js';
import User from '../models/User.js';
import sequelize from '../config/database.js';

// Create shared link
export const createSharedLink = async (req, res, next) => {
  try {
    const { fileId, password, expiresIn } = req.body;
    const userId = req.user.id;

    if (!fileId) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    // Verify file ownership
    const file = await File.findByPk(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // Calculate expiration date
    let expires_at = null;
    if (expiresIn && expiresIn !== 'never') {
      const now = new Date();
      switch (expiresIn) {
        case '1hour':
          expires_at = new Date(now.getTime() + 60 * 60 * 1000);
          break;
        case '1day':
          expires_at = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          break;
        case '7days':
          expires_at = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          expires_at = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          break;
      }
    }

    const sharedLink = await SharedLink.create({
      file_id: fileId,
      password: password || null,
      expires_at
    });

    res.status(201).json({
      message: 'Shared link created successfully',
      shareToken: sharedLink.share_token,
      shareUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/shared/${sharedLink.share_token}`
    });
  } catch (error) {
    next(error);
  }
};

// Get user's shared links
export const getUserSharedLinks = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get shared links with file details
    const links = await SharedLink.findAll({
      include: [{
        model: File,
        as: 'file',
        attributes: ['original_name', 'size', 'mime_type', 'user_id'],
        where: { user_id: userId },
        required: true
      }],
      order: [['created_at', 'DESC']]
    });

    // Format the response
    const formattedLinks = links.map(link => ({
      id: link.id,
      file_id: link.file_id,
      share_token: link.share_token,
      expires_at: link.expires_at,
      download_count: link.download_count,
      created_at: link.created_at,
      password: link.password ? true : false,
      original_name: link.file.original_name,
      size: link.file.size,
      mime_type: link.file.mime_type
    }));

    res.json({ links: formattedLinks });
  } catch (error) {
    next(error);
  }
};

// Get shared file (public access)
export const getSharedFile = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Find shared link with file and user details
    const sharedLink = await SharedLink.findOne({
      where: { share_token: token },
      include: [{
        model: File,
        as: 'file',
        include: [{
          model: User,
          as: 'user',
          attributes: ['name']
        }]
      }]
    });

    if (!sharedLink) {
      return res.status(404).json({ message: 'Shared link not found' });
    }

    // Check if expired
    if (sharedLink.isExpired()) {
      return res.status(410).json({ message: 'Shared link has expired' });
    }

    // Check password if required
    if (sharedLink.password) {
      if (!password) {
        return res.status(401).json({
          message: 'Password required',
          requiresPassword: true
        });
      }

      const isValidPassword = await sharedLink.verifyPassword(password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Incorrect password' });
      }
    }

    // Increment download count
    await sharedLink.increment('download_count');

    res.json({
      file: {
        id: sharedLink.file.id,
        original_name: sharedLink.file.original_name,
        size: sharedLink.file.size,
        mime_type: sharedLink.file.mime_type,
        blob_url: sharedLink.file.blob_url,
        owner_name: sharedLink.file.user.name
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete shared link
export const deleteSharedLink = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Find the shared link with file to verify ownership
    const sharedLink = await SharedLink.findOne({
      where: { id },
      include: [{
        model: File,
        as: 'file',
        attributes: ['user_id'],
        where: { user_id: userId },
        required: true
      }]
    });

    if (!sharedLink) {
      return res.status(404).json({ message: 'Shared link not found' });
    }

    await sharedLink.destroy();

    res.json({ message: 'Shared link deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Get shared links for a specific file
export const getFileSharedLinks = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const userId = req.user.id;

    // Verify file ownership
    const file = await File.findByPk(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    const links = await SharedLink.findAll({
      where: { file_id: fileId }
    });

    res.json({ links });
  } catch (error) {
    next(error);
  }
};
