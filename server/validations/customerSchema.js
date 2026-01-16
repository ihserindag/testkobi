const { z } = require('zod');

// Helper to convert empty strings to null or undefined
const emptyToNull = (val) => (val === '' ? null : val);
const stringToNumber = (val) => (val === '' || val === null ? null : Number(val));
const stringToDate = (val) => (val === '' || val === null ? null : new Date(val));

const createCustomerSchema = z.object({
    companyName: z.string({ required_error: 'Firma adı zorunludur' }).min(2, 'Firma adı en az 2 karakter olmalıdır'),

    contactName: z.string().optional().nullable().transform(val => val || ''),

    // Email: validate if provided, allow empty/null
    email: z.string().email('Geçersiz e-posta adresi').optional().nullable().or(z.literal('')).transform(val => val || ''),

    phone: z.string().optional().nullable().transform(val => val || ''),
    address: z.string().optional().nullable().transform(val => val || ''),

    leadStatus: z.enum(['POTENTIAL', 'CONTACTED', 'PROPOSAL', 'CLOSED']).optional().default('POTENTIAL'),

    taxId: z.string().optional().nullable().or(z.literal('')).transform(val => val || '').superRefine((val, ctx) => {
        if (val && val.length !== 10) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Vergi No 10 haneli olmalıdır',
            });
        }
    }),

    taxOffice: z.string().optional().nullable().transform(val => val || ''),
    naceCode: z.string().optional().nullable().transform(val => val || ''),

    // Preprocess handles "2023-01-01" or "" -> Date or null
    foundationDate: z.preprocess(
        (val) => (val === '' ? null : val),
        z.string().transform(val => (val ? new Date(val) : null)).optional().nullable()
    ),

    // Preprocess handles "10" or "" -> Number or null
    employeeCount: z.preprocess(
        (val) => (val === '' ? null : Number(val)),
        z.number().optional().nullable()
    ),

    annualRevenue: z.preprocess(
        (val) => (val === '' ? null : Number(val)),
        z.number().optional().nullable()
    ),

    chamber: z.string().optional().nullable().transform(val => val || ''),
    pastSupports: z.string().optional().nullable().transform(val => val || ''),
    notes: z.string().optional().nullable().transform(val => val || ''),

    authorizedPersonId: z.string().optional().nullable().or(z.literal('')).transform(val => val || '').superRefine((val, ctx) => {
        if (val && val.length !== 11) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'TC Kimlik No 11 haneli olmalıdır',
            });
        }
    }),

    authorizedPersonPassword: z.string().optional().nullable().or(z.literal('')).transform(val => val || '').superRefine((val, ctx) => {
        if (val && val.length > 0 && val.length < 6) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Şifre en az 6 karakter olmalıdır',
            });
        }
    }),

    hasPanelAccess: z.boolean().optional()
});

const updateCustomerSchema = createCustomerSchema.partial();

module.exports = {
    createCustomerSchema,
    updateCustomerSchema
};
