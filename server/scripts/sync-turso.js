const { createClient } = require('@libsql/client');
require('dotenv').config();

const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
    try {
        console.log('🔍 Turso veritabanı kontrol ediliyor...');

        // Check if avatar column exists
        const result = await client.execute("PRAGMA table_info(User)");
        const hasAvatar = result.rows.some(row => row.name === 'avatar');

        if (!hasAvatar) {
            console.log('➕ "avatar" kolonu ekleniyor...');
            await client.execute("ALTER TABLE User ADD COLUMN avatar TEXT");
            console.log('✅ "avatar" kolonu başarıyla eklendi.');
        } else {
            console.log('ℹ️ "avatar" kolonu zaten mevcut.');
        }

    } catch (error) {
        console.error('❌ Hata:', error);
    } finally {
        process.exit(0);
    }
}

main();
