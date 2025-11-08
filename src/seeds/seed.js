require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config');
const connectDB = require('../config/db');
const User = require('../models/User');

async function seed() {
  await connectDB();

  console.log('Seeding...');

  await User.deleteMany({});

  const admin = new User({ name: 'Admin', email: 'admin@example.com', role: 'admin' });
  await admin.setPassword('admin123');
  await admin.save();

  const manager = new User({ name: 'Manager', email: 'manager@example.com', role: 'manager' });
  await manager.setPassword('manager123');
  await manager.save();

  const user = new User({ name: 'User', email: 'user@example.com', role: 'user' });
  await user.setPassword('user123');
  await user.save();

  console.log('Seeded users: admin@example.com/admin123, manager@example.com/manager123, user@example.com/user123');

  mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed error', err);
  mongoose.connection.close();
});
