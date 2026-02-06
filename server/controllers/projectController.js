const prisma = require('../lib/prisma');
const path = require('path');
const fs = require('fs');
const notificationController = require('./notificationController');
const { success, error: errorResponse } = require('../utils/response');

const logger = require('../utils/logger');

exports.getProjects = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const where = {};
        if (req.user && req.user.role === 'customer' && req.user.customerId) {
            where.customerId = req.user.customerId;
        }

        const [projects, total] = await Promise.all([
            prisma.project.findMany({
                where,
                include: {
                    customer: { select: { companyName: true, contactName: true } },
                    _count: { select: { steps: true, tasks: true } }
                },
                skip,
                take: limit,
                orderBy: { updatedAt: 'desc' }
            }),
            prisma.project.count({ where })
        ]);

        logger.info('Projeler listelendi. Kullanıcı: %s, Sayfa: %d, Toplam: %d', req.user.id, page, total);

        res.json(success({
            projects,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        }));
    } catch (error) {
        logger.error('Proje listeleme hatası: %s', error.message);
        next(error);
    }
};

exports.createProject = async (req, res) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz işlem' });
        }
        const { name, customerId, templateId, description, startDate, endDate, status, contractAmount, budget, estimatedBenefit, type } = req.body;

        if (!customerId || isNaN(parseInt(customerId))) {
            return res.status(400).json({ error: 'Geçerli bir müşteri seçilmelidir.' });
        }

        let stepsData = [];

        // If template selected, fetch steps
        if (templateId) {
            // Check if templateId is numeric or named
            const tId = parseInt(templateId);
            if (!isNaN(tId)) {
                const template = await prisma.projectTemplate.findUnique({
                    where: { id: tId },
                    include: { steps: true }
                });
                if (template) {
                    stepsData = template.steps.map(s => ({
                        title: s.title,
                        order: s.order,
                        status: 'PENDING'
                    }));
                }
            }
        }

        // Sanitize data: convert empty strings to null for optional fields
        const projectData = {
            name,
            customerId: parseInt(customerId),
            type: type || 'GENERAL',
            description: description || null,
            startDate: startDate ? new Date(startDate) : null,
            endDate: endDate ? new Date(endDate) : null,
            status: status || 'PLANNED',
            contractAmount: contractAmount ? parseFloat(contractAmount) : 0,
            budget: budget ? parseFloat(budget) : 0,
            estimatedBenefit: estimatedBenefit ? parseFloat(estimatedBenefit) : 0,
            steps: {
                create: stepsData
            }
        };

        const project = await prisma.project.create({
            data: projectData
        });

        try {
            await prisma.activityLog.create({
                data: {
                    action: 'PROJECT_CREATED',
                    details: `Proje oluşturuldu: ${name}`,
                    entity: 'PROJECT',
                    userId: req.user.id,
                    projectId: project.id
                }
            });
        } catch (logError) {
            console.error('Failed to create activity log for project:', logError);
        }

        if (project.contractAmount > 0) {
            try {
                await prisma.invoice.create({
                    data: {
                        amount: project.contractAmount,
                        dueDate: project.startDate ? new Date(project.startDate) : new Date(),
                        status: 'PENDING', // Waiting for payment
                        customerId: parseInt(customerId),
                        description: `Proje Yazım Ücreti - ${name}`,
                        installmentNo: 1,
                        totalInstallments: 1,
                        projectId: project.id
                    }
                });

                await prisma.activityLog.create({
                    data: {
                        action: 'INVOICE_AUTO_CREATED',
                        details: `Proje için ${project.contractAmount} TL tutarında otomatik fatura oluşturuldu.`,
                        entity: 'PROJECT',
                        userId: req.user.id,
                        projectId: project.id
                    }
                });
            } catch (invError) {
                console.error('Failed to create auto invoice for project:', invError);
            }
        }




        res.status(201).json(success(project, 'Proje başarıyla oluşturuldu'));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Proje oluşturulamadı' });
    }
};

