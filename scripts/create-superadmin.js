const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../src/models/User');
const Department = require('../src/models/Department');

async function createSuperAdmin() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow');
    console.log('✅ Connected to MongoDB');

    // Check if superadmin already exists
    const existingAdmin = await User.findOne({ login: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Superadmin already exists. Updating password...');
      
      // Update password
      const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
      existingAdmin.password = await bcrypt.hash('Eldorado12@@##!!', salt);
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      
      console.log('✅ Superadmin password updated successfully');
      console.log('📋 Superadmin details:');
      console.log(`   Login: ${existingAdmin.login}`);
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log(`   Active: ${existingAdmin.isActive}`);
    } else {
      // Create default department if it doesn't exist
      let department = await Department.findOne({ name: 'Administration' });
      if (!department) {
        department = await Department.create({
          name: 'Administration',
          description: 'Administrative department for system administrators',
          isActive: true
        });
        console.log('✅ Created Administration department');
      }

      // Create superadmin user
      const superAdmin = await User.create({
        login: 'admin',
        password: 'Eldorado12@@##!!',
        firstName: 'Super',
        lastName: 'Admin',
        email: 'admin@taskflow.com',
        role: 'admin',
        department: department._id,
        isActive: true
      });

      console.log('✅ Superadmin created successfully');
      console.log('📋 Superadmin details:');
      console.log(`   ID: ${superAdmin._id}`);
      console.log(`   Login: ${superAdmin.login}`);
      console.log(`   Email: ${superAdmin.email}`);
      console.log(`   Role: ${superAdmin.role}`);
      console.log(`   Department: ${department.name}`);
      console.log(`   Active: ${superAdmin.isActive}`);
    }

    // Display login instructions
    console.log('\n🔐 Login Instructions:');
    console.log('   Login: admin');
    console.log('   Password: Eldorado12@@##!!');
    console.log('\n🌐 You can now login to the API at:');
    console.log('   POST http://localhost:8000/api/v1/auth/login');
    console.log('\n📝 Example request body:');
    console.log('   {');
    console.log('     "login": "admin",');
    console.log('     "password": "Eldorado12@@##!!"');
    console.log('   }');

  } catch (error) {
    console.error('❌ Error creating superadmin:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    // Close database connection
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the script
createSuperAdmin();
