const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./src/config/database');
const { globalErrorHandler } = require('./src/utils/errors');

const app = express();
const PORT = process.env.PORT || 8000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Connect to database (skip in test environment)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'TaskFlow API',
    version: '1.0.0',
    status: 'running'
  });
});

// API routes
const authRoutes = require('./src/routes/auth.routes');
const userRoutes = require('./src/routes/user.routes');
const projectRoutes = require('./src/routes/project.routes');
const taskRoutes = require('./src/routes/task.routes');
const subtaskRoutes = require('./src/routes/subtask.routes');
const commentRoutes = require('./src/routes/comment.routes');
const attachmentRoutes = require('./src/routes/attachment.routes');
const departmentRoutes = require('./src/routes/department.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1', taskRoutes); // Mount task routes at root level for /projects/:id/tasks paths
app.use('/api/v1', subtaskRoutes); // Mount subtask routes at root level for /tasks/:id/subtasks paths
app.use('/api/v1', commentRoutes); // Mount comment routes at root level for /tasks/:id/comments paths
app.use('/api/v1', attachmentRoutes); // Mount attachment routes at root level for /tasks/:id/attachments paths
app.use('/api/v1/subtasks', subtaskRoutes); // Keep for backward compatibility
app.use('/api/v1/comments', commentRoutes); // Keep for backward compatibility
app.use('/api/v1/attachments', attachmentRoutes); // Keep for backward compatibility
app.use('/api/v1/departments', departmentRoutes);

// Global error handling middleware (must be last)
app.use(globalErrorHandler);

// Handle unhandled routes
app.use((req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Маршрут ${req.originalUrl} не найден`
  });
});

// Only start the server if this file is run directly (not imported for testing)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Export the app for testing
module.exports = app;