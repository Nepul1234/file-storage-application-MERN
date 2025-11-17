import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'file_storage_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

export const query = async (sql, params) => {
  try {
    const [rows] = await promisePool.query(sql, params);
    return rows;
  } catch (error) {
    throw error;
  }
};

export const execute = async (sql, params) => {
  try {
    const [result] = await promisePool.execute(sql, params);
    return result;
  } catch (error) {
    throw error;
  }
};

export default promisePool;
