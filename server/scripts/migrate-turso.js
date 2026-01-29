const { createClient } = require('@libsql/client');
require('dotenv').config();

/**
 * Turso Database Migration Script
 * This script manually runs the SQL needed for the Partial Payment feature.
 */

async function migrate() {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!url || !authToken) {
        console.error('❌ Turso credentials missing in .env');
        return;
    }

    console.log(`🚀 Connecting to Turso: ${url}`);
    const client = createClient({ url, authToken });

    try {
        console.log('--- Step 1: Checking for paidAmount column in Invoice table ---');
        // Check if column exists
        const tableInfo = await client.execute("PRAGMA table_info(Invoice)");
        const hasPaidAmount = tableInfo.rows.some(row => row.name === 'paidAmount');

        if (!hasPaidAmount) {
            console.log('➕ Adding paidAmount column to Invoice table...');
            await client.execute('ALTER TABLE "Invoice" ADD COLUMN "paidAmount" REAL DEFAULT 0 NOT NULL');
            console.log('✅ Column added.');
        } else {
            console.log('ℹ️ paidAmount column already exists.');
        }

        console.log('--- Step 2: Ensuring Payment table exists ---');
        await client.execute(`
            CREATE TABLE IF NOT EXISTS "Payment" (
                "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
                "amount" REAL NOT NULL,
                "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "method" TEXT,
                "note" TEXT,
                "invoiceId" INTEGER NOT NULL,
                "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT "Payment_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
            )
        `);
        console.log('✅ Payment table ensured.');

        console.log('--- Step 3: Creating index for Payment ---');
        try {
            await client.execute('CREATE INDEX IF NOT EXISTS "Payment_invoiceId_idx" ON "Payment"("invoiceId")');
            console.log('✅ Index created.');
        } catch (e) {
            console.log('ℹ️ Index might already exist or error:', e.message);
        }

        console.log('🎉 Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        client.close();
    }
}

migrate();