exports.getProjectDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const project = await prisma.project.findUnique({
            where: { id: parseInt(id) },
            include: {
                customer: true,
                tasks: {
                    take: 50, // Limit initial load
                    orderBy: { id: 'desc' },
                    include: {
                        assignee: { select: { id: true, name: true } }
                    }
                },
                steps: { orderBy: { order: 'asc' } },
                timeline: { take: 20, orderBy: { date: 'desc' } }, // Reverse order for recent activities
                documents: { orderBy: { createdAt: 'desc' } },
                comments: {
                    take: 20,
                    include: { user: { select: { name: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                logs: {
                    take: 20,
                    include: { user: { select: { name: true } } },
                    orderBy: { createdAt: 'desc' }
                },
                milestones: {
                    orderBy: { order: 'asc' }
                },
                _count: {
                    select: {
                        tasks: true,
                        steps: true,
                        documents: true,
                        comments: true
                    }
                }
            }
        });

        if (!project) return res.status(404).json(errorResponse('Proje bulunamadı'));

        // Authorization Check
        if (req.user.role === 'customer' && project.customerId !== req.user.customerId) {
            return res.status(403).json(errorResponse('Bu projeyi görüntüleme yetkiniz yok'));
        }

        res.json(success(project));
    } catch (error) {
        logger.error('Proje detay getirme hatası: %s', error.message);
        next(error);
    }
};

exports.updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            startDate,
            endDate,
            status,
            budget,
            contractAmount,
            estimatedBenefit,
            syncFinance // New flag: "Ayrıca faturayı da güncelle"
        } = req.body;

        const projectId = parseInt(id);
        const data = {};

        if (name) data.name = name;
        if (description !== undefined) data.description = description;
        if (startDate) data.startDate = new Date(startDate);
        if (endDate) data.endDate = new Date(endDate);
        if (status) data.status = status;
        if (budget !== undefined) data.budget = parseFloat(budget);
        if (contractAmount !== undefined) data.contractAmount = parseFloat(contractAmount);
        if (estimatedBenefit !== undefined) data.estimatedBenefit = parseFloat(estimatedBenefit);

        // Transaction for Atomic Update
        const result = await prisma.$transaction(async (tx) => {
            // 1. Update Project
            const project = await tx.project.update({
                where: { id: projectId },
                data
            });

            // 2. Smart Financial Sync (if requested and amount changed)
            if (syncFinance && contractAmount !== undefined) {
                const newAmount = parseFloat(contractAmount);

                // Find associated invoice that is NOT fully paid
                const invoice = await tx.invoice.findFirst({
                    where: {
                        projectId: projectId,
                        isPaid: false // Only update pending/partial invoices to avoid accounting mess
                    }
                });

                if (invoice) {
                    await tx.invoice.update({
                        where: { id: invoice.id },
                        data: {
                            amount: newAmount,
                            // If it was partial, we keep paidAmount but update balance.
                            // If it was pending (paidAmount=0), it remains pending with new total.
                        }
                    });

                    // Log the auto-sync
                    await tx.activityLog.create({
                        data: {
                            action: 'FINANCE_AUTO_SYNC',
                            details: `Proje fiyatı değişikliği nedeniyle Fatura #${invoice.id} tutarı ${newAmount} TL olarak güncellendi.`,
                            entity: 'FINANCE',
                            userId: req.user.id,
                            projectId: project.id
                        }
                    });
                }
            }

            // 3. Status Change Log
            if (status) {
                await tx.activityLog.create({
                    data: {
                        action: 'PROJECT_STATUS_CHANGE',
                        details: `Proje "${project.name}" durumu ${status} olarak güncellendi`,
                        entity: 'PROJECT',
                        userId: req.user.id,
                        projectId: project.id
                    }
                });
            }

            return project;
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Proje güncellenemedi' });
    }
};

exports.updateStep = async (req, res) => {
    try {
        const { stepId } = req.params;
        const { title, description, startDate, endDate, status } = req.body;

        const data = {};
        if (title !== undefined) data.title = title;
        if (description !== undefined) data.description = description;
        if (startDate !== undefined) data.startDate = startDate ? new Date(startDate) : null;
        if (endDate !== undefined) data.endDate = endDate ? new Date(endDate) : null;
        if (status !== undefined) {
            data.status = status;
            // data.completedAt = status === 'COMPLETED' ? new Date() : null; // Field does not exist in schema yet
        }

        const step = await prisma.projectStep.update({
            where: { id: parseInt(stepId) },
            data,
            include: {
                project: {
                    select: { id: true, name: true, customerId: true }
                }
            }
        });

        if (status) {
            await prisma.activityLog.create({
                data: {
                    action: 'STEP_STATUS_CHANGE',
                    details: `Aşama "${step.title}" durumu ${status} olarak güncellendi`,
                    entity: 'PROJECT',
                    userId: req.user.id,
                    projectId: step.projectId
                }
            });

            // Send notification to customer about step update
            if (step.project && step.project.customerId) {
                const customerUser = await prisma.user.findFirst({
                    where: { customerId: step.project.customerId }
                });

                if (customerUser) {
                    const statusText = status === 'COMPLETED' ? 'tamamlandı' :
                        status === 'IN_PROGRESS' ? 'başladı' : 'güncellendi';
                    await notificationController.createNotification(
                        customerUser.id,
                        'Proje Aşaması Güncellendi',
                        `"${step.project.name}" projesinin "${step.title}" aşaması ${statusText}.`,
                        'INFO'
                    );
                }
            }
        }

        res.json(step);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Adım güncellenemedi' });
    }
};

exports.createStep = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { title, description, startDate, endDate, status } = req.body;

        // Get max order
        const maxOrder = await prisma.projectStep.aggregate({
            where: { projectId: parseInt(projectId) },
            _max: { order: true }
        });
        const nextOrder = (maxOrder._max.order || 0) + 1;

        const step = await prisma.projectStep.create({
            data: {
                title,
                description,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                status: status || 'PENDING',
                order: nextOrder,
                projectId: parseInt(projectId)
            }
        });
        res.status(201).json(step);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Adım oluşturulamadı' });
    }
};

