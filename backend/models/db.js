const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const schemaPath = path.join(__dirname, '..', '..', 'shared', 'schema.sql');

// Create database and tables
const db = new Database(dbPath);

// Run migrations
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  console.log('✅ Database initialized');
} else {
  console.error('❌ Schema file not found');
}

// Create upload directories
const uploadDirs = [
  path.join(__dirname, '..', 'uploads'),
  path.join(__dirname, '..', 'uploads', 'raw'),
  path.join(__dirname, '..', 'uploads', 'ogg'),
  path.join(__dirname, '..', 'uploads', 'oggpack'),
  path.join(__dirname, '..', 'uploads', 'covers')
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Create sample users if none exist
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
if (userCount.count === 0) {
  const sampleUsers = [
    {
      id: uuidv4(),
      username: 'creator1',
      password_hash: bcrypt.hashSync('password123', 10),
      display_name: 'Sample Creator',
      role: 'creator'
    },
    {
      id: uuidv4(),
      username: 'listener1',
      password_hash: bcrypt.hashSync('password123', 10),
      display_name: 'Sample Listener',
      role: 'listener'
    }
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, username, password_hash, display_name, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  sampleUsers.forEach(user => {
    insertUser.run(user.id, user.username, user.password_hash, user.display_name, user.role);
  });

  console.log('✅ Created sample users (creator1/password123, listener1/password123)');
}

module.exports = db;