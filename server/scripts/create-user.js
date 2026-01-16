const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createUser(email, password, name, role = 'STAFF') {
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role,
            },
        });
        console.log(`✅ Kullanıcı oluşturuldu: ${user.email} (${user.role})`);
    } catch (error) {
        if (error.code === 'P2002') {
            console.error(`❌ Hata: ${email} adresi zaten kayıtlı!`);
        } else {
            console.error('❌ Beklenmeyen hata:', error);
        }
    } finally {
        await prisma.$disconnect();
    }
}

// Kullanım örneği:
// node scripts/create-user.js "personel@sirket.com" "123456" "Ahmet Yılmaz" "STAFF"

const args = process.argv.slice(2);
if (args.length < 3) {
    console.log('Kullanım: node scripts/create-user.js <email> <sifre> <isim> [rol]');
    console.log('Örnek: node scripts/create-user.js admin@kobi.com 123456 "Admin User" ADMIN');
    process.exit(1);
}

createUser(args[0], args[1], args[2], args[3]);
