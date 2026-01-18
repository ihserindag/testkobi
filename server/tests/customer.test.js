const request = require('supertest');
const { app } = require('../index');
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');

describe('Customer Management API', () => {
    let adminToken;
    let customerId;

    beforeAll(async () => {
        // ROBUST CLEANUP (To avoid unique constraint errors)
        try {
            await prisma.invoice.deleteMany();
            await prisma.projectStep.deleteMany();
            await prisma.activityLog.deleteMany();
            await prisma.projectDocument.deleteMany();
            await prisma.comment.deleteMany();
            await prisma.message.deleteMany();
            await prisma.ticket.deleteMany();
            await prisma.task.deleteMany();
            await prisma.project.deleteMany();
            await prisma.contractDocument.deleteMany();
            await prisma.contract.deleteMany();
            await prisma.customer.deleteMany();
            await prisma.user.deleteMany();
        } catch (e) {
            console.log('Cleanup error (ignore):', e.message);
        }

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
            console.error('Customer Test Login Failed:', res.body);
            throw new Error('Login failed in Customer Test');
        }
        adminToken = res.body.data.token;
    }, 15000);

    afterAll(async () => {
        // Optional: Leave data for inspection or cleanup
        await prisma.$disconnect();
    });

    it('should create a new customer', async () => {
        const res = await request(app)
            .post('/api/customers')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                companyName: 'Test Corp',
                email: 'test@corp.com',
                phone: '5551234567'
            });

        expect(res.statusCode).toBe(201);
        expect(res.body.data.companyName).toBe('Test Corp');
        customerId = res.body.data.id;
    });

    it('should update customer robustly (Bug Verification)', async () => {
        const res = await request(app)
            .put(`/api/customers/${customerId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                companyName: 'Test Corp Updated',
                employeeCount: "", // EMPTY STRING -> Should become null
                annualRevenue: ""  // EMPTY STRING -> Should become null
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.data.companyName).toBe('Test Corp Updated');
    });
});
