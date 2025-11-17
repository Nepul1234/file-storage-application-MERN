# File Storage Application (MERN Stack)

A full-stack file storage application similar to Terabox, built with React, Node.js, Express, MySQL (Sequelize ORM), and Azure Blob Storage.

## Features

### Authentication & User Management
- User registration and login with JWT authentication
- Persistent login with refresh tokens
- Profile management (name, email, profile picture)
- Password change functionality
- Account deletion option

### File Management
- **Upload ANY file type** (no restrictions)
- Support for large files (up to 100MB configurable)
- Store files in Azure Blob Storage
- File metadata stored in MySQL
- List, sort, and filter files
- Download files
- Delete files (single and bulk delete)
- Mark files as favorites

### Smart File Preview
- **Images** (jpg, png, gif, webp, svg) - inline preview
- **Videos** (mp4, webm) - video player
- **Audio** (mp3, wav) - audio player
- **PDFs** - PDF viewer
- **Text files** - code/text viewer
- **Other files** - show icon with file info

### File Sharing
- Generate shareable public links for any file
- Set link expiration (1 hour, 1 day, 7 days, 30 days, never)
- Password protect shared links (optional)
- Track download count
- Revoke/delete shared links
- Copy link to clipboard

### UI/UX Features
- **Fully responsive design** (mobile, tablet, desktop)
- Dark/Light mode with system preference detection
- Drag-and-drop file upload
- Upload progress bar
- Toast notifications
- File type icons
- Loading states and skeletons
- Empty states with illustrations

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls
- React Hot Toast for notifications
- React Icons

### Backend
- Node.js with Express.js
- ES6 modules
- **Sequelize ORM** for database management
- MySQL database
- Azure Blob Storage
- JWT authentication
- Bcrypt for password hashing
- Multer for file uploads

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- Azure Storage Account (for blob storage)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd file-storage-application-MERN
```

### 2. Set up the MySQL database

**Option A: Create database manually**
```bash
mysql -u root -p
```

Then in MySQL shell:
```sql
CREATE DATABASE file_storage_db;
exit;
```

**Option B: Use the SQL file (optional - Sequelize will auto-create tables)**
```bash
mysql -u root -p < server/database.sql
```

### 3. Configure environment variables

#### Backend (.env)

Create a `.env` file in the `server` directory:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=file_storage_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production

# Azure Blob Storage Configuration
AZURE_STORAGE_CONNECTION_STRING=your_azure_storage_connection_string
AZURE_CONTAINER_NAME=file-storage
```

#### Frontend (.env)

Create a `.env` file in the `client` directory:

```bash
cd client
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install dependencies

#### Backend

```bash
cd server
npm install
```

#### Frontend

```bash
cd client
npm install
```

### 5. Initialize Database with Sequelize

**Option A: Auto-sync on server start (Recommended)**

The database tables will be automatically created when you start the server. Sequelize will sync the models and create tables with proper relationships.

**Option B: Manual initialization**

```bash
cd server
node initDatabase.js
```

This will create all tables with proper indexes and relationships.

## Running the Application

### Development Mode

#### Start the backend server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000` and automatically:
- Connect to MySQL database
- Sync Sequelize models (create/update tables)
- Initialize Azure Blob Storage container

