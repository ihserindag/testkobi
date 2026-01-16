const { PrismaClient } = require('@prisma/client');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
});

async function main() {
    console.log('🌱 Starting random seed...');

    // Clean up existing data (optional, but good for clean state if needed. 
    // Commented out to append or uncomment to reset)
    // await prisma.invoice.deleteMany();
    // await prisma.task.deleteMany();
    // await prisma.project.deleteMany();
    // await prisma.customer.deleteMany();

    // 1. Create Customers
    console.log('Creating customers...');
    const leadStatuses = ['POTENTIAL', 'CONTACTED', 'PROPOSAL', 'CLOSED'];
    const customers = [];

    for (let i = 0; i < 30; i++) {
        const customer = await prisma.customer.create({
            data: {
                companyName: faker.company.name(),
                contactName: faker.person.fullName(),
                email: faker.internet.email(),
                phone: faker.phone.number(),
                address: faker.location.streetAddress(),
                leadStatus: faker.helpers.arrayElement(leadStatuses),
            }
        });
        customers.push(customer);
    }

    // 2. Create Projects
    console.log('Creating projects...');
    const projectStatuses = ['PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED'];

    for (let i = 0; i < 40; i++) {
        const randomCustomer = faker.helpers.arrayElement(customers);
        await prisma.project.create({
            data: {
                name: faker.commerce.productName() + ' Project',
                description: faker.lorem.sentence(),
                status: faker.helpers.arrayElement(projectStatuses),
                startDate: faker.date.past(),
                endDate: faker.date.future(),
                customerId: randomCustomer.id,
            }
        });
    }

    // 3. Create Invoices
    console.log('Creating invoices...');
    for (let i = 0; i < 50; i++) {
        const randomCustomer = faker.helpers.arrayElement(customers);
        await prisma.invoice.create({
            data: {
                amount: parseFloat(faker.finance.amount({ min: 1000, max: 50000, dec: 2 })),
                dueDate: faker.date.future(),
                isPaid: faker.datatype.boolean(),
                customerId: randomCustomer.id,
            }
        });
    }

    console.log('✅ Random seed completed!');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
