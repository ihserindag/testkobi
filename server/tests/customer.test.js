const request = require('supertest');
const { app } = require('../index');
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');

describe('Customer Management API', () => {
    let adminToken;
    let customerId;

    beforeAll(async () => {
        // CLEANUP
        await prisma.user.deleteMany();
        await prisma.customer.deleteMany();
        await prisma.project.deleteMany(); // Cascade safety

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

        // Handle "success" wrapper response structure
        // Assuming: { status: 'success', data: { user, token }, ... }
        adminToken = res.body.data.token;
    }, 10000); // Increased timeout for slow db ops

    afterAll(async () => {
        await prisma.user.deleteMany();
        await prisma.customer.deleteMany();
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
        // This test sends empty strings for fields that caused crashes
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
        // Validation: Verify backend didn't crash and processed data
    });
});
