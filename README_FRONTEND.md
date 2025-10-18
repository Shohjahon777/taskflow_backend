# TaskFlow Backend API

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (running locally or connection string)
- npm or yarn

### Installation
```bash
npm install
```

### Environment Setup
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=8000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
```

### Start the Server
```bash
npm start
```

The server will start on `http://localhost:8000`

## 📚 API Documentation

- **Complete API Documentation**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Postman Collection**: [TaskFlow_API_Collection_Updated.postman_collection.json](./TaskFlow_API_Collection_Updated.postman_collection.json)
- **Postman Environment**: [TaskFlow_Environment_Updated.postman_environment.json](./TaskFlow_Environment_Updated.postman_environment.json)
- **Testing Guide**: [POSTMAN_TESTING_GUIDE_UPDATED.md](./POSTMAN_TESTING_GUIDE_UPDATED.md)

## 🔐 Authentication

All API endpoints (except auth endpoints) require a Bearer token:
```
Authorization: Bearer <your-jwt-token>
```

### Default Admin User
- **Login**: `admin`
- **Password**: `admin123`

## 📋 Available Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout

### Users
- `GET /api/v1/users` - Get users list
- `GET /api/v1/users/:id` - Get user details
- `GET /api/v1/users/statistics` - Get user statistics
- `POST /api/v1/users` - Create user
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

### Projects
- `GET /api/v1/projects` - Get projects list
- `GET /api/v1/projects/:id` - Get project details
- `POST /api/v1/projects` - Create project
- `PUT /api/v1/projects/:id` - Update project
- `DELETE /api/v1/projects/:id` - Delete project
- `POST /api/v1/projects/:id/team` - Add team member
- `DELETE /api/v1/projects/:id/team/:userId` - Remove team member
- `PATCH /api/v1/projects/:id/team/bulk` - Bulk team management
- `POST /api/v1/projects/:id/milestones` - Add milestone
- `PUT /api/v1/projects/:id/milestones/:milestoneId` - Update milestone
- `DELETE /api/v1/projects/:id/milestones/:milestoneId` - Delete milestone
- `POST /api/v1/projects/:id/blockers` - Add blocker
- `PUT /api/v1/projects/:id/blockers/:blockerId` - Update blocker
- `DELETE /api/v1/projects/:id/blockers/:blockerId` - Delete blocker

### Tasks
- `GET /api/v1/projects/:projectId/tasks` - Get project tasks
- `GET /api/v1/tasks/:id` - Get task details
- `POST /api/v1/projects/:projectId/tasks` - Create task
- `PUT /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task
- `PATCH /api/v1/tasks/:id/status` - Update task status
- `PATCH /api/v1/tasks/:id/progress` - Update task progress
- `PATCH /api/v1/tasks/:id/assign` - Assign task
- `GET /api/v1/projects/:projectId/tasks/gantt` - Get Gantt data

### Subtasks
- `POST /api/v1/tasks/:taskId/subtasks` - Create subtask
- `PUT /api/v1/subtasks/:id` - Update subtask
- `DELETE /api/v1/subtasks/:id` - Delete subtask
- `PATCH /api/v1/subtasks/:id/toggle` - Toggle subtask

### Comments
- `GET /api/v1/tasks/:taskId/comments` - Get task comments
- `POST /api/v1/tasks/:taskId/comments` - Create comment
- `PUT /api/v1/comments/:id` - Update comment
- `DELETE /api/v1/comments/:id` - Delete comment

### Attachments
- `POST /api/v1/tasks/:taskId/attachments` - Upload attachment
- `GET /api/v1/tasks/:taskId/attachments` - Get task attachments
- `DELETE /api/v1/attachments/:id` - Delete attachment
- `GET /api/v1/attachments/:id/download` - Download attachment

### Departments
- `GET /api/v1/departments` - Get departments
- `GET /api/v1/departments/:id` - Get department details
- `POST /api/v1/departments` - Create department
- `PUT /api/v1/departments/:id` - Update department
- `DELETE /api/v1/departments/:id` - Delete department

## 🏗️ Project Structure

```
src/
├── config/          # Database configuration
├── constants/       # Permission constants
├── controllers/     # Route controllers
├── middleware/      # Authentication, authorization, validation
├── models/          # Mongoose models
├── routes/          # API routes
├── services/        # Business logic
├── utils/           # Utility functions
└── validators/      # Input validation rules
```

## 🔧 Development

### Scripts
- `npm start` - Start the server
- `npm run dev` - Start with nodemon (if configured)

### Database
The application uses MongoDB. Make sure MongoDB is running before starting the server.

### File Uploads
File uploads are stored in the `uploads/` directory. The server automatically creates necessary directories.

## 📝 Notes for Frontend Developer

1. **Authentication**: Use the login endpoint to get a JWT token, then include it in all subsequent requests.

2. **Error Handling**: The API returns detailed error messages with field-specific validation errors.

3. **Pagination**: List endpoints support pagination with `page` and `limit` query parameters.

4. **File Uploads**: Use `multipart/form-data` for file uploads to the attachments endpoints.

5. **Real-time Data**: All endpoints return real-time data from the database.

6. **CORS**: The server is configured to accept requests from `http://localhost:3000` by default.

## 🐛 Troubleshooting

- **Port 8000 in use**: Kill existing Node.js processes or change the PORT in `.env`
- **MongoDB connection issues**: Ensure MongoDB is running and the connection string is correct
- **Authentication errors**: Check if the JWT token is valid and not expired
- **File upload issues**: Ensure the `uploads/` directory has proper write permissions

## 📞 Support

For any issues or questions, refer to the comprehensive API documentation or test the endpoints using the provided Postman collection.
