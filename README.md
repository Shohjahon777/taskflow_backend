# TaskFlow Backend API

A comprehensive project management API built with Node.js, Express, and MongoDB.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Server runs on `http://localhost:8000`

## 📚 Documentation

- **[Frontend Developer Guide](./README_FRONTEND.md)** - Complete setup and usage guide
- **[API Documentation](./API_DOCUMENTATION.md)** - Detailed API reference
- **[Postman Collection](./TaskFlow_API_Collection_Updated.postman_collection.json)** - Ready-to-use API collection
- **[Testing Guide](./POSTMAN_TESTING_GUIDE_UPDATED.md)** - How to test the API

## 🔐 Default Credentials

- **Login**: `admin`
- **Password**: `admin123`

## 📋 Features

- ✅ **Authentication & Authorization** - JWT-based auth with role-based permissions
- ✅ **User Management** - Complete CRUD operations for users
- ✅ **Project Management** - Projects with team management, milestones, and blockers
- ✅ **Task Management** - Tasks with subtasks, comments, and attachments
- ✅ **File Uploads** - Support for file attachments
- ✅ **Real-time Statistics** - User and project analytics
- ✅ **Comprehensive Validation** - Input validation with detailed error messages

## 🏗️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT tokens
- **File Uploads**: Multer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, bcrypt

## 📁 Project Structure

```
src/
├── config/          # Database configuration
├── constants/       # Permission constants
├── controllers/     # Route controllers
├── middleware/      # Auth, validation, error handling
├── models/          # Mongoose models
├── routes/          # API routes
├── services/        # Business logic
├── utils/           # Utility functions
└── validators/      # Input validation rules
```

## 🔧 Environment Variables

Create a `.env` file:

```env
NODE_ENV=development
PORT=8000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
```

## 📞 Support

For detailed API usage and examples, see the [Frontend Developer Guide](./README_FRONTEND.md).# taskflow_backend
