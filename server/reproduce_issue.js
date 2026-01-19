const request = require('supertest');
const { app } = require('./index');
const prisma = require('./lib/prisma');
const bcrypt = require('bcryptjs');

async function runTest() {
    try {
        console.log('1. Cleaning DB (Cascade)...');
        // Robust cleanup order
        try {
            await prisma.invoice.deleteMany();
            await prisma.task.deleteMany();
            await prisma.projectStep.deleteMany();
            await prisma.projectDocument.deleteMany();
            await prisma.comment.deleteMany();
            await prisma.activityLog.deleteMany();
            await prisma.timelineItem.deleteMany();
            await prisma.ticket.deleteMany();
            await prisma.customerActivity.deleteMany();
            await prisma.contractDocument.deleteMany();
            await prisma.contract.deleteMany();
            // Now safe to delete parent tables
            await prisma.project.deleteMany();
            await prisma.user.deleteMany();
            await prisma.customer.deleteMany();
        } catch (cleanupErr) {
            console.warn('Cleanup warning (ignoring):', cleanupErr.message);
        }

        console.log('2. Creating Debug Admin...');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await prisma.user.create({
            data: {
                email: 'debug_admin@test.com',
                password: hashedPassword,
                name: 'Debug Admin',
                role: 'ADMIN' // Explicitly Admin
            }
        });

        console.log('3. Logging in...');
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({ email: 'debug_admin@test.com', password: 'admin123' });

        const token = loginRes.body.data.token;
        if (!token) throw new Error('No token returned');

        console.log('4. Fetching Projects (Empty State)...');
        const projectsRes = await request(app)
            .get('/api/projects?page=1&limit=10')
            .set('Authorization', `Bearer ${token}`);

        console.log('   Status Code:', projectsRes.statusCode);
        // Log deep structure to verify response wrapper
        console.log('   Body Structure:', JSON.stringify(projectsRes.body, null, 2));

        if (projectsRes.statusCode === 200) {
            console.log('✅ SUCCESS: Backend returns 200 OK for empty projects.');
            // Verify structure matches what Frontend expects: res.data.data.projects
            if (projectsRes.body.data && Array.isArray(projectsRes.body.data.projects)) {
                console.log('✅ SUCCESS: Data structure is correct.');
            } else {
                console.error('❌ FAILURE: Data structure mismatch!');
            }
        } else {
            console.error('❌ FAILURE: Backend returned error.');
        }

    } catch (e) {
        console.error('CRITICAL ERROR:', e);
    } finally {
        await prisma.$disconnect();
    }
}

runTest();
