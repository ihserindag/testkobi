const fs = require('fs');
const path = require('path');
const { createClient } = require('@libsql/client');
require('dotenv').config();

const turso = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

async function initDb() {
    console.log('🚀 Starting Turso Database Initialization...');

    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
        console.error('❌ schema.sql not found at:', schemaPath);
        process.exit(1);
    }

    const sql = fs.readFileSync(schemaPath, 'utf8');

    // Split SQL by semicolons, but be careful with strings/comments
    // A simple split is usually enough for Prisma-generated scripts
    const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    console.log(`📦 Found ${statements.length} SQL statements to execute.`);

    for (let i = 0; i < statements.length; i++) {
        try {
            await turso.execute(statements[i]);
            if (i % 10 === 0) console.log(`✅ Processed ${i}/${statements.length} statements...`);
        } catch (error) {
            if (error.message.includes('already exists')) {
                // Skip table already exists errors
                continue;
            }
            console.error(`❌ Error executing statement ${i}:`, error.message);
            console.error('Statement:', statements[i]);
            // continue anyway to try other tables
        }
    }

    console.log('🎉 Database initialization complete!');
    process.exit(0);
}

initDb();
