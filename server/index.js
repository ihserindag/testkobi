
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const prisma = require('./lib/prisma');

// Prisma instance is now managed in ./lib/prisma.js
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
const proposalRoutes = require('./routes/proposalRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Security Middleware
app.set('trust proxy', 1); // Trust Render's proxy for express-rate-limit
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                imgSrc: ["'self'", "data:", "blob:", "https:"],
                connectSrc: ["'self'", "https://api.openai.com", "https://api.anthropic.com"], // Allow AI APIs if needed
                fontSrc: ["'self'", "https://fonts.gstatic.com", "data:", "https:"],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'", "data:", "blob:"],
                frameSrc: ["'self'"],
            },
        },
        crossOriginEmbedderPolicy: false, // Often causes issues with fonts/images
    })
);

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased limit for development/active usage
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);

// CORS
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5175,http://127.0.0.1:5175';
app.use(cors({
    origin: (origin, callback) => {
        // Production: Allow same-origin requests (when origin is undefined)
        if (!origin) return callback(null, true);

        // Production: Allow the production URL
        if (process.env.NODE_ENV === 'production') {
            return callback(null, true);
        }

        // Development: Check against allowed origins
        const allowedOrigins = corsOrigin.split(',');
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            console.error('Blocked by CORS:', origin);
            callback(new Error(`Not allowed by CORS (Origin: ${origin})`));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

const logger = require('./utils/logger');

app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json());

// Serve static files FIRST in production
if (process.env.NODE_ENV === 'production') {
    const clientDistPath = path.join(__dirname, '../client/dist');
    console.log('[Production] Static files directory:', clientDistPath);
    console.log('[Production] __dirname:', __dirname);

    // Check if dist directory exists
    if (fs.existsSync(clientDistPath)) {
        console.log('[Production] ✅ dist directory exists');
        const files = fs.readdirSync(clientDistPath);
        console.log('[Production] Files in dist:', files);
    } else {
        console.error('[Production] ❌ dist directory NOT FOUND!');
    }

    // Serve static files with proper MIME types
    app.use(express.static(clientDistPath, {
        index: false, // Don't serve index.html here
        setHeaders: (res, filePath) => {
            console.log('[Static] Serving file:', filePath);
            if (filePath.endsWith('.css')) {
                res.setHeader('Content-Type', 'text/css');
            } else if (filePath.endsWith('.js')) {
                res.setHeader('Content-Type', 'application/javascript');
            }
        }
    }));
}

// Serve uploads
app.use('/uploads', express.static('uploads'));

// API Routes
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
app.use('/api/proposals', proposalRoutes);

// API Health check
app.get('/api/health', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'OK', database: 'Connected' });
    } catch (error) {
        res.status(500).json({ status: 'Error', database: 'Disconnected', error: error.message });
    }
});

// Serve frontend in production - catch all other routes
if (process.env.NODE_ENV === 'production') {
    const clientDistPath = path.join(__dirname, '../client/dist');

    app.use((req, res, next) => {
        // Skip if request has file extension (static files)
        if (req.path.includes('.')) {
            return next();
        }

        // Serve index.html for HTML5 routing
        res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
            if (err) {
                console.error('[Production] Error serving index.html:', err);
                next(err);
            }
        });
    });
} else {
    app.get('/', (req, res) => {
        res.json({ message: 'Kobi CRM v5 API Running (Development Mode) 🚀' });
    });
}

// Error Handling Middleware (Must be last)
app.use(errorHandler);

const start = (port = PORT) => {
    return app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
};

if (require.main === module) {
    const initDatabase = require('./lib/initDatabase');

    // Initialize database schema (create missing tables in Turso)
    initDatabase().then(() => {
        autoBackup();
        start();
    }).catch(err => {
        console.error('Database init failed:', err);
        // Still start the server even if init fails
        autoBackup();
        start();
    });
}

module.exports = { app, start };
