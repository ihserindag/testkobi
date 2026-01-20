const prisma = require('../lib/prisma');
const { success, error } = require('../utils/response');

exports.getTemplates = async (req, res, next) => {
    try {
        const templates = await prisma.projectTemplate.findMany({
            include: {
                steps: true
            }
        });
        return res.json(success(templates));
    } catch (error) {
        next(error);
    }
};

exports.getTemplateDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const template = await prisma.projectTemplate.findUnique({
            where: { id: parseInt(id) },
            include: {
                steps: true
            }
        });
        if (!template) return res.status(404).json(error('Şablon bulunamadı', 404));
        return res.json(success(template));
    } catch (error) {
        next(error);
    }
};

exports.createTemplate = async (req, res, next) => {
    try {
        const { name, description, steps } = req.body;
        const template = await prisma.projectTemplate.create({
            data: {
                name,
                description,
                steps: {
                    create: steps.map((step, index) => ({
                        title: step.title || step,
                        description: step.description,
                        order: index
                    }))
                }
            },
            include: {
                steps: true
            }
        });
        return res.status(201).json(success(template, 'Şablon başarıyla oluşturuldu'));
    } catch (error) {
        next(error);
    }
};

exports.updateTemplate = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, steps } = req.body;

        // Transaction ensures we delete old steps and add new ones cleanly
        const template = await prisma.$transaction(async (prisma) => {
            // 1. Delete existing steps
            await prisma.templateStep.deleteMany({
                where: { templateId: parseInt(id) }
            });

            // 2. Update template details and create new steps
            return await prisma.projectTemplate.update({
                where: { id: parseInt(id) },
                data: {
                    name,
                    description,
                    steps: {
                        create: steps.map((step, index) => ({
                            title: step.title || step, // Handle both object and string formats
                            // description: step.description, // Optional if we add description later
                            order: index + 1
                        }))
                    }
                },
                include: {
                    steps: {
                        orderBy: {
                            order: 'asc'
                        }
                    }
                }
            });
        });

        return res.json(success(template, 'Şablon başarıyla güncellendi'));
    } catch (error) {
        next(error);
    }
};

exports.deleteTemplate = async (req, res, next) => {
    try {
        const { id } = req.params;
        await prisma.projectTemplate.delete({
            where: { id: parseInt(id) }
        });
        return res.json(success(null, 'Şablon başarıyla silindi'));
    } catch (error) {
        next(error);
    }
};
