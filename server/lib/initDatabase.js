const { createClient } = require('@libsql/client');

/**
 * Turso veritabanında eksik tabloları oluşturur
 * Bu script sunucu başlarken çalışır
 */
async function initDatabase() {
    // Sadece production'da ve Turso varsa çalış
    if (process.env.NODE_ENV !== 'production' || !process.env.TURSO_AUTH_TOKEN) {
        console.log('📦 [DB Init] Skipping - not in Turso production mode');
        return;
    }

    console.log('📦 [DB Init] Checking database schema...');

    const client = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
    });

    try {
        // PaymentMilestone tablosunu oluştur (yoksa)
        await client.execute(`
            CREATE TABLE IF NOT EXISTS PaymentMilestone (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                amount REAL NOT NULL,
                dueDate TEXT,
                paidDate TEXT,
                isPaid INTEGER DEFAULT 0,
                description TEXT,
                "order" INTEGER DEFAULT 0,
                projectId INTEGER NOT NULL,
                createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
                updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (projectId) REFERENCES Project(id) ON DELETE CASCADE
            )
        `);

        // İndeksleri oluştur
        await client.execute(`
            CREATE INDEX IF NOT EXISTS PaymentMilestone_projectId_idx ON PaymentMilestone(projectId)
        `);

        await client.execute(`
            CREATE INDEX IF NOT EXISTS PaymentMilestone_isPaid_idx ON PaymentMilestone(isPaid)
        `);

        console.log('✅ [DB Init] PaymentMilestone table ready');

    } catch (error) {
        console.error('❌ [DB Init] Error:', error.message);
        // Hata olsa bile sunucu çalışmaya devam etsin
    } finally {
        client.close();
    }
}

module.exports = initDatabase;
