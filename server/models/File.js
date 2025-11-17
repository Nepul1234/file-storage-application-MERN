import { query, execute } from '../config/database.js';

class File {
  static async create({ userId, filename, originalName, size, mimeType, blobUrl }) {
    const sql = 'INSERT INTO files (user_id, filename, original_name, size, mime_type, blob_url) VALUES (?, ?, ?, ?, ?, ?)';
    const result = await execute(sql, [userId, filename, originalName, size, mimeType, blobUrl]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM files WHERE id = ?';
    const files = await query(sql, [id]);
    return files[0];
  }

  static async findByUserId(userId, options = {}) {
    let sql = 'SELECT * FROM files WHERE user_id = ?';
    const params = [userId];

    // Add sorting
    if (options.sortBy) {
      const sortField = options.sortBy;
      const sortOrder = options.sortOrder === 'desc' ? 'DESC' : 'ASC';
      sql += ` ORDER BY ${sortField} ${sortOrder}`;
    } else {
      sql += ' ORDER BY created_at DESC';
    }

    const files = await query(sql, params);
    return files;
  }

  static async findByUserIdAndType(userId, mimeType) {
    const sql = 'SELECT * FROM files WHERE user_id = ? AND mime_type LIKE ? ORDER BY created_at DESC';
    const files = await query(sql, [userId, `${mimeType}%`]);
    return files;
  }

  static async search(userId, searchTerm) {
    const sql = 'SELECT * FROM files WHERE user_id = ? AND original_name LIKE ? ORDER BY created_at DESC';
    const files = await query(sql, [userId, `%${searchTerm}%`]);
    return files;
  }

  static async toggleFavorite(id, userId) {
    const sql = 'UPDATE files SET is_favorite = NOT is_favorite WHERE id = ? AND user_id = ?';
    const result = await execute(sql, [id, userId]);
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const sql = 'DELETE FROM files WHERE id = ? AND user_id = ?';
    const result = await execute(sql, [id, userId]);
    return result.affectedRows > 0;
  }

  static async bulkDelete(ids, userId) {
    const placeholders = ids.map(() => '?').join(',');
    const sql = `DELETE FROM files WHERE id IN (${placeholders}) AND user_id = ?`;
    const result = await execute(sql, [...ids, userId]);
    return result.affectedRows;
  }

  static async getTotalSize(userId) {
    const sql = 'SELECT SUM(size) as total FROM files WHERE user_id = ?';
    const result = await query(sql, [userId]);
    return result[0]?.total || 0;
  }

  static async getFileCount(userId) {
    const sql = 'SELECT COUNT(*) as count FROM files WHERE user_id = ?';
    const result = await query(sql, [userId]);
    return result[0]?.count || 0;
  }

  static async getTypeStats(userId) {
    const sql = `
      SELECT
        CASE
          WHEN mime_type LIKE 'image/%' THEN 'Images'
          WHEN mime_type LIKE 'video/%' THEN 'Videos'
          WHEN mime_type LIKE 'audio/%' THEN 'Audio'
          WHEN mime_type LIKE 'application/pdf' THEN 'PDFs'
          WHEN mime_type LIKE 'text/%' THEN 'Documents'
          ELSE 'Others'
        END as type,
        COUNT(*) as count,
        SUM(size) as total_size
      FROM files
      WHERE user_id = ?
      GROUP BY type
    `;
    const stats = await query(sql, [userId]);
    return stats;
  }
}

export default File;
