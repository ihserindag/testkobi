
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@libsql/client');
const { PrismaLibSQL } = require('@prisma/adapter-libsql');

// Database setup - Turso for production, SQLite for development
let prisma;

if (process.env.NODE_ENV === 'production' && process.env.TURSO_AUTH_TOKEN) {
  // Production: Use Turso
  const libsql = createClient({
    url: process.env.DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  const adapter = new PrismaLibSQL(libsql);
  prisma = new PrismaClient({ adapter });
  console.log('🚀 Using Turso database');
} else {
  // Development: Use local SQLite
  prisma = new PrismaClient();
  console.log('💻 Using local SQLite database');
}
const errorHandler = require('./middleware/errorHandler');
const fs = require('fs');
const path = require('path');

// Auto Backup Function
const autoBackup = () => {
    try {
        const dbPath = path.join(__dirname, 'prisma/dev.db');
        const backupDir = path.join(__dirname, 'backups');
        if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(backupDir, `backup-${timestamp}.db`);

        if (fs.existsSync(dbPath)) {
            fs.copyFileSync(dbPath, backupPath);
            console.log(`[Backup] Automatic backup created: ${backupPath}`);

            // Keep only last 10 backups
            const files = fs.readdirSync(backupDir)
                .filter(f => f.startsWith('backup-'))
                .map(f => ({ name: f, time: fs.statSync(path.join(backupDir, f)).mtime.getTime() }))
                .sort((a, b) => b.time - a.time);

            if (files.length > 10) {
                files.slice(10).forEach(f => fs.unlinkSync(path.join(backupDir, f.name)));
                console.log(`[Backup] Cleaned up ${files.length - 10} old backups.`);
            }
        }
    } catch (error) {
        console.error('[Backup] Backup failed:', error.message);
    }
};

// Import Routes
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const aiRoutes = require('./routes/aiRoutes'); // AI Routes
const projectRoutes = require('./routes/projectRoutes');
const financeRoutes = require('./routes/financeRoutes');
const contractRoutes = require('./routes/contractRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const funnelRoutes = require('./routes/funnelRoutes');
const messageRoutes = require('./routes/messageRoutes');
const templateRoutes = require('./routes/templateRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Security Middleware
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased limit for development/active usage
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// CORS
// CORS
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5175,http://127.0.0.1:5175';
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        const allowedOrigins = corsOrigin.split(',');
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            console.error('Blocked by CORS:', origin); // Log the blocked origin for debugging
            callback(new Error(`Not allowed by CORS (Origin: ${origin})`));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

const logger = require('./utils/logger');

app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json());
// path is already required at the top

// Routes
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/ai', aiRoutes); // AI Endpoints
app.use('/api/projects', projectRoutes);
app.use('/api/finance', financeRoutes); // Corrected from 'finances' to 'finance'
app.use('/api/contracts', contractRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/funnel', funnelRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/templates', templateRoutes);

// Serve static files
app.use('/uploads', express.static('uploads'));

// Serve frontend in production
if (process.env.NODE_ENV === 'production') {
    // Use environment variable for client path, fallback to relative path
    const clientDistPath = process.env.CLIENT_DIST_PATH || path.join(__dirname, '../client/dist');

    // Serve static files with proper MIME types
    app.use(express.static(clientDistPath, {
        setHeaders: (res, filePath) => {
            if (filePath.endsWith('.css')) {
                res.setHeader('Content-Type', 'text/css');
            } else if (filePath.endsWith('.js')) {
                res.setHeader('Content-Type', 'application/javascript');
            }
        }
    }));

    // Handle React routing - catch all non-API routes (must be after all other routes)
    app.use((req, res, next) => {
        // Don't serve index.html for API routes or static assets
        if (req.path.startsWith('/api') || req.path.includes('.')) {
            return next();
        }
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
} else {
    app.get('/', (req, res) => {
        res.json({ message: 'Kobi CRM v5 API Running (Development Mode) 🚀' });
    });
}

app.get('/api/health', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'OK', database: 'Connected' });
    } catch (error) {
        res.status(500).json({ status: 'Error', database: 'Disconnected', error: error.message });
    }
});

// Error Handling Middleware (Must be last)
app.use(errorHandler);

const start = (port = PORT) => {
    return app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
};

if (require.main === module) {
    autoBackup();
    start();
}

module.exports = { app, start };