#### Start the frontend

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:5173`

### Production Mode

#### Build the frontend

```bash
cd client
npm run build
```

#### Start the backend

```bash
cd server
npm start
```

## Sequelize ORM Features

This application uses **Sequelize ORM** for all database operations:

### Benefits
- **No raw SQL queries** - All database operations use Sequelize methods
- **Automatic migrations** - Tables are created/updated automatically
- **Model associations** - Relationships are defined in models
- **Data validation** - Built-in validators for data integrity
- **Hooks** - Automatic password hashing on user creation/update
- **Transaction support** - ACID compliance for critical operations

### Database Models

#### User Model
```javascript
- id (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- name (STRING)
- email (STRING, UNIQUE)
- password (STRING) - Auto-hashed before save
- profile_pic_url (TEXT)
- storage_used (BIGINT)
- created_at (TIMESTAMP)
```

#### File Model
```javascript
- id (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- user_id (INTEGER, FOREIGN KEY)
- filename (STRING)
- original_name (STRING)
- size (BIGINT)
- mime_type (STRING)
- blob_url (TEXT)
- is_favorite (BOOLEAN)
- created_at (TIMESTAMP)
```

#### SharedLink Model
```javascript
- id (INTEGER, PRIMARY KEY, AUTO_INCREMENT)
- file_id (INTEGER, FOREIGN KEY)
- share_token (STRING, UNIQUE) - Auto-generated
- password (STRING) - Auto-hashed if provided
- expires_at (DATE)
- download_count (INTEGER)
- created_at (TIMESTAMP)
```

### Model Relationships
- User **has many** Files (one-to-many)
- File **belongs to** User (many-to-one)
- File **has many** SharedLinks (one-to-many)
- SharedLink **belongs to** File (many-to-one)
- **CASCADE DELETE** - Deleting a user deletes all their files and shared links

## Azure Blob Storage Setup

1. Create an Azure Storage Account
2. Get the connection string from Azure Portal
3. Add it to your `.env` file
4. The application will automatically create the container if it doesn't exist

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Files
- `POST /api/files/upload` - Upload file
- `GET /api/files` - Get all user files
- `GET /api/files/stats` - Get file statistics
- `GET /api/files/:id` - Get file by ID
- `DELETE /api/files/:id` - Delete file
- `POST /api/files/bulk-delete` - Bulk delete files
- `PATCH /api/files/:id/favorite` - Toggle favorite

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/profile/picture` - Upload profile picture
- `PUT /api/users/password` - Change password
- `DELETE /api/users/account` - Delete account

### Shared Links
- `POST /api/shared` - Create shared link
- `GET /api/shared` - Get all user's shared links
- `GET /api/shared/file/:fileId` - Get shared links for file
- `DELETE /api/shared/:id` - Delete shared link
- `POST /api/shared/public/:token` - Access shared file (public)

## Project Structure

```
file-storage-application-MERN/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/       # Reusable components
│   │   │   ├── layout/       # Layout components
│   │   │   └── files/        # File-related components
│   │   ├── context/          # React context providers
│   │   ├── hooks/            # Custom React hooks
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   ├── utils/            # Utility functions
│   │   ├── App.jsx           # Main App component
│   │   └── main.jsx          # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                    # Express backend
│   ├── config/               # Configuration files
│   │   ├── database.js       # Sequelize configuration
│   │   └── azure.js          # Azure Blob config
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Custom middleware
│   ├── models/               # Sequelize models
│   │   ├── User.js          # User model
│   │   ├── File.js          # File model
│   │   ├── SharedLink.js    # SharedLink model
│   │   └── index.js         # Model associations
│   ├── routes/               # API routes
│   ├── database.sql          # SQL schema (optional)
│   ├── initDatabase.js       # Database initialization script
│   ├── server.js             # Entry point
│   └── package.json
│
└── README.md
```

## Features Checklist

- [x] User authentication (register, login, JWT)
- [x] Refresh tokens for persistent login
- [x] **Sequelize ORM** for database operations
- [x] File upload with Azure Blob Storage
- [x] Support for all file types
- [x] File preview (images, videos, audio, PDFs)
- [x] File management (list, delete, bulk delete)
- [x] File sharing with public links
- [x] Link expiration and password protection
- [x] User profile management
- [x] Profile picture upload
- [x] Password change
- [x] Account deletion
- [x] Responsive design (mobile, tablet, desktop)
- [x] Dark/Light mode
- [x] Drag-and-drop upload
- [x] Upload progress indicator
- [x] Toast notifications
- [x] Storage usage tracking
- [x] File statistics

## Security Features

- Password hashing with bcrypt (automatic via Sequelize hooks)
- JWT-based authentication
- Refresh token mechanism
- Protected API routes
- **SQL injection prevention** (Sequelize parameterized queries)
- File size limits
- CORS configuration
- **Automatic data validation** (Sequelize validators)

## Troubleshooting

### Database Connection Issues

If you see "Connection Refused" errors:
1. Make sure MySQL is running: `sudo systemctl start mysql`
2. Check your database credentials in `.env`
3. Verify the database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### Sequelize Sync Errors

If tables aren't created:
1. Run the init script: `node initDatabase.js`
2. Check MySQL user permissions
3. Enable Sequelize logging in `config/database.js` by setting `logging: console.log`

### Azure Blob Storage Issues

If file uploads fail:
1. Verify your connection string is correct
2. Check that the container name is valid (lowercase, no spaces)
3. The application will auto-create the container on first run

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please create an issue in the repository.
