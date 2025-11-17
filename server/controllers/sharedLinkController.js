import SharedLink from '../models/SharedLink.js';
import File from '../models/File.js';

// Create shared link
export const createSharedLink = async (req, res, next) => {
  try {
    const { fileId, password, expiresIn } = req.body;
    const userId = req.user.id;

    if (!fileId) {
      return res.status(400).json({ message: 'File ID is required' });
    }

    // Verify file ownership
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    // Calculate expiration date
    let expiresAt = null;
    if (expiresIn && expiresIn !== 'never') {
      const now = new Date();
      switch (expiresIn) {
        case '1hour':
          expiresAt = new Date(now.getTime() + 60 * 60 * 1000);
          break;
        case '1day':
          expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          break;
        case '7days':
          expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          break;
        case '30days':
          expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          break;
      }
    }

    const result = await SharedLink.create({
      fileId,
      password: password || null,
      expiresAt
    });

    res.status(201).json({
      message: 'Shared link created successfully',
      shareToken: result.shareToken,
      shareUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/shared/${result.shareToken}`
    });
  } catch (error) {
    next(error);
  }
};

// Get user's shared links
export const getUserSharedLinks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const links = await SharedLink.findByUserId(userId);

    res.json({ links });
  } catch (error) {
    next(error);
  }
};

// Get shared file (public access)
export const getSharedFile = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const sharedLink = await SharedLink.findByToken(token);

    if (!sharedLink) {
      return res.status(404).json({ message: 'Shared link not found' });
    }

    // Check if expired
    if (SharedLink.isExpired(sharedLink.expires_at)) {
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

      const isValidPassword = await SharedLink.verifyPassword(password, sharedLink.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Incorrect password' });
      }
    }

    // Increment download count
    await SharedLink.incrementDownloadCount(sharedLink.id);

    res.json({
      file: {
        id: sharedLink.file_id,
        original_name: sharedLink.original_name,
        size: sharedLink.size,
        mime_type: sharedLink.mime_type,
        blob_url: sharedLink.blob_url,
        owner_name: sharedLink.owner_name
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

    const deleted = await SharedLink.delete(id, userId);

    if (!deleted) {
      return res.status(404).json({ message: 'Shared link not found' });
    }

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
    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (file.user_id !== userId) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    const links = await SharedLink.findByFileId(fileId);

    res.json({ links });
  } catch (error) {
    next(error);
  }
};
