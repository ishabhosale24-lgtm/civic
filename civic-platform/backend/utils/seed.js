/**
 * Run with: npm run seed
 * Creates demo users (citizen, officer, admin) and sample complaints
 * so the dashboards have real-looking data to show in a demo.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4'];
const CATEGORIES = ['pothole', 'streetlight', 'garbage', 'water_leak', 'illegal_dumping'];
const STATUSES = ['pending', 'acknowledged', 'in_progress', 'resolved'];

// Roughly centered around a sample city - adjust to your own city's coordinates
const BASE_LAT = 19.076;
const BASE_LNG = 72.8777;

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const jitter = () => (Math.random() - 0.5) * 0.05;

const run = async () => {
  await connectDB();

  console.log('Clearing existing demo data...');
  await User.deleteMany({});
  await Complaint.deleteMany({});

  console.log('Creating users...');
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@civic.gov',
    password: 'password123',
    role: 'admin',
  });

  const officer = await User.create({
    name: 'Officer Sharma',
    email: 'officer@civic.gov',
    password: 'password123',
    role: 'officer',
    department: 'roads',
    ward: 'Ward 1',
  });

  const citizen = await User.create({
    name: 'Demo Citizen',
    email: 'citizen@example.com',
    password: 'password123',
    role: 'citizen',
    ward: 'Ward 1',
  });

  console.log('Creating sample complaints...');
  const complaints = [];
  for (let i = 0; i < 40; i++) {
    const category = randomFrom(CATEGORIES);
    const status = randomFrom(STATUSES);
    const createdDaysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - createdDaysAgo * 24 * 60 * 60 * 1000);
    const isResolved = status === 'resolved';

    complaints.push({
      title: `${category.replace('_', ' ')} issue reported near ${randomFrom(WARDS)}`,
      description: `Sample auto-generated complaint for demo purposes - ${category}.`,
      category,
      status,
      ward: randomFrom(WARDS),
      department: category === 'pothole' ? 'roads' : category === 'garbage' ? 'sanitation' : 'general',
      location: { type: 'Point', coordinates: [BASE_LNG + jitter(), BASE_LAT + jitter()] },
      reportedBy: citizen._id,
      assignedTo: status !== 'pending' ? officer._id : null,
      createdAt,
      resolvedAt: isResolved ? new Date(createdAt.getTime() + Math.random() * 5 * 86400000) : undefined,
      statusHistory: [{ status: 'pending', changedBy: citizen._id, changedAt: createdAt }],
      upvotes: [],
    });
  }
  await Complaint.insertMany(complaints);

  console.log('Seed complete!');
  console.log('Login credentials:');
  console.log('  Admin:   admin@civic.gov / password123');
  console.log('  Officer: officer@civic.gov / password123');
  console.log('  Citizen: citizen@example.com / password123');

  mongoose.connection.close();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
