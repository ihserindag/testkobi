const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

const { success, error: errorResponse } = require('../utils/response');

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json(errorResponse('Geçersiz e-posta veya şifre', 401));
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json(errorResponse('Geçersiz e-posta veya şifre', 401));
        }

        // Generate Token
        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email, customerId: user.customerId },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Return user info (excluding password)
        const { password: _, ...userInfo } = user;

        res.json(success({
            token,
            user: userInfo
        }, 'Giriş başarılı'));
    } catch (error) {
        next(error);
    }
};
