import { query, execute } from '../config/database.js';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

class SharedLink {
  static async create({ fileId, password, expiresAt }) {
    const shareToken = crypto.randomBytes(32).toString('hex');
    let hashedPassword = null;

    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const sql = 'INSERT INTO shared_links (file_id, share_token, password, expires_at) VALUES (?, ?, ?, ?)';
    const result = await execute(sql, [fileId, shareToken, hashedPassword, expiresAt]);

    return {
      id: result.insertId,
      shareToken
    };
  }

  static async findByToken(token) {
    const sql = `
      SELECT sl.*, f.*, u.name as owner_name
      FROM shared_links sl
      JOIN files f ON sl.file_id = f.id
      JOIN users u ON f.user_id = u.id
      WHERE sl.share_token = ?
    `;
    const links = await query(sql, [token]);
    return links[0];
  }

  static async findByFileId(fileId) {
    const sql = 'SELECT * FROM shared_links WHERE file_id = ?';
    const links = await query(sql, [fileId]);
    return links;
  }

  static async findByUserId(userId) {
    const sql = `
      SELECT sl.*, f.original_name, f.size, f.mime_type
      FROM shared_links sl
      JOIN files f ON sl.file_id = f.id
      WHERE f.user_id = ?
      ORDER BY sl.created_at DESC
    `;
    const links = await query(sql, [userId]);
    return links;
  }

  static async incrementDownloadCount(id) {
    const sql = 'UPDATE shared_links SET download_count = download_count + 1 WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const sql = `
      DELETE sl FROM shared_links sl
      JOIN files f ON sl.file_id = f.id
      WHERE sl.id = ? AND f.user_id = ?
    `;
    const result = await execute(sql, [id, userId]);
    return result.affectedRows > 0;
  }

  static async deleteByFileId(fileId) {
    const sql = 'DELETE FROM shared_links WHERE file_id = ?';
    const result = await execute(sql, [fileId]);
    return result.affectedRows;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static isExpired(expiresAt) {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  }
}

export default SharedLink;
