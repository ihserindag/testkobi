const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugData() {
    console.log('--- CUSTOMERS ---');
    const customers = await prisma.customer.findMany({
        select: { id: true, companyName: true, leadStatus: true }
    });
    console.table(customers);

    console.log('\n--- INVOICES ---');
    const invoices = await prisma.invoice.findMany();
    console.table(invoices);
}

debugData()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
