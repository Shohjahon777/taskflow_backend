# TaskFlow API Testing Guide - Updated

## 🚀 Quick Start

### 1. Import Files
1. Import `TaskFlow_API_Collection_Updated.postman_collection.json`
2. Import `TaskFlow_Environment_Updated.postman_environment.json`
3. Select the "TaskFlow Environment - Updated" environment

### 2. Start the Server
```bash
npm start
```

### 3. Test Authentication
1. Run the **Login** request in the Authentication folder
2. The token will be automatically saved to the environment variable `authToken`
3. All subsequent requests will use this token automatically

---

## 📋 Testing Workflow

### Step 1: Authentication
1. **Login** - Get authentication token
   - Use admin credentials: `admin` / `admin123`
   - Token is automatically saved to environment

### Step 2: Department Setup
1. **Get Departments** - Check existing departments
2. **Create Department** (optional) - Create a new department
3. Copy the department ID to `departmentId` environment variable

### Step 3: User Management
1. **Get Users List** - View all users
2. **Create User** - Create a new user
3. **Get User Details** - View user information
4. **Get User Statistics** - View user statistics

### Step 4: Project Management
1. **Create Project** - Create a new project
   - Project ID is automatically saved to environment
2. **Get Project Details** - View project information
3. **Add Team Member** - Add users to project team
4. **Bulk Team Management** - Add multiple team members

### Step 5: Milestone & Blocker Management
1. **Add Milestone** - Create project milestones
2. **Update Milestone** - Update milestone progress
3. **Add Blocker** - Report project blockers
4. **Update Blocker** - Update blocker status

### Step 6: Task Management
1. **Create Task** - Create tasks in the project
   - Task ID is automatically saved to environment
2. **Get Project Tasks** - View all project tasks
3. **Update Task** - Modify task details
4. **Update Task Status** - Change task status
5. **Update Task Progress** - Update completion percentage
6. **Assign Task** - Assign tasks to users

### Step 7: Subtask Management
1. **Create Subtask** - Add subtasks to tasks
2. **Update Subtask** - Modify subtask details
3. **Toggle Subtask** - Mark subtasks as complete/incomplete

### Step 8: Comments & Attachments
1. **Create Comment** - Add comments to tasks
2. **Get Task Comments** - View all task comments
3. **Upload Attachment** - Upload files to tasks
4. **Get Task Attachments** - View task attachments

---

## 🔧 Environment Variables

The following variables are automatically managed:

| Variable | Description | Auto-Updated |
|----------|-------------|--------------|
| `baseUrl` | API base URL | No |
| `authToken` | JWT authentication token | Yes (Login) |
| `userId` | Current user ID | Yes (Login) |
| `projectId` | Current project ID | Yes (Create Project) |
| `taskId` | Current task ID | Yes (Create Task) |
| `departmentId` | Department ID | Manual |
| `milestoneId` | Milestone ID | Manual |
| `blockerId` | Blocker ID | Manual |
| `subtaskId` | Subtask ID | Manual |
| `commentId` | Comment ID | Manual |
| `attachmentId` | Attachment ID | Manual |

---

## 📊 Test Data Examples

### Sample User Creation
```json
{
  "login": "test_user",
  "password": "SecurePass123",
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com",
  "role": "user",
  "department": "{{departmentId}}"
}
```

### Sample Project Creation
```json
{
  "name": "Test Project",
  "description": "A test project for API testing",
  "status": "planning",
  "priority": "medium",
  "startDate": "2024-02-01T00:00:00.000Z",
  "endDate": "2024-05-01T00:00:00.000Z",
  "departmentId": "{{departmentId}}",
  "teamIds": ["{{userId}}"],
  "budget": 25000
}
```

### Sample Task Creation
```json
{
  "title": "Test Task",
  "description": "A test task for API testing",
  "status": "notStarted",
  "priority": "medium",
  "assigneeId": "{{userId}}",
  "dueDate": "2024-02-20T00:00:00.000Z",
  "startDate": "2024-02-10T00:00:00.000Z",
  "tags": ["test", "api"]
}
```

### Sample Milestone Creation
```json
{
  "name": "Test Milestone",
  "description": "A test milestone for API testing",
  "dueDate": "2024-02-15T00:00:00.000Z",
  "progress": 0
}
```

