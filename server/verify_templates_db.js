const prisma = require('./lib/prisma');

async function main() {
    console.log('--- Şablon Kontrolü (lib/prisma.js kullanılarak) ---');

    try {
        const templates = await prisma.projectTemplate.findMany();
        console.log(`Toplam Şablon Sayısı: ${templates.length}`);
        templates.forEach(t => console.log(`- [${t.id}] ${t.name}`));
    } catch (error) {
        console.error('Hata:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