exports.deleteStep = async (req, res) => {
    try {
        const { stepId } = req.params;
        await prisma.projectStep.delete({ where: { id: parseInt(stepId) } });
        res.json({ message: 'Adım silindi' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Adım silinemedi' });
    }
};

exports.createTask = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { title, description, dueDate, assigneeId } = req.body;

        const task = await prisma.task.create({
            data: {
                title,
                description,
                dueDate: dueDate ? new Date(dueDate) : undefined,
                projectId: parseInt(projectId),
                assigneeId: assigneeId ? parseInt(assigneeId) : null,
                status: 'TODO'
            }
        });


        await prisma.activityLog.create({
            data: {
                action: 'TASK_CREATED',
                details: `Yeni görev: ${title}`,
                entity: 'TASK',
                userId: req.user.id,
                projectId: parseInt(projectId)
            }
        });

        if (assigneeId && parseInt(assigneeId) !== req.user.id) {
            await notificationController.createNotification(
                parseInt(assigneeId),
                'Yeni Görev Atandı',
                `${req.user.name || 'Bir kullanıcı'} size "${title}" görevini atadı.`,
                'INFO'
            );
        }

        res.status(201).json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Görev oluşturulamadı' });
    }
};

exports.updateTaskStatus = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body; // TODO, IN_PROGRESS, DONE

        const task = await prisma.task.update({
            where: { id: parseInt(taskId) },
            data: { status }

        });

        await prisma.activityLog.create({
            data: {
                action: 'TASK_STATUS_CHANGE',
                details: `Görev "${task.title}" durumu ${status} yapıldı`,
                entity: 'TASK',
                userId: req.user.id,
                projectId: task.projectId
            }
        });

        res.json(success(task, 'Görev güncellendi'));
    } catch (error) {
        next(error);
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        await prisma.task.delete({
            where: { id: parseInt(taskId) }
        });
        res.json(success(null, 'Görev silindi'));
    } catch (error) {
        next(error);
    }
};

