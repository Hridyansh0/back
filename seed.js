// backend/seed.js
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Department from './models/Department.js';
import Complaint from './models/Complaint.js';

const departmentsData = [
  { name: 'Public Works Department', code: 'PWD', description: 'Roads, bridges, and infrastructure' },
  { name: 'Health Department', code: 'HLTH', description: 'Healthcare services and hospitals' },
  { name: 'Education Department', code: 'EDU', description: 'Schools and education' },
  { name: 'Electricity Department', code: 'ELEC', description: 'Power supply and electricity' },
  { name: 'Water Department', code: 'WATER', description: 'Water supply and sanitation' },
  { name: 'Transport Department', code: 'TRANS', description: 'Public transport and roads' },
  { name: 'Sanitation Department', code: 'SAN', description: 'Waste management and cleanliness' },
  { name: 'Agriculture Department', code: 'AGRI', description: 'Farming and crop management' }
];

export const seedData = async () => {
  try {
    // Check if departments already exist
    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      // Create departments
      const departments = await Department.insertMany(departmentsData);
      console.log('Departments created:', departments.length);

      // Create department admins (one per department)
      const salt = await bcrypt.genSalt(10);
      for (let i = 0; i < departments.length; i++) {
        const dept = departments[i];
        const existingAdmin = await User.findOne({ username: `${dept.code}_admin` });
        if (!existingAdmin) {
          const hashedPassword = await bcrypt.hash('admin123', salt);
          await User.create({
            username: `${dept.code}_admin`,
            password: hashedPassword,
            role: 'dept_admin',
            department: dept._id,
            name: `${dept.name} Administrator`
          });
        }
      }

      // Create super admins (one for each pair of departments)
      const superAdminPairs = [
        { departments: [departments[0]._id, departments[1]._id], name: 'North Zone Supervisor', username: 'super_north' },
        { departments: [departments[2]._id, departments[3]._id], name: 'South Zone Supervisor', username: 'super_south' },
        { departments: [departments[4]._id, departments[5]._id], name: 'East Zone Supervisor', username: 'super_east' },
        { departments: [departments[6]._id, departments[7]._id], name: 'West Zone Supervisor', username: 'super_west' }
      ];

      for (const pair of superAdminPairs) {
        const existingSuper = await User.findOne({ username: pair.username });
        if (!existingSuper) {
          const hashedPassword = await bcrypt.hash('super123', salt);
          await User.create({
            username: pair.username,
            password: hashedPassword,
            role: 'super_admin',
            supervisedDepartments: pair.departments,
            name: pair.name
          });
        }
      }

      // Create sample complaints for testing
      const sampleComplaints = [
        {
          title: 'Broken Road Near Market',
          description: 'The main road near City Market has large potholes causing traffic issues',
          citizenName: 'Rajesh Kumar',
          citizenContact: '9876543210',
          department: departments[0]._id,
          status: 'pending'
        },
        {
          title: 'Irregular Power Supply',
          description: 'Frequent power cuts in Sector 12 area since last week',
          citizenName: 'Priya Sharma',
          citizenContact: '9876543211',
          department: departments[3]._id,
          status: 'pending'
        },
        {
          title: 'Water Scarcity in Colony',
          description: 'No water supply in evening hours for past 3 days',
          citizenName: 'Amit Singh',
          citizenContact: '9876543212',
          department: departments[4]._id,
          status: 'resolved',
          resolutionText: 'Water tanker deployed and pipeline repaired',
          resolutionLocation: 'Sector 15 Colony',
          resolutionImages: ['sample_image.jpg'],
          resolvedAt: new Date()
        }
      ];

      for (const complaint of sampleComplaints) {
        await Complaint.create(complaint);
      }
      
      console.log('Sample complaints created');
      console.log('=================================');
      console.log('Login Credentials:');
      console.log('Department Admins (password: admin123):');
      departments.forEach(d => console.log(`  ${d.name}: ${d.code}_admin`));
      console.log('Super Admins (password: super123):');
      console.log('  North Zone Supervisor: super_north (PWD & Health)');
      console.log('  South Zone Supervisor: super_south (Education & Electricity)');
      console.log('  East Zone Supervisor: super_east (Water & Transport)');
      console.log('  West Zone Supervisor: super_west (Sanitation & Agriculture)');
      console.log('=================================');
    }
  } catch (error) {
    console.error('Seeding error:', error);
  }
};