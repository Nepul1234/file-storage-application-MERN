import sequelize from '../config/database.js';
import User from './User.js';
import File from './File.js';
import SharedLink from './SharedLink.js';

// Define associations
User.hasMany(File, {
  foreignKey: 'user_id',
  as: 'files',
  onDelete: 'CASCADE'
});

File.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

File.hasMany(SharedLink, {
  foreignKey: 'file_id',
  as: 'sharedLinks',
  onDelete: 'CASCADE'
});

SharedLink.belongsTo(File, {
  foreignKey: 'file_id',
  as: 'file'
});

// Sync database
export const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✓ Database synchronized successfully');
  } catch (error) {
    console.error('✗ Error synchronizing database:', error);
    throw error;
  }
};

export { sequelize, User, File, SharedLink };
