const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

module.exports = async (req, res, next) => {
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

        // Global Fix: If customer but no customerId (manual creation), resolve it
        if (req.user.role === 'customer' && !req.user.customerId) {
            const linkedCustomer = await prisma.customer.findFirst({
                where: { email: req.user.email }
            });
            if (linkedCustomer) {
                req.user.customerId = linkedCustomer.id;
            }
        }

        next();
    } catch (error) {
        console.error('Auth Middleware Error:', error);
        res.status(401).json({ error: 'Geçersiz token.' });
    }
};
