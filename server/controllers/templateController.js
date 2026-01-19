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
                        title: step.title,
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
