import { syncDatabase } from './models/index.js';

// Initialize database with force sync (drop and recreate tables)
const initDatabase = async () => {
  try {
    console.log('Initializing database...');

    // Import all models to ensure associations are set up
    await import('./models/index.js');

    // Force sync - this will drop existing tables and recreate them
    await syncDatabase();

    console.log('✓ Database initialized successfully');
    console.log('✓ All tables created with proper relationships');

    process.exit(0);
  } catch (error) {
    console.error('✗ Database initialization failed:', error);
    process.exit(1);
  }
};

initDatabase();
