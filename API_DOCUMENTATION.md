# TaskFlow API Documentation

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication
All endpoints (except auth endpoints) require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Authentication Endpoints

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "login": "username",
  "password": "password123"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "68f23af6cad440ab82a76fae",
      "login": "admin",
      "role": "admin",
      "firstName": "John",
      "lastName": "Doe",
      "email": "admin@example.com",
      "avatar": null,
      "department": {
        "id": "68f23af6cad440ab82a76fae",
        "name": "IT Department"
      }
    }
  }
}
```

### Refresh Token
**POST** `/auth/refresh`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Logout
**POST** `/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "success",
  "message": "Successfully logged out"
}
```

---

## 👥 User Endpoints

### Get Users List
**GET** `/users`

**Query Parameters:**
- `departmentId` (optional): Filter by department ID
- `role` (optional): Filter by role (admin, manager, user)
- `search` (optional): Search by name, login, or email
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "68f23af6cad440ab82a76fae",
      "login": "john_doe",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "department": {
        "id": "68f23af6cad440ab82a76fae",
        "name": "IT Department"
      },
      "avatar": null,
      "stats": {
        "activeTasks": 5,
        "completedTasks": 12,
        "overdueTasks": 1,
        "completionRate": 85
      }
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalUsers": 45,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get User Details
**GET** `/users/{id}`

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "68f23af6cad440ab82a76fae",
    "login": "john_doe",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "user",
    "department": {
      "id": "68f23af6cad440ab82a76fae",
      "name": "IT Department"
    },
    "avatar": null,
    "projects": [
      {
        "id": "68f23af6cad440ab82a76fae",
        "name": "Website Redesign",
        "role": "developer"
      }
    ],
    "stats": {
      "totalTasks": 20,
      "completedTasks": 15,
      "inProgressTasks": 3,
      "overdueTasks": 2,
      "completionRate": 75,
      "dailyHours": 8,
      "workedHours": 120,
      "onTimeDelivery": 80
    },
    "currentTasks": [
      {
        "id": "68f23af6cad440ab82a76fae",
        "title": "Fix login bug",
        "progress": 50,
        "status": "inProgress"
      }
    ]
  }
}
```

### Get User Statistics
**GET** `/users/statistics`

**Response:**
```json
{
  "status": "success",
  "data": {
    "totalUsers": 45,
    "usersByRole": {
      "admin": 3,
      "manager": 8,
      "user": 34
    },
    "usersByDepartment": {
      "IT": 15,
      "HR": 8,
      "Finance": 12,
      "Marketing": 10
    },
    "recentRegistrations": 5,
    "activeUsers": 38,
    "inactiveUsers": 7
  }
}
```

### Create User
**POST** `/users`

**Request Body:**
```json
{
  "login": "new_user",
  "password": "SecurePass123",
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@example.com",
  "role": "user",
  "department": "68f23af6cad440ab82a76fae"
}
```

### Update User
**PUT** `/users/{id}`

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.updated@example.com",
  "role": "manager"
}
```

### Delete User
**DELETE** `/users/{id}`

---

## 📁 Project Endpoints

### Get Projects List
**GET** `/projects`

**Query Parameters:**
- `departmentId` (optional): Filter by department ID
- `status` (optional): Filter by status (planning, active, paused, completed, cancelled)
- `userId` (optional): Filter by user ID (projects where user is team member)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "68f23af6cad440ab82a76fae",
      "name": "Website Redesign",
      "description": "Complete redesign of company website",
      "status": "active",
      "priority": "high",
      "progress": 65,
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-03-31T00:00:00.000Z",
      "daysLeft": 45,
      "stats": {
        "totalTasks": 25,
        "completedTasks": 16,
        "inProgressTasks": 6,
        "overdueTasks": 1,
        "onTimeDelivery": 85,
        "velocity": "medium",
        "trend": "up",
        "budget": 50000,
        "spent": 32000
      },
      "team": [
        {
          "id": "68f23af6cad440ab82a76fae",
          "name": "John Doe",
          "role": "project_manager",
          "avatar": null
        }
      ],
      "activeMembers": 5
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 2,
    "totalProjects": 12,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Project Details
**GET** `/projects/{id}`

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "68f23af6cad440ab82a76fae",
    "name": "Website Redesign",
    "description": "Complete redesign of company website",
    "status": "active",
    "priority": "high",
    "progress": 65,
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-03-31T00:00:00.000Z",
    "daysLeft": 45,
    "department": {
      "id": "68f23af6cad440ab82a76fae",
      "name": "IT Department"
    },
    "stats": {
      "totalTasks": 25,
      "completedTasks": 16,
      "inProgressTasks": 6,
      "overdueTasks": 1,
      "onTimeDelivery": 85,
      "velocity": "medium",
      "trend": "up",
      "budget": 50000,
      "spent": 32000
    },
    "team": [
      {
        "id": "68f23af6cad440ab82a76fae",
        "name": "John Doe",
        "role": "project_manager",
        "avatar": null,
        "status": "active",
        "availability": "available",
        "tasksCount": 8,
        "completionRate": 75,
        "currentTask": "Fix login bug"
      }
    ],
    "milestones": [
      {
        "id": "milestone-uuid",
        "name": "Design Phase Complete",
        "progress": 100,
        "completed": true
      }
    ],
    "blockers": [
      {
        "id": "blocker-uuid",
        "description": "Waiting for client approval",
        "affectedMembers": 3
      }
    ]
  }
}
```

