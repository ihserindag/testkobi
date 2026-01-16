const { error } = require('../utils/response');

/**
 * Merkezi Hata Yakalama Middleware'i
 */
const errorHandler = (err, req, res, next) => {
    console.error(`[ERROR] ${req.method} ${req.url}:`, err);

    // Prisma hataları
    if (err.code === 'P2002') {
        return res.status(400).json(error('Bu kayıt zaten mevcut (Unique constraint failed)', 400));
    }

    if (err.code === 'P2025') {
        return res.status(404).json(error('Kayıt bulunamadı', 404));
    }

    // JWT hataları
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json(error('Geçersiz oturum', 401));
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json(error('Oturum süresi doldu', 401));
    }

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Sunucu tarafında bir hata oluştu';

    res.status(statusCode).json(error(
        message,
        statusCode,
        process.env.NODE_ENV === 'development' ? err.stack : null
    ));
};

module.exports = errorHandler;