exports.uploadDocument = async (req, res) => {
    try {
        const { projectId } = req.params;

        // If file uploaded via Multer
        if (req.file) {
            const { originalname, filename, path: filePath, mimetype } = req.file;
            const doc = await prisma.projectDocument.create({
                data: {
                    name: originalname,
                    type: mimetype,
                    url: `/uploads/${filename}`, // Public URL path
                    projectId: parseInt(projectId)
                }
            });
            return res.status(201).json(doc);
        } else if (req.body.link) {
            // If it's just a link
            const { name, link } = req.body;
            const doc = await prisma.projectDocument.create({
                data: {
                    name: name || link,
                    type: 'LINK',
                    url: link,
                    projectId: parseInt(projectId)
                }
            });
            return res.status(201).json(success(doc, 'Doküman başarıyla eklendi'));
        }

        res.status(400).json(errorResponse('Dosya veya link sağlanmadı'));
    } catch (error) {
        next(error);
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        const { docId } = req.params;
        const doc = await prisma.projectDocument.findUnique({ where: { id: parseInt(docId) } });

        if (doc && doc.type !== 'LINK') {
            // Try to delete file from filesystem
            const filePath = path.join(__dirname, '..', doc.url); // Assuming url is /uploads/filename
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await prisma.projectDocument.delete({ where: { id: parseInt(docId) } });
        res.json(success(null, 'Doküman silindi'));
    } catch (error) {
        next(error);
    }
};

exports.updateProject = async (req, res) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz işlem' });
        }
        const { id } = req.params;
        const { name, description, startDate, endDate, status, contractAmount, budget } = req.body;

        // Sanitize data: convert empty strings to null for optional fields
        const data = {};
        if (name !== undefined) data.name = name;
        if (description !== undefined) data.description = description || null;
        if (startDate !== undefined) data.startDate = startDate ? new Date(startDate) : null;
        if (endDate !== undefined) data.endDate = endDate ? new Date(endDate) : null;
        if (status !== undefined) data.status = status;
        if (contractAmount !== undefined) data.contractAmount = contractAmount ? parseFloat(contractAmount) : 0;
        if (budget !== undefined) data.budget = budget ? parseFloat(budget) : null;

        const project = await prisma.project.update({
            where: { id: parseInt(id) },
            data
        });

        await prisma.activityLog.create({
            data: {
                action: 'PROJECT_UPDATED',
                details: 'Proje bilgileri güncellendi',
                entity: 'PROJECT',
                userId: req.user.id,
                projectId: parseInt(id)
            }
        });

        res.json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Proje güncellenemedi' });
    }
};

exports.addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content, taskId } = req.body;

        const comment = await prisma.comment.create({
            data: {
                content,
                userId: req.user.id,
                projectId: parseInt(id),
                taskId: taskId ? parseInt(taskId) : null
            },
            include: { user: { select: { name: true } } }
        });

        await prisma.activityLog.create({
            data: {
                action: 'COMMENT_ADDED',
                details: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
                entity: taskId ? 'TASK' : 'PROJECT',
                userId: req.user.id,
                projectId: parseInt(id)
            }
        });



        // Notify project owner or team members (simplified: notify if it's a task comment and assigned to someone else)
        if (taskId) {
            const task = await prisma.task.findUnique({ where: { id: parseInt(taskId) } });
            if (task && task.assigneeId && task.assigneeId !== req.user.id) {
                await notificationController.createNotification(
                    task.assigneeId,
                    'Yeni Yorum',
                    `${req.user.name} görevinize yorum yaptı: "${content.substring(0, 30)}..."`,
                    'INFO'
                );
            }
        } else {
            // If project comment, maybe notify the project customer or manager? 
            // For now let's skip complex logic to avoid spamming the wrong person.
            // Maybe notify the customer if the logged in user is STAFF/ADMIN?
            // Or notify ADMINs if CUSTOMER comments?
        }

        res.status(201).json(success(comment, 'Yorum eklendi'));
    } catch (error) {
        next(error);
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const { id } = req.params;
        const projectId = parseInt(id);

        if (req.user.role === 'customer') {
            return res.status(403).json({ error: 'Yetkisiz işlem' });
        }

        // Use transaction to delete all related data first (Manual Cascade)
        await prisma.$transaction(async (tx) => {
            // Delete related entities
            await tx.task.deleteMany({ where: { projectId } });
            await tx.projectStep.deleteMany({ where: { projectId } });
            await tx.projectDocument.deleteMany({ where: { projectId } });
            await tx.comment.deleteMany({ where: { projectId } });
            await tx.activityLog.deleteMany({ where: { projectId } });
            await tx.invoice.deleteMany({ where: { projectId } });
            await tx.timelineItem.deleteMany({ where: { projectId } });

            // Finally delete the project
            await tx.project.delete({
                where: { id: projectId }
            });
        });

        res.json(success(null, 'Proje ve ilişkili tüm veriler başarıyla silindi'));
    } catch (error) {
        next(error);
    }
};