### Create Project
**POST** `/projects`

**Request Body:**
```json
{
  "name": "New Project",
  "description": "Project description",
  "status": "planning",
  "priority": "medium",
  "startDate": "2024-02-01T00:00:00.000Z",
  "endDate": "2024-05-01T00:00:00.000Z",
  "departmentId": "68f23af6cad440ab82a76fae",
  "teamIds": [
    "68f23af6cad440ab82a76fae",
    "68f23af6cad440ab82a76faf"
  ],
  "budget": 25000
}
```

**Alternative teamIds format with roles:**
```json
{
  "teamIds": [
    { "userId": "68f23af6cad440ab82a76fae", "role": "project_manager" },
    { "userId": "68f23af6cad440ab82a76faf", "role": "developer" }
  ]
}
```

### Update Project
**PUT** `/projects/{id}`

**Request Body:**
```json
{
  "name": "Updated Project Name",
  "description": "Updated description",
  "status": "active",
  "priority": "high",
  "endDate": "2024-06-01T00:00:00.000Z"
}
```

### Delete Project
**DELETE** `/projects/{id}`

### Add Team Member
**POST** `/projects/{id}/team`

**Request Body:**
```json
{
  "userId": "68f23af6cad440ab82a76fae",
  "role": "developer"
}
```

### Remove Team Member
**DELETE** `/projects/{id}/team/{userId}`

### Bulk Team Management
**PATCH** `/projects/{id}/team/bulk`

**Request Body:**
```json
{
  "action": "add",
  "members": [
    { "userId": "68f23af6cad440ab82a76fae", "role": "developer" },
    { "userId": "68f23af6cad440ab82a76faf", "role": "tester" }
  ]
}
```

**Actions:** `add`, `remove`, `update`

### Milestone Management

#### Add Milestone
**POST** `/projects/{id}/milestones`

**Request Body:**
```json
{
  "name": "Complete User Authentication",
  "description": "Implement login, registration, and password reset",
  "dueDate": "2024-02-15T00:00:00.000Z",
  "progress": 0
}
```

#### Update Milestone
**PUT** `/projects/{id}/milestones/{milestoneId}`

**Request Body:**
```json
{
  "name": "Complete User Authentication System",
  "progress": 75,
  "completed": false
}
```

#### Delete Milestone
**DELETE** `/projects/{id}/milestones/{milestoneId}`

### Blocker Management

#### Add Blocker
**POST** `/projects/{id}/blockers`

**Request Body:**
```json
{
  "description": "Database server is down and affecting all development work",
  "severity": "critical",
  "affectedMembers": [
    "68f23af6cad440ab82a76fae",
    "68f23af6cad440ab82a76faf"
  ]
}
```

#### Update Blocker
**PUT** `/projects/{id}/blockers/{blockerId}`

**Request Body:**
```json
{
  "description": "Database server is back online",
  "severity": "low",
  "status": "resolved",
  "affectedMembers": []
}
```

#### Delete Blocker
**DELETE** `/projects/{id}/blockers/{blockerId}`

---

## ✅ Task Endpoints

### Get Project Tasks
**GET** `/projects/{projectId}/tasks`