### Sample Blocker Creation
```json
{
  "description": "Test blocker for API testing",
  "severity": "medium",
  "affectedMembers": ["{{userId}}"]
}
```

---

## 🧪 Automated Tests

### Pre-request Scripts
Some requests include pre-request scripts that automatically:
- Set required environment variables
- Generate test data
- Validate input parameters

### Test Scripts
Many requests include test scripts that:
- Validate response status codes
- Check response structure
- Save IDs to environment variables
- Log important information

### Example Test Script
```javascript
// Validate response
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has success status", function () {
    const response = pm.response.json();
    pm.expect(response.status).to.eql("success");
});

// Save ID to environment
if (pm.response.code === 200) {
    const response = pm.response.json();
    if (response.data && response.data.id) {
        pm.collectionVariables.set('projectId', response.data.id);
        console.log('Project ID saved:', response.data.id);
    }
}
```

---

## 🔍 Troubleshooting

### Common Issues

#### 1. Authentication Errors (401)
- **Problem**: Token expired or invalid
- **Solution**: Run the Login request again to get a new token

#### 2. Authorization Errors (403)
- **Problem**: Insufficient permissions
- **Solution**: Check user role and permissions

#### 3. Validation Errors (400)
- **Problem**: Invalid request data
- **Solution**: Check request body format and required fields

#### 4. Not Found Errors (404)
- **Problem**: Resource doesn't exist
- **Solution**: Verify IDs in environment variables

#### 5. Server Errors (500)
- **Problem**: Internal server error
- **Solution**: Check server logs and database connection

### Debug Tips

1. **Check Environment Variables**
   - Ensure all required variables are set
   - Verify variable values are correct

2. **Validate Request Data**
   - Check JSON format
   - Ensure required fields are present
   - Verify data types

3. **Check Response Headers**
   - Look for error messages in response body
   - Check status codes

4. **Use Console Logs**
   - Check Postman console for script output
   - Look for error messages

---

## 📈 Performance Testing

### Load Testing
1. Use Postman's Collection Runner
2. Set iterations to 100+
3. Monitor response times
4. Check for memory leaks

### Stress Testing
1. Create multiple concurrent requests
2. Test with large datasets
3. Monitor server performance
4. Check database performance

---

## 🔐 Security Testing

### Authentication Testing
1. Test with invalid credentials
2. Test with expired tokens
3. Test token refresh functionality
4. Test logout functionality

### Authorization Testing
1. Test with different user roles
2. Test access to restricted resources
3. Test permission boundaries
4. Test data isolation

### Input Validation Testing
1. Test with malformed JSON
2. Test with SQL injection attempts
3. Test with XSS attempts
4. Test with oversized payloads

---

## 📝 Test Reports

### Generate Test Reports
1. Use Postman's Collection Runner
2. Export results to JSON/CSV
3. Create custom reports
4. Track test coverage

### Monitor API Health
1. Set up automated tests
2. Monitor response times
3. Track error rates
4. Alert on failures

---

## 🚀 Advanced Features

### Newman CLI Testing
```bash
# Install Newman
npm install -g newman

# Run collection
newman run TaskFlow_API_Collection_Updated.postman_collection.json \
  -e TaskFlow_Environment_Updated.postman_environment.json \
  --reporters cli,json \
  --reporter-json-export results.json
```

### CI/CD Integration
```yaml
# GitHub Actions example
- name: Run API Tests
  run: |
    newman run TaskFlow_API_Collection_Updated.postman_collection.json \
      -e TaskFlow_Environment_Updated.postman_environment.json \
      --reporters cli,junit \
      --reporter-junit-export results.xml
```

### Custom Assertions
```javascript
// Custom test example
pm.test("Response time is less than 200ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(200);
});

pm.test("Response contains required fields", function () {
    const response = pm.response.json();
    pm.expect(response.data).to.have.property('id');
    pm.expect(response.data).to.have.property('name');
});
```

---

## 📚 Additional Resources

- [Postman Documentation](https://learning.postman.com/)
- [Newman Documentation](https://github.com/postmanlabs/newman)
- [API Documentation](./API_DOCUMENTATION.md)
- [Collection File](./TaskFlow_API_Collection_Updated.postman_collection.json)
- [Environment File](./TaskFlow_Environment_Updated.postman_environment.json)
