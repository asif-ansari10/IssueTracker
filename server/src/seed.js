require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Issue = require('./models/Issue');

async function seed() {
  await connectDB();
  await User.deleteMany({});
  await Issue.deleteMany({});

  const admin = new User({ name: 'Admin', email: 'admin@example.com', password: 'password', role: 'Admin' });
  const dev = new User({ name: 'Dev', email: 'dev@example.com', password: 'password', role: 'Developer' });
  const user = new User({ name: 'User', email: 'user@example.com', password: 'password', role: 'User' });

  await admin.save(); await dev.save(); await user.save();

  const issue = new Issue({
    title: 'Sample issue',
    description: 'This is a seeded issue.',
    reporter: user._id,
    assignee: dev._id,
    priority: 'High',
    audit: [{ action: 'seeded', by: admin._id }]
  });

  await issue.save();
  console.log('Seed done. Admin: admin@example.com / password');
  process.exit(0);
}

seed().catch(console.error);
