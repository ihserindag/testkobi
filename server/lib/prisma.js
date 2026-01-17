const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@libsql/client');
const { PrismaLibSQL } = require('@prisma/adapter-libsql');

/**
 * Merkezi Prisma Client Yapılandırması
 * 
 * @role Database Connector
 * @description Turso (Production) ve SQLite (Development) geçişlerini otomatik yönetir.
 */

let prisma;

if (process.env.NODE_ENV === 'production' && process.env.TURSO_AUTH_TOKEN) {
    // Production: Turso Cloud Database
    // Prisma runtime validation için dummy protocol handle
    const originalUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = 'file:./dummy.db';

    const libsql = createClient({
        url: process.env.TURSO_DATABASE_URL || originalUrl,
        authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const adapter = new PrismaLibSQL(libsql);
    prisma = new PrismaClient({ adapter });
    console.log('🚀 [Prisma] Unitialized with Turso adapter');
} else {
    // Development: Local SQLite
    prisma = new PrismaClient();
    console.log('💻 [Prisma] Initialized with local SQLite');
}

module.exports = prisma;
