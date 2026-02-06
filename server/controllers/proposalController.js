const prisma = require('../lib/prisma');
const { success, error: errorResponse } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Teklif Yönetimi (Proposals)
 * DNA: CRM -> Proje -> Finans geçiş noktasıdır.
 */
exports.getProposals = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const where = {};
        if (req.user.role === 'customer' && req.user.customerId) {
            where.customerId = req.user.customerId;
        }

        const [proposals, total] = await Promise.all([
            prisma.proposal.findMany({
                where,
                include: {
                    customer: { select: { companyName: true, contactName: true } },
                    project: { select: { id: true, name: true, status: true } }
                },
                orderBy: { updatedAt: 'desc' },
                skip,
                take: limit
            }),
            prisma.proposal.count({ where })
        ]);

        res.json(success({
            proposals,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        }));
    } catch (error) {
        logger.error('Teklif listeleme hatası: %s', error.message);
        next(error);
    }
};

exports.createProposal = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Teklif oluşturma yetkiniz yok.'));
        }

        const { customerId, amount, content } = req.body;

        const proposal = await prisma.proposal.create({
            data: {
                customerId: parseInt(customerId),
                amount: parseFloat(amount) || 0,
                content: typeof content === 'object' ? JSON.stringify(content) : content,
                status: 'DRAFT',
                vNo: 1
            }
        });

        res.status(201).json(success(proposal, 'Teklif taslağı oluşturuldu.'));
    } catch (error) {
        next(error);
    }
};

exports.getProposalDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const proposal = await prisma.proposal.findUnique({
            where: { id: parseInt(id) },
            include: {
                customer: true,
                project: true
            }
        });

        if (!proposal) return res.status(404).json(errorResponse('Teklif bulunamadı.'));

        // Auth check
        if (req.user.role === 'customer' && proposal.customerId !== req.user.customerId) {
            return res.status(403).json(errorResponse('Bu teklifi görme yetkiniz yok.'));
        }

        res.json(success(proposal));
    } catch (error) {
        next(error);
    }
};

/**
 * Teklif Onayı (Müşteri Tarafından)
 * DNA: Onay müşteri tarafından yapılır. Proje oluşturur ama projeyi başlatmaz (PASİF).
 */
exports.approveProposal = async (req, res, next) => {
    try {
        const { id } = req.params;
        const proposal = await prisma.proposal.findUnique({
            where: { id: parseInt(id) }
        });

        if (!proposal) return res.status(404).json(errorResponse('Teklif bulunamadı.'));

        if (req.user.role === 'customer' && proposal.customerId !== req.user.customerId) {
            return res.status(403).json(errorResponse('Bu teklifi onaylama yetkiniz yok.'));
        }

        // 1. Teklifi Güncelle
        const updatedProposal = await prisma.proposal.update({
            where: { id: parseInt(id) },
            data: { status: 'APPROVED' }
        });

        // 2. Proje Oluştur (PASİF)
        const project = await prisma.project.create({
            data: {
                name: `Proje: ${proposal.id} No'lu Tekliften`,
                customerId: proposal.customerId,
                status: 'PASSIVE', // DNA: Başlangıç durumu PASİF
                proposalId: proposal.id,
                contractAmount: proposal.amount // Ön ödeme/Yazım ücreti olarak aktarılır
            }
        });

        res.json(success({ proposal: updatedProposal, project }, 'Teklif onaylandı ve PASİF proje oluşturuldu.'));
    } catch (error) {
        next(error);
    }
};

exports.rejectProposal = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const proposal = await prisma.proposal.findUnique({
            where: { id: parseInt(id) }
        });

        if (!proposal) return res.status(404).json(errorResponse('Teklif bulunamadı.'));

        if (req.user.role === 'customer' && proposal.customerId !== req.user.customerId) {
            return res.status(403).json(errorResponse('Yetkisiz işlem.'));
        }

        const updatedProposal = await prisma.proposal.update({
            where: { id: parseInt(id) },
            data: { status: 'REJECTED' }
        });

        res.json(success(updatedProposal, 'Teklif reddedildi.'));
    } catch (error) {
        next(error);
    }
};
