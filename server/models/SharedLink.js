import { DataTypes } from 'sequelize';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import sequelize from '../config/database.js';

const SharedLink = sequelize.define('SharedLink', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  file_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'files',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  share_token: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  download_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'shared_links',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    { fields: ['share_token'], unique: true },
    { fields: ['file_id'] }
  ],
  hooks: {
    beforeCreate: async (sharedLink) => {
      if (!sharedLink.share_token) {
        sharedLink.share_token = crypto.randomBytes(32).toString('hex');
      }
      if (sharedLink.password) {
        sharedLink.password = await bcrypt.hash(sharedLink.password, 10);
      }
    }
  }
});

// Instance methods
SharedLink.prototype.verifyPassword = async function(plainPassword) {
  if (!this.password) return true;
  return await bcrypt.compare(plainPassword, this.password);
};

SharedLink.prototype.isExpired = function() {
  if (!this.expires_at) return false;
  return new Date(this.expires_at) < new Date();
};

export default SharedLink;
