const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');
const Employee = require('../models/Employee');

const demoUserId = '674000000000000000000001';
const demoEmployees = [
  {
    _id: '674000000000000000000101',
    first_name: 'Alex',
    last_name: 'Morgan',
    email: 'alex.morgan@example.com',
    position: 'Software Developer',
    salary: 75000,
    date_of_joining: new Date('2023-04-10'),
    department: 'Engineering'
  },
  {
    _id: '674000000000000000000102',
    first_name: 'Jordan',
    last_name: 'Lee',
    email: 'jordan.lee@example.com',
    position: 'HR Specialist',
    salary: 65000,
    date_of_joining: new Date('2022-08-15'),
    department: 'Human Resources'
  },
  {
    _id: '674000000000000000000103',
    first_name: 'Taylor',
    last_name: 'Patel',
    email: 'taylor.patel@example.com',
    position: 'Marketing Manager',
    salary: 82000,
    date_of_joining: new Date('2021-06-01'),
    department: 'Marketing'
  }
];

async function seedDemo() {
  const seeds = mongoose.connection.collection('seed_metadata');
  if (await seeds.findOne({ _id: 'demo-v1' })) return;

  const user = await User.findOne({
    $or: [{ _id: demoUserId }, { username: 'demo' }, { email: 'demo@example.com' }]
  });
  if (user && (user.id !== demoUserId || user.username !== 'demo' || user.email !== 'demo@example.com')) {
    throw new Error('Demo account conflicts with an existing user; set SEED_DEMO_DATA=false to disable seeding');
  }
  if (!user) {
    await User.create({
      _id: demoUserId,
      username: 'demo',
      email: 'demo@example.com',
      password: await bcrypt.hash('Demo123!', 10)
    });
  }

  for (const employee of demoEmployees) {
    const existing = await Employee.findById(employee._id);
    if (existing && existing.user.toString() !== demoUserId) {
      throw new Error('Demo employee ID conflicts with an existing employee');
    }
    if (!existing) await Employee.create({ ...employee, user: demoUserId });
  }

  await seeds.insertOne({ _id: 'demo-v1', completedAt: new Date() });
}

module.exports = seedDemo;
