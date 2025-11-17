import { query, execute } from '../config/database.js';
import bcrypt from 'bcrypt';

class User {
  static async create({ name, email, password }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
    const result = await execute(sql, [name, email, hashedPassword]);
    return result.insertId;
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const users = await query(sql, [email]);
    return users[0];
  }

  static async findById(id) {
    const sql = 'SELECT id, name, email, profile_pic_url, storage_used, created_at FROM users WHERE id = ?';
    const users = await query(sql, [id]);
    return users[0];
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    if (data.name !== undefined) {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (data.email !== undefined) {
      fields.push('email = ?');
      values.push(data.email);
    }
    if (data.profile_pic_url !== undefined) {
      fields.push('profile_pic_url = ?');
      values.push(data.profile_pic_url);
    }
    if (data.storage_used !== undefined) {
      fields.push('storage_used = ?');
      values.push(data.storage_used);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    const result = await execute(sql, values);
    return result.affectedRows > 0;
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const sql = 'UPDATE users SET password = ? WHERE id = ?';
    const result = await execute(sql, [hashedPassword, id]);
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    const result = await execute(sql, [id]);
    return result.affectedRows > 0;
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateStorageUsed(userId, size) {
    const sql = 'UPDATE users SET storage_used = storage_used + ? WHERE id = ?';
    const result = await execute(sql, [size, userId]);
    return result.affectedRows > 0;
  }
}

export default User;
