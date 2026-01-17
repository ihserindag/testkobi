const { createClient } = require('@libsql/client');
require('dotenv').config();

async function testConnection() {
    console.log('🔍 Testing Turso connection...');
    console.log('URL:', process.env.TURSO_DATABASE_URL);

    const client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN
    });

    try {
        const result = await client.execute('SELECT 1');
        console.log('✅ Connection successful!', result.rows);
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        if (error.message.includes('401')) {
            console.log('💡 TIP: The token might be invalid or expired.');
        }
    } finally {
        process.exit(0);
    }
}

testConnection();
