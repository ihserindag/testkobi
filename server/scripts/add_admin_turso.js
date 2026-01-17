const bcrypt = require('bcryptjs');
const { createClient } = require('@libsql/client');
require('dotenv').config();

// Turso configuration
// Note: You should have TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in your .env
// or replace them here with the full values from your Render dashboard.
const turso = createClient({
  url: process.env.TURSO_DATABASE_URL || 'libsql://ipekyolu-smartways-crm-karahanfatih.aws-eu-west-1.turso.io',
  authToken: process.env.TURSO_AUTH_TOKEN // Place your full token here if not in .env
});

async function addAdmin() {
  const email = 'admin@kobicrm.com';
  const password = 'admin123';
  const name = 'Admin User';
  const role = 'ADMIN';

  console.log(`🚀 Checking for user: ${email}...`);

  try {
    // Check if user already exists
    const result = await turso.execute({
      sql: 'SELECT id FROM User WHERE email = ?',
      args: [email]
    });

    if (result.rows.length > 0) {
      console.log('⚠️ User already exists in the database.');
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();

    // Insert user
    await turso.execute({
      sql: 'INSERT INTO User (email, password, name, role, createdAt) VALUES (?, ?, ?, ?, ?)',
      args: [email, hashedPassword, name, role, now]
    });

    console.log('✅ Admin user created successfully!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Password: ${password}`);
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    process.exit(0);
  }
}

addAdmin();
