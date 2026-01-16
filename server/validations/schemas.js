const { z } = require('zod');

const customerSchema = z.object({
    body: z.object({
        companyName: z.string().min(2, 'Şirket adı en az 2 karakter olmalıdır'),
        contactName: z.string().min(2, 'Yetkili adı en az 2 karakter olmalıdır'),
        email: z.string().email('Geçersiz e-posta adresi').nullable().optional(),
        phone: z.string().optional().nullable(),
        address: z.string().optional().nullable(),
        taxNumber: z.string().optional().nullable(),
        taxOffice: z.string().optional().nullable(),
        leadStatus: z.enum(['POTENTIAL', 'CONTACTED', 'PROPOSAL', 'CLOSED']).optional(),
    })
});

const projectSchema = z.object({
    body: z.object({
        name: z.string().min(3, 'Proje adı en az 3 karakter olmalıdır'),
        description: z.string().optional().nullable(),
        status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED', 'ON_HOLD']).optional(),
        customerId: z.string().uuid('Geçersiz müşteri ID'),
        budget: z.number().nonnegative().optional(),
        deadline: z.string().datetime().optional().nullable(),
    })
});

module.exports = {
    customerSchema,
    projectSchema
};
