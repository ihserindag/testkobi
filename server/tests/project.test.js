const request = require('supertest');
const { app } = require('../index');
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');

describe('Project Module API', () => {
    let adminToken;
    let customerId;


    beforeAll(async () => {
        // ROBUST CLEANUP: Delete everything in correct order
        await prisma.invoice.deleteMany();
        await prisma.projectStep.deleteMany();
        await prisma.activityLog.deleteMany();
        await prisma.projectDocument.deleteMany(); // Added
        await prisma.comment.deleteMany(); // Added
        await prisma.message.deleteMany(); // Added
        await prisma.ticket.deleteMany(); // Added
        await prisma.task.deleteMany(); // Added
        await prisma.project.deleteMany();
        await prisma.contractDocument.deleteMany(); // Added
        await prisma.contract.deleteMany(); // Added

        await prisma.customer.deleteMany();
        await prisma.user.deleteMany();

        // SETUP ADMIN
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await prisma.user.create({
            data: {
                email: 'admin@test.com',
                password: hashedPassword,
                name: 'Test Admin',
                role: 'ADMIN'
            }
        });

        // LOGIN
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'admin@test.com', password: 'admin123' });

        if (!res.body.data || !res.body.data.token) {
            console.error('Project Test Login Failed:', res.body);
            throw new Error('Project Test Login Failed');
        }
        adminToken = res.body.data.token;

        // CREATE CUSTOMER (Prerequisite for project)
        const customerRes = await request(app)
            .post('/api/customers')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                companyName: 'Test Customer',
                email: 'customer@test.com'
            });
        customerId = customerRes.body.data.id;
    }, 15000);

    afterAll(async () => {
        // Optional: Keep data for inspection or clean up
        await prisma.$disconnect();
    });

    it('should create a project with contract amount and auto-generate invoice', async () => {
        const res = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'KOSGEB Project',
                customerId: customerId,
                status: 'PLANNED',
                contractAmount: 50000,
                estimatedBenefit: 100000,
                startDate: '2026-01-01'
            });

        expect(res.statusCode).toBe(201);
        expect(res.body.name).toBe('KOSGEB Project');
        expect(res.body.contractAmount).toBe(50000);
        expect(res.body.estimatedBenefit).toBe(100000);

        // Verify Auto Invoice
        const invoiceCheck = await prisma.invoice.findFirst({
            where: { projectId: res.body.id }
        });
        expect(invoiceCheck).toBeTruthy();
        expect(invoiceCheck.amount).toBe(50000);
        expect(invoiceCheck.description).toContain('Yazım Ücreti');
    });

    it('should fail when creating project without name', async () => {
        const res = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                customerId: customerId,
                status: 'PLANNED'
            });

        expect(res.statusCode).toBe(500); // Or 400 if validation exists
    });

    it('should create a budget quote (Draft Invoice) manually', async () => {
        // 1. Create Project with Budget
        const projectRes = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'Budget Test Project',
                customerId: customerId,
                budget: 75000
            });

        const projectId = projectRes.body.id;

        // 2. Trigger Quote Creation Endpoint
        const quoteRes = await request(app)
            .post(`/api/projects/${projectId}/create-quote`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send();

        expect(quoteRes.statusCode).toBe(200);
        expect(quoteRes.body.data.amount).toBe(75000);
        expect(quoteRes.body.data.status).toBe('DRAFT');
    });
});
