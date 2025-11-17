# File Storage Application (MERN Stack)

A full-stack file storage application similar to Terabox, built with React, Node.js, Express, MySQL, and Azure Blob Storage.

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

### 2. Set up the database

Create a MySQL database and run the schema:

```bash
mysql -u root -p < server/database.sql
```

Or manually create the database:

```sql
CREATE DATABASE file_storage_db;
```

Then run the SQL commands in `server/database.sql`.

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

## Running the Application

### Development Mode

#### Start the backend server

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`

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

## Azure Blob Storage Setup

1. Create an Azure Storage Account
2. Get the connection string from Azure Portal
3. Add it to your `.env` file
4. The application will automatically create the container if it doesn't exist

## Database Schema

### Users Table
```sql
users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  profile_pic_url TEXT,
  storage_used BIGINT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Files Table
```sql
files (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  filename VARCHAR(255),
  original_name VARCHAR(255),
  size BIGINT,
  mime_type VARCHAR(100),
  blob_url TEXT,
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

### Shared Links Table
```sql
shared_links (
  id INT PRIMARY KEY AUTO_INCREMENT,
  file_id INT,
  share_token VARCHAR(255) UNIQUE,
  password VARCHAR(255) NULL,
  expires_at TIMESTAMP NULL,
  download_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (file_id) REFERENCES files(id)
)
```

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
│   ├── controllers/          # Route controllers
│   ├── middleware/           # Custom middleware
│   ├── models/               # Database models
│   ├── routes/               # API routes
│   ├── utils/                # Utility functions
│   ├── database.sql          # Database schema
│   ├── server.js             # Entry point
│   └── package.json
│
└── README.md
```

## Features Checklist

- [x] User authentication (register, login, JWT)
- [x] Refresh tokens for persistent login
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

- Password hashing with bcrypt
- JWT-based authentication
- Refresh token mechanism
- Protected API routes
- SQL injection prevention
- File size limits
- CORS configuration

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please create an issue in the repository.