**Query Parameters:**
- `status` (optional): Filter by status (notStarted, inProgress, paused, review, completed, cancelled)
- `priority` (optional): Filter by priority (low, medium, high, critical)
- `assigneeId` (optional): Filter by assignee ID

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "68f23af6cad440ab82a76fae",
      "title": "Fix login bug",
      "description": "Fix the authentication issue in login form",
      "status": "inProgress",
      "priority": "high",
      "assignee": {
        "id": "68f23af6cad440ab82a76fae",
        "name": "John Doe",
        "avatar": null
      },
      "department": "IT",
      "dueDate": "2024-02-15T00:00:00.000Z",
      "startDate": "2024-02-01T00:00:00.000Z",
      "progress": 50,
      "tags": ["bug", "authentication"],
      "subtasksCount": 3,
      "subtasksCompleted": 1,
      "commentsCount": 5,
      "attachmentsCount": 2
    }
  ]
}
```

### Get Task Details
**GET** `/tasks/{id}`

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "68f23af6cad440ab82a76fae",
    "title": "Fix login bug",
    "description": "Fix the authentication issue in login form",
    "status": "inProgress",
    "priority": "high",
    "assignee": {
      "id": "68f23af6cad440ab82a76fae",
      "name": "John Doe",
      "avatar": null
    },
    "department": "IT",
    "dueDate": "2024-02-15T00:00:00.000Z",
    "startDate": "2024-02-01T00:00:00.000Z",
    "progress": 50,
    "tags": ["bug", "authentication"],
    "subtasks": [
      {
        "id": "subtask-uuid",
        "title": "Investigate the issue",
        "completed": true
      }
    ],
    "comments": [
      {
        "id": "comment-uuid",
        "author": {
          "id": "68f23af6cad440ab82a76fae",
          "name": "John Doe",
          "avatar": null
        },
        "text": "Found the issue in the validation logic",
        "createdAt": "2024-02-10T10:30:00.000Z"
      }
    ],
    "attachments": [
      {
        "id": "attachment-uuid",
        "name": "screenshot.png",
        "url": "/uploads/tasks/screenshot.png",
        "size": 1024000
      }
    ],
    "timeSpent": 8,
    "estimatedTime": 16,
    "createdBy": {
      "name": "Jane Smith",
      "avatar": null
    },
    "createdAt": "2024-02-01T09:00:00.000Z",
    "updatedAt": "2024-02-10T15:30:00.000Z"
  }
}
```

### Create Task
**POST** `/projects/{projectId}/tasks`

**Request Body:**
```json
{
  "title": "New Task",
  "description": "Task description",
  "status": "notStarted",
  "priority": "medium",
  "assigneeId": "68f23af6cad440ab82a76fae",
  "dueDate": "2024-02-20T00:00:00.000Z",
  "startDate": "2024-02-10T00:00:00.000Z",
  "tags": ["feature", "frontend"]
}
```

### Update Task
**PUT** `/tasks/{id}`

**Request Body:**
```json
{
  "title": "Updated Task Title",
  "description": "Updated description",
  "status": "inProgress",
  "priority": "high",
  "assigneeId": "68f23af6cad440ab82a76faf",
  "dueDate": "2024-02-25T00:00:00.000Z",
  "progress": 75
}
```

### Update Task Status
**PATCH** `/tasks/{id}/status`

**Request Body:**
```json
{
  "status": "completed"
}
```

### Update Task Progress
**PATCH** `/tasks/{id}/progress`

**Request Body:**
```json
{
  "progress": 85
}
```

### Assign Task
**PATCH** `/tasks/{id}/assign`

**Request Body:**
```json
{
  "assigneeId": "68f23af6cad440ab82a76fae"
}
```

### Delete Task
**DELETE** `/tasks/{id}`

### Get Gantt Chart Data
**GET** `/projects/{projectId}/tasks/gantt`

**Query Parameters:**
- `startDate` (optional): Start date for the chart
- `endDate` (optional): End date for the chart

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "date": "2024-02-01T00:00:00.000Z",
      "tasks": [
        {
          "id": "68f23af6cad440ab82a76fae",
          "title": "Fix login bug",
          "status": "inProgress",
          "progress": 50,
          "assignee": "John Doe"
        }
      ]
    }
  ]
}
```

---

## 📝 Subtask Endpoints

### Create Subtask
**POST** `/tasks/{taskId}/subtasks`

**Request Body:**
```json
{
  "title": "Subtask title"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "subtask-uuid",
    "title": "Subtask title",
    "completed": false
  }
}
```

### Update Subtask
**PUT** `/subtasks/{id}`

**Request Body:**
```json
{
  "title": "Updated subtask title",
  "completed": true
}
```

### Delete Subtask
**DELETE** `/subtasks/{id}`

### Toggle Subtask
**PATCH** `/subtasks/{id}/toggle`

---

## 💬 Comment Endpoints

### Get Task Comments
**GET** `/tasks/{taskId}/comments`

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "comment-uuid",
      "author": {
        "id": "68f23af6cad440ab82a76fae",
        "name": "John Doe",
        "avatar": null
      },
      "text": "This looks good to me",
      "createdAt": "2024-02-10T10:30:00.000Z",
      "updatedAt": "2024-02-10T10:30:00.000Z"
    }
  ]
}
```

### Create Comment
**POST** `/tasks/{taskId}/comments`

**Request Body:**
```json
{
  "text": "This is a new comment"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "comment-uuid",
    "author": {
      "id": "68f23af6cad440ab82a76fae",
      "name": "John Doe",
      "avatar": null
    },
    "text": "This is a new comment",
    "createdAt": "2024-02-10T10:30:00.000Z"
  }
}
```

