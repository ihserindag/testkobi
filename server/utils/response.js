/**
 * Standart Başarılı Yanıt Wrapper
 * @param {any} data - Dönecek veri
 * @param {string} message - Bilgi mesajı
 */
exports.success = (data, message = 'İşlem başarılı') => ({
    success: true,
    data,
    message
});

/**
 * Standart Hata Yanıtı Wrapper
 * @param {string} message - Hata mesajı
 * @param {number} statusCode - HTTP durum kodu
 * @param {any} details - Hata detayları (opsiyonel)
 */
exports.error = (message, statusCode = 500, details = null) => ({
    success: false,
    message,
    statusCode,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { timestamp: new Date().toISOString() })
});
