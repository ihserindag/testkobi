const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const prisma = require('../lib/prisma');
const { success, error: errorResponse } = require('../utils/response');

exports.getUsers = async (req, res, next) => {
    try {
        // Prevent customers from listing users
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz erişim' });
        }

        const users = await prisma.user.findMany({
            where: {
                role: {
                    not: 'CUSTOMER' // Only fetch staff/admin
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatar: true
            }
        });

        res.json(success(users));
    } catch (error) {
        next(error);
    }
};

exports.createUser = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Bu işlem için yetkiniz yok' });
        }

        const { name, email, password, role, customerId } = req.body;

        // Basic validation
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Tüm alanları doldurunuz' });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Bu e-posta adresi zaten kullanımda' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || 'STAFF',
                customerId: customerId ? parseInt(customerId) : null
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                customerId: true,
                createdAt: true
            }
        });

        res.status(201).json(success(user, 'Kullanıcı başarıyla oluşturuldu'));
    } catch (error) {
        next(error);
    }
};

exports.updateUser = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Bu işlem için yetkiniz yok' });
        }

        const { id } = req.params;
        const { name, email, password, role, customerId, avatar } = req.body;
        const userId = parseInt(id);

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { id: userId } });
        if (!existingUser) {
            return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
        }

        const data = {};
        if (name) data.name = name;
        if (email) data.email = email;
        if (role) data.role = role;
        if (avatar !== undefined) data.avatar = avatar;
        if (customerId !== undefined) data.customerId = customerId ? parseInt(customerId) : null;
        if (password) {
            data.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatar: true,
                customerId: true
            }
        });

        res.json(user);
    } catch (error) {
        console.error('Update User Error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Bu e-posta adresi zaten kullanımda' });
        }
        res.status(500).json({ error: 'Kullanıcı güncellenirken bir hata oluştu' });
    }
};

exports.deleteUser = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Bu işlem için yetkiniz yok' });
        }

        const { id } = req.params;
        const userId = parseInt(id);

        if (userId === req.user.id) {
            return res.status(400).json({ error: 'Kendi hesabınızı silemezsiniz' });
        }

        await prisma.user.delete({
            where: { id: userId }
        });

        res.json(success(null, 'Kullanıcı başarıyla silindi'));
    } catch (error) {
        next(error);
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, avatar, password } = req.body;

        const data = {};
        if (name !== undefined) data.name = name;
        if (avatar !== undefined) data.avatar = avatar;
        if (password) {
            data.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatar: true,
                customerId: true
            }
        });

        res.json(success(user, 'Profil başarıyla güncellendi'));
    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({ error: 'Profil güncellenirken bir hata oluştu' });
    }
};

exports.uploadAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Dosya yüklenemedi' });
        }

        const userId = req.user.id;
        const avatarUrl = `/uploads/${req.file.filename}`;

        // Get old avatar to delete if it was a local file
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { avatar: true }
        });

        if (user?.avatar && user.avatar.startsWith('/uploads/')) {
            const oldPath = path.join(__dirname, '..', user.avatar);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatar: avatarUrl },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatar: true
            }
        });

        res.json(success(updatedUser, 'Avatar başarıyla yüklendi'));
    } catch (error) {
        console.error('Upload Avatar Error:', error);
        res.status(500).json({ error: 'Avatar yüklenirken bir hata oluştu' });
    }
};
