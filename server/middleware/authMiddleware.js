const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ error: 'Erişim reddedildi. Token yok.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        if (req.user && req.user.role) {
            req.user.role = req.user.role.toLowerCase();
        }
        next();
    } catch (error) {
        res.status(401).json({ error: 'Geçersiz token.' });
    }
};