exports.createProjectQuote = async (req, res, next) => {
    try {
        const { id } = req.params;

        const project = await prisma.project.findUnique({
            where: { id: parseInt(id) },
            include: { customer: true }
        });

        if (!project) {
            return res.status(404).json({ error: 'Proje bulunamadı' });
        }

        if (!project.budget || project.budget <= 0) {
            return res.status(400).json({ error: 'Proje bütçesi girilmemiş (0 TL)' });
        }

        // Create Invoice/Quote
        const quote = await prisma.invoice.create({
            data: {
                amount: parseFloat(project.budget),
                dueDate: project.endDate ? new Date(project.endDate) : new Date(),
                status: 'DRAFT',
                customerId: project.customerId,
                description: `Proje Bütçe Teklifi - ${project.name}`,
                installmentNo: 1,
                totalInstallments: 1,
                projectId: project.id
            }
        });

        await prisma.activityLog.create({
            data: {
                action: 'QUOTE_MANUAL_CREATED',
                details: `Proje bütçesi için manuel fiyat teklifi oluşturuldu: ${project.budget} TL`,
                entity: 'PROJECT',
                userId: req.user.id,
                projectId: project.id
            }
        });

        res.json(success(quote, 'Fiyat teklifi (Taslak Fatura) başarıyla oluşturuldu. Finans panelinden görüntüleyebilirsiniz.'));
    } catch (error) {
        next(error);
    }
};
/**
 * Proje Etkinleştirme (Admin Onayı)
 * DNA: Proje sadece Admin “Başlat” dediğinde aktif olur.
 */
exports.activateProject = async (req, res, next) => {
    try {
        if (req.user.role === 'customer') {
            return res.status(403).json(errorResponse('Projeyi başlatma yetkiniz yok.'));
        }

        const { id } = req.params;
        const project = await prisma.project.findUnique({
            where: { id: parseInt(id) }
        });

        if (!project) return res.status(404).json(errorResponse('Proje bulunamadı.'));

        const updatedProject = await prisma.project.update({
            where: { id: parseInt(id) },
            data: {
                status: 'ACTIVE',
                startDate: new Date() // Aktive edildiği an başlar
            }
        });

        // Activity Log
        await prisma.activityLog.create({
            data: {
                action: 'PROJECT_ACTIVATED',
                details: 'Proje admin tarafından başlatıldı.',
                userId: req.user.id,
                projectId: project.id
            }
        });

        res.json(success(updatedProject, 'Proje başarıyla başlatıldı.'));
    } catch (error) {
        next(error);
    }
};