### Update Comment
**PUT** `/comments/{id}`

**Request Body:**
```json
{
  "text": "Updated comment text"
}
```

### Delete Comment
**DELETE** `/comments/{id}`

---

## 📎 Attachment Endpoints

### Upload Attachment
**POST** `/tasks/{taskId}/attachments`

**Content-Type:** `multipart/form-data`

**Request Body:**
```
file: [File]
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": "attachment-uuid",
    "name": "document.pdf",
    "url": "/uploads/tasks/document.pdf",
    "size": 2048000,
    "type": "application/pdf"
  }
}
```

### Get Task Attachments
**GET** `/tasks/{taskId}/attachments`

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "attachment-uuid",
      "name": "document.pdf",
      "url": "/uploads/tasks/document.pdf",
      "size": 2048000,
      "type": "application/pdf"
    }
  ]
}
```

### Delete Attachment
**DELETE** `/attachments/{id}`

### Download Attachment
**GET** `/attachments/{id}/download`

---

## 📊 Department Endpoints

### Get Departments
**GET** `/departments`

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `search` (optional): Search by name

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "id": "68f23af6cad440ab82a76fae",
      "name": "IT Department",
      "description": "Information Technology Department",
      "head": {
        "id": "68f23af6cad440ab82a76fae",
        "name": "John Doe"
      },
      "userCount": 15,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalDepartments": 5,
    "hasNext": false,
    "hasPrev": false
  }
}
```

### Get Department Details
**GET** `/departments/{id}`

### Create Department
**POST** `/departments`

**Request Body:**
```json
{
  "name": "New Department",
  "description": "Department description",
  "headId": "68f23af6cad440ab82a76fae"
}
```

### Update Department
**PUT** `/departments/{id}`

### Delete Department
**DELETE** `/departments/{id}`

---

## 🔒 Permissions

### User Roles
- **admin**: Full system access
- **manager**: Department and project management
- **user**: Basic task and project access

### Project Team Roles
- **project_manager**: Project leadership
- **developer**: Development work
- **designer**: Design work
- **tester**: Testing work
- **analyst**: Analysis work
- **observer**: Read-only access

### Task Statuses
- **notStarted**: Task not yet started
- **inProgress**: Task in progress
- **paused**: Task temporarily paused
- **review**: Task under review
- **completed**: Task completed
- **cancelled**: Task cancelled

### Task Priorities
- **low**: Low priority
- **medium**: Medium priority
- **high**: High priority
- **critical**: Critical priority

### Project Statuses
- **planning**: Project in planning phase
- **active**: Project actively running
- **paused**: Project temporarily paused
- **completed**: Project completed
- **cancelled**: Project cancelled

### Blocker Severities
- **low**: Low impact
- **medium**: Medium impact
- **high**: High impact
- **critical**: Critical impact

### Blocker Statuses
- **open**: Blocker is open
- **in_progress**: Blocker being worked on
- **resolved**: Blocker resolved

---

## 📝 Error Responses

### Validation Error (400)
```json
{
  "status": "fail",
  "message": "Ошибка валидации: name: Название проекта обязательно",
  "details": [
    {
      "field": "name",
      "message": "Название проекта обязательно",
      "value": ""
    }
  ]
}
```

### Authentication Error (401)
```json
{
  "status": "fail",
  "message": "Неверные учетные данные"
}
```

### Authorization Error (403)
```json
{
  "status": "fail",
  "message": "Недостаточно прав доступа"
}
```

### Not Found Error (404)
```json
{
  "status": "fail",
  "message": "Пользователь не найден"
}
```

### Conflict Error (409)
```json
{
  "status": "fail",
  "message": "Пользователь с таким логином уже существует"
}
```

### Server Error (500)
```json
{
  "status": "error",
  "message": "Что-то пошло не так!"
}
```

---

## 🚀 Getting Started

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Login to get a token:**
   ```bash
   curl -X POST http://localhost:8000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"login": "admin", "password": "admin123"}'
   ```

3. **Use the token in subsequent requests:**
   ```bash
   curl -X GET http://localhost:8000/api/v1/users \
     -H "Authorization: Bearer YOUR_TOKEN_HERE"
   ```

---

## 📋 Rate Limiting

- **Authentication endpoints**: 5 requests per minute
- **Other endpoints**: 100 requests per minute

---

## 🔧 Environment Variables

```env
NODE_ENV=development
PORT=8000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
```

---

## 📚 Additional Resources

- [Postman Collection](./TaskFlow_API_Collection.postman_collection.json)
- [Environment File](./TaskFlow_Environment.postman_environment.json)
- [Testing Guide](./POSTMAN_TESTING_GUIDE.md)
