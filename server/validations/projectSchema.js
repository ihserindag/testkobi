const { z } = require('zod');

// Project Status Enum
const ProjectStatus = z.enum(['PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED']);

// Helper to transform empty strings to null for optional fields
const optionalString = z.string().optional().nullable().or(z.literal('')).transform(val => val || null);
const optionalDate = z.string().optional().nullable().or(z.literal('')).transform(val => val || null);
const optionalNumber = z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? null : Number(val),
    z.number().optional().nullable()
);

// Create Project Schema
const createProjectSchema = z.object({
    name: z.string().min(1, 'Proje adı gereklidir'),
    customerId: z.number().int().positive('Geçerli bir müşteri seçmelisiniz').or(
        z.string().transform(val => parseInt(val, 10))
    ).refine(val => !isNaN(val) && val > 0, 'Geçerli bir müşteri seçmelisiniz'),

    description: optionalString,
    status: ProjectStatus.default('PLANNED'),

    startDate: optionalDate,
    endDate: optionalDate,

    budget: optionalNumber,
    contractAmount: optionalNumber.refine(
        val => val === null || val >= 0,
        'Sözleşme tutarı negatif olamaz'
    ).transform(val => val ?? 0), // Default to 0 if null

    templateId: z.preprocess(
        (val) => (val === '' || val === null || val === undefined) ? null : Number(val),
        z.number().int().positive().optional().nullable()
    )
}).superRefine((data, ctx) => {
    // Validate end date is after start date
    if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        if (end < start) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır',
                path: ['endDate']
            });
        }
    }
});

// Update Project Schema (all fields optional except ID is in params)
const updateProjectSchema = z.object({
    name: z.string().min(1, 'Proje adı gereklidir').optional(),
    customerId: z.number().int().positive().optional(),

    description: optionalString,
    status: ProjectStatus.optional(),

    startDate: optionalDate,
    endDate: optionalDate,

    budget: optionalNumber,
    contractAmount: optionalNumber.refine(
        val => val === null || val === undefined || val >= 0,
        'Sözleşme tutarı negatif olamaz'
    ).optional()
}).superRefine((data, ctx) => {
    // Validate end date is after start date if both are provided
    if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        if (end < start) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır',
                path: ['endDate']
            });
        }
    }
});

module.exports = {
    createProjectSchema,
    updateProjectSchema
};