exports.addProjectPayment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { amount, description } = req.body;
        const projectId = parseInt(id);

        // Transaction to ensure data integrity
        const result = await prisma.$transaction(async (tx) => {
            // 1. Find the project and its active invoice
            const project = await tx.project.findUnique({
                where: { id: projectId },
                include: {
                    invoices: {
                        where: {
                            isPaid: false
                        }
                    }
                }
            });

            if (!project) {
                throw new Error('Proje bulunamadı');
            }

            if (project.invoices.length === 0) {
                throw new Error('Bu projeye ait ödenecek açık bir fatura bulunamadı.');
            }

            // Use the first available unpaid invoice
            const invoice = project.invoices[0];
            const paymentAmount = parseFloat(amount);

            if (isNaN(paymentAmount) || paymentAmount <= 0) {
                throw new Error('Geçersiz ödeme tutarı');
            }

            // Check if payment exceeds remaining amount
            const remaining = invoice.amount - (invoice.paidAmount || 0);
            if (paymentAmount > remaining) {
                // Optional: Allow overpayment or strictly block? 
                // For now, let's block to prevent errors
                throw new Error(`Ödeme tutarı kalan borçtan (${remaining.toLocaleString('tr-TR')} TL) fazla olamaz.`);
            }

            // 2. Create Payment Record (Same logic as financeController)
            const payment = await tx.payment.create({
                data: {
                    amount: paymentAmount,
                    date: new Date(),
                    method: 'CASH', // Default to CASH for quick action, can be extended later
                    type: 'INCOME',
                    description: description || `Proje #${projectId} Hızlı Tahsilat`,
                    invoiceId: invoice.id
                }
            });

            // 3. Update Invoice Status
            const newPaidAmount = (invoice.paidAmount || 0) + paymentAmount;
            const isFullyPaid = Math.abs(newPaidAmount - invoice.amount) < 0.01; // Float tolerance

            await tx.invoice.update({
                where: { id: invoice.id },
                data: {
                    paidAmount: newPaidAmount,
                    status: isFullyPaid ? 'PAID' : 'PARTIAL',
                    isPaid: isFullyPaid
                }
            });

            // 4. Log Activity
            await tx.activityLog.create({
                data: {
                    action: 'PAYMENT_ADDED',
                    details: `${paymentAmount} TL tutarında ödeme alındı. (Fatura #${invoice.id})`,
                    entity: 'FINANCE',
                    userId: req.user.id,
                    projectId: projectId
                }
            });

            return { payment, newPaidAmount, isFullyPaid };
        });

        res.json(success(result, 'Ödeme başarıyla işlendi'));

    } catch (error) {
        console.error('Project Payment Error:', error);
        res.status(400).json(errorResponse(error.message));
    }
};

exports.createMilestone = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const { title, amount, dueDate, description } = req.body;

        const milestone = await prisma.paymentMilestone.create({
            data: {
                title,
                amount: parseFloat(amount),
                dueDate: dueDate ? new Date(dueDate) : null,
                description,
                projectId: parseInt(projectId)
            }
        });

        res.status(201).json(success(milestone, 'Ödeme planı kalemi eklendi'));
    } catch (error) {
        next(error);
    }
};

exports.updateMilestone = async (req, res, next) => {
    try {
        const { milestoneId } = req.params;
        const { title, amount, dueDate, paidDate, isPaid, description } = req.body;

        const data = {};
        if (title !== undefined) data.title = title;
        if (amount !== undefined) data.amount = parseFloat(amount);
        if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;
        if (paidDate !== undefined) data.paidDate = paidDate ? new Date(paidDate) : null;
        if (isPaid !== undefined) data.isPaid = isPaid;
        if (description !== undefined) data.description = description;

        const milestone = await prisma.paymentMilestone.update({
            where: { id: parseInt(milestoneId) },
            data
        });

        res.json(success(milestone, 'Ödeme planı güncellendi'));
    } catch (error) {
        next(error);
    }
};

exports.deleteMilestone = async (req, res, next) => {
    try {
        const { milestoneId } = req.params;
        await prisma.paymentMilestone.delete({
            where: { id: parseInt(milestoneId) }
        });
        res.json(success(null, 'Ödeme planı kalemi silindi'));
    } catch (error) {
        next(error);
    }
};
