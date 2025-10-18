const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../src/models/User');
const Department = require('../src/models/Department');

async function seedDatabase() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow');
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - uncomment if you want to reset)
    // await User.deleteMany({});
    // await Department.deleteMany({});
    // console.log('🗑️  Cleared existing data');

    // Create departments
    const departments = [
      {
        name: 'Administration',
        description: 'Administrative department for system administrators',
        isActive: true
      },
      {
        name: 'IT Department',
        description: 'Information Technology department',
        isActive: true
      },
      {
        name: 'HR Department',
        description: 'Human Resources department',
        isActive: true
      },
      {
        name: 'Finance Department',
        description: 'Finance and Accounting department',
        isActive: true
      },
      {
        name: 'Marketing Department',
        description: 'Marketing and Sales department',
        isActive: true
      }
    ];

    const createdDepartments = [];
    for (const deptData of departments) {
      let department = await Department.findOne({ name: deptData.name });
      if (!department) {
        department = await Department.create(deptData);
        console.log(`✅ Created department: ${department.name}`);
      } else {
        console.log(`⚠️  Department already exists: ${department.name}`);
      }
      createdDepartments.push(department);
    }

    // Create users
    const users = [
      {
        login: 'admin',
        password: 'Eldorado12@@##!!',
        firstName: 'Super',
        lastName: 'Admin',
        email: 'admin@taskflow.com',
        role: 'admin',
        department: 'Administration'
      },
      {
        login: 'manager1',
        password: 'Manager123!',
        firstName: 'John',
        lastName: 'Manager',
        email: 'john.manager@taskflow.com',
        role: 'manager',
        department: 'IT Department'
      },
      {
        login: 'user1',
        password: 'User123!',
        firstName: 'Jane',
        lastName: 'User',
        email: 'jane.user@taskflow.com',
        role: 'user',
        department: 'IT Department'
      },
      {
        login: 'hr_manager',
        password: 'HR123!',
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@taskflow.com',
        role: 'manager',
        department: 'HR Department'
      },
      {
        login: 'finance_user',
        password: 'Finance123!',
        firstName: 'Mike',
        lastName: 'Wilson',
        email: 'mike.wilson@taskflow.com',
        role: 'user',
        department: 'Finance Department'
      }
    ];

    for (const userData of users) {
      const existingUser = await User.findOne({ login: userData.login });
      if (existingUser) {
        console.log(`⚠️  User already exists: ${userData.login}`);
        continue;
      }

      // Find department
      const department = createdDepartments.find(d => d.name === userData.department);
      if (!department) {
        console.log(`❌ Department not found: ${userData.department}`);
        continue;
      }

      // Create user
      const user = await User.create({
        ...userData,
        department: department._id,
        isActive: true
      });

      console.log(`✅ Created user: ${user.login} (${user.role}) in ${department.name}`);
    }

    // Display summary
    console.log('\n📊 Database Seeding Summary:');
    console.log(`   Departments: ${createdDepartments.length}`);
    
    const userCount = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const managerCount = await User.countDocuments({ role: 'manager' });
    const userRoleCount = await User.countDocuments({ role: 'user' });
    
    console.log(`   Total Users: ${userCount}`);
    console.log(`   Admins: ${adminCount}`);
    console.log(`   Managers: ${managerCount}`);
    console.log(`   Users: ${userRoleCount}`);

    // Display login credentials
    console.log('\n🔐 Login Credentials:');
    console.log('   Super Admin:');
    console.log('     Login: admin');
    console.log('     Password: Eldorado12@@##!!');
    console.log('     Role: admin');
    console.log('\n   Manager:');
    console.log('     Login: manager1');
    console.log('     Password: Manager123!');
    console.log('     Role: manager');
    console.log('\n   Regular User:');
    console.log('     Login: user1');
    console.log('     Password: User123!');
    console.log('     Role: user');

    console.log('\n🌐 Test the API:');
    console.log('   POST http://localhost:8000/api/v1/auth/login');

  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    // Close database connection
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the script
seedDatabase();
