const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const createNotification = require('../controllers/notificationController');

const prisma = new PrismaClient();

const uploadDir = path.join(__dirname, 'uploads', 'contracts');
if (typeof fs !== 'undefined') {
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } 
});

router.post('/:contractId/documents', authMiddleware, upload.single('file'), async (req, res) => {
    try {
        const { contractId } = req.params;
        const { name, type } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ error: 'Dosya yüklenmedi' });
        }
        
        const contract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: { customer: true }
        });
        
        if (!contract) {
            return res.status(404).json({ error: 'Sözleşme bulunamadı' });
        }
        
        const document = await prisma.contractDocument.create({
            data: {
                name: name || req.file.originalname,
                url: `/uploads/contracts/${req.file.filename}`,
                type: type || 'OTHER',
                contractId
            }
        });
        
        res.status(201).json(document);
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Dosya yüklenemedi' });
    }
});

router.get('/:contractId/documents', authMiddleware, async (req, res) => {
    try {
        const { contractId } = req.params;
        const documents = await prisma.contractDocument.findMany({
            where: { contractId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(documents);
    } catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({ error: 'Dokümanlar alınamadı' });
    }
});

router.delete('/documents/:documentId', authMiddleware, async (req, res) => {
    try {
        const { documentId } = req.params;
        
        const document = await prisma.contractDocument.findUnique({
            where: { id: documentId }
        });
        
        if (!document) {
            return res.status(404).json({ error: 'Doküman bulunamadı' });
        }
        
        const filePath = path.join(__dirname, document.url);
        if (typeof fs !== 'undefined' && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        await prisma.contractDocument.delete({
            where: { id: documentId }
        });
        
        res.json({ message: 'Doküman silindi' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Silinemedi' });
    }
});

router.post('/:contractId/revision', authMiddleware, async (req, res) => {
    try {
        const { contractId } = req.params;
        const { name, content, reason } = req.body;
        
        const oldContract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: { customer: true, project: true }
        });
        
        if (!oldContract) {
            return res.status(404).json({ error: 'Sözleşme bulunamadı' });
        }
        
        const currentRevision = oldContract.revision || 1;
        const newContract = await prisma.contract.create({
            data: {
                name: name || `${oldContract.name} - Revizyon v${currentRevision + 1}`,
                content: content || oldContract.content,
                customerId: oldContract.customerId,
                projectId: oldContract.projectId,
                templateId: oldContract.templateId,
                status: 'DRAFT',
                revision: currentRevision + 1,
                validUntil: oldContract.validUntil
            }
        });
        
        const users = await prisma.user.findMany({
            where: { role: { in: ['ADMIN', 'STAFF'] } }
        });
        for (const user of users) {
            await createNotification(
                user.id,
                'Sözleşme Revizyonu',
                `"${name}" sözleşmesi için revizyon v${currentRevision + 1} oluşturuldu. Sebep: ${reason || 'Belirtilmedi'}`,
                'INFO'
            );
        }
        
        res.status(201).json(newContract);
    } catch (error) {
        console.error('Revision error:', error);
        res.status(500).json({ error: 'Revizyon oluşturulamadı' });
    }
});

router.get('/:contractId/history', authMiddleware, async (req, res) => {
    try {
        const { contractId } = req.params;
        
        const contracts = await prisma.contract.findMany({
            where: {
                OR: [
                    { id: contractId },
                    { name: { contains: contractId } }
                ]
            },
            include: {
                customer: { select: { companyName: true } }
            },
            orderBy: { createdAt: 'asc' }
        });
        
        res.json(contracts);
    } catch (error) {
        console.error('History error:', error);
        res.status(500).json({ error: 'Geçmiş alınamadı' });
    }
});

module.exports = router;