const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seed veriler oluşturuluyor...');

  // 1. Admin kullanıcı
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@ipekyolu.com',
      password: adminPassword,
      name: 'Fatih Karahan',
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin kullanıcı oluşturuldu:', admin.email);

  // 2. Personel kullanıcı
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = await prisma.user.create({
    data: {
      email: 'personel@ipekyolu.com',
      password: staffPassword,
      name: 'Ahmet Yılmaz',
      role: 'STAFF',
    },
  });
  console.log('✅ Personel kullanıcı oluşturuldu:', staff.email);

  // 3. Örnek Müşteriler
  const customers = [
    {
      companyName: 'TechVision Yazılım A.Ş.',
      taxId: '1234567890',
      taxOffice: 'Gaziantep',
      email: 'info@techvision.com.tr',
      phone: '0342 123 45 67',
      contactName: 'Mehmet Demir',
      address: 'Şehitkamil, Gaziantep',
      employeeCount: 15,
      annualRevenue: 2500000,
      leadStatus: 'CONTACTED',
      notes: 'KOSGEB başvurusu planlıyor',
    },
    {
      companyName: 'Gıda Lezzet Ltd. Şti.',
      taxId: '9876543210',
      taxOffice: 'Şahinbey',
      email: 'iletisim@gidlezzet.com',
      phone: '0342 987 65 43',
      contactName: 'Ayşe Kaya',
      address: 'Şahinbey, Gaziantep',
      employeeCount: 8,
      annualRevenue: 1200000,
      leadStatus: 'PROPOSAL',
      notes: 'TÜBİTAK 1507 için görüşüldü',
    },
    {
      companyName: 'Tekstil İhracat A.Ş.',
      taxId: '5555555555',
      taxOffice: 'Gaziantep',
      email: 'export@tekstilco.com',
      phone: '0342 555 55 55',
      contactName: 'Hasan Çelik',
      address: 'Organize Sanayi Bölgesi, Gaziantep',
      employeeCount: 120,
      annualRevenue: 15000000,
      leadStatus: 'CLOSED',
      notes: 'IPARD başvurusu tamamlandı - başarılı',
    },
    {
      companyName: 'Yeşil Tarım Ürünleri',
      taxId: '3333333333',
      taxOffice: 'Nizip',
      email: 'bilgi@yesiltarim.com',
      phone: '0342 333 33 33',
      contactName: 'Zeynep Arslan',
      address: 'Nizip, Gaziantep',
      employeeCount: 25,
      annualRevenue: 3000000,
      leadStatus: 'POTENTIAL',
      notes: 'İlk görüşme yapılacak',
    },
  ];

  const createdCustomers = [];
  for (const customerData of customers) {
    const customer = await prisma.customer.create({ data: customerData });
    createdCustomers.push(customer);
    console.log('✅ Müşteri oluşturuldu:', customer.companyName);
  }

  // 4. Müşteri kullanıcıları
  const customer1User = await prisma.user.create({
    data: {
      email: 'mehmet@techvision.com.tr',
      password: await bcrypt.hash('customer123', 10),
      name: 'Mehmet Demir',
      role: 'CUSTOMER',
      customerId: createdCustomers[0].id,
    },
  });
  console.log('✅ Müşteri kullanıcı oluşturuldu:', customer1User.email);

  // 5. Proje Şablonları
  const kosgeb3 = await prisma.projectTemplate.create({
    data: {
      name: 'KOSGEB İşletme Geliştirme 3',
      description: 'Yeni girişimcilere 300.000 TL\'ye kadar hibe',
      steps: {
        create: [
          { title: 'Ön Başvuru Hazırlığı', order: 1 },
          { title: 'İş Planı Hazırlama', order: 2 },
          { title: 'Sistem Üzerinden Başvuru', order: 3 },
          { title: 'Değerlendirme Süreci', order: 4 },
          { title: 'Sonuç Bildirimi', order: 5 },
          { title: 'Sözleşme İmzalama', order: 6 },
          { title: 'Harcama ve Raporlama', order: 7 },
        ],
      },
    },
  });

  const tubitak1507 = await prisma.projectTemplate.create({
    data: {
      name: 'TÜBİTAK 1507 KOBİ Ar-Ge',
      description: 'KOBİ\'lere Ar-Ge projesi desteği',
      steps: {
        create: [
          { title: 'Proje Fikri ve Planlama', order: 1 },
          { title: 'Teknik Dokümantasyon', order: 2 },
          { title: 'Bütçe Hazırlama', order: 3 },
          { title: 'Başvuru Dosyası', order: 4 },
          { title: 'Panel Değerlendirmesi', order: 5 },
          { title: 'Sözleşme', order: 6 },
          { title: 'Proje Yürütme', order: 7 },
          { title: 'Raporlama ve Denetim', order: 8 },
        ],
      },
    },
  });

  console.log('✅ Proje şablonları oluşturuldu');

  // 6. Aktif Projeler
  const project1 = await prisma.project.create({
    data: {
      name: 'KOSGEB İşletme Geliştirme Başvurusu',
      description: 'TechVision için KOSGEB 3 başvurusu',
      status: 'ACTIVE',
      budget: 300000,
      contractAmount: 15000,
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-06-30'),
      customerId: createdCustomers[0].id,
      steps: {
        create: [
          { title: 'Ön Başvuru Hazırlığı', status: 'COMPLETED', order: 1 },
          { title: 'İş Planı Hazırlama', status: 'IN_PROGRESS', order: 2 },
          { title: 'Sistem Üzerinden Başvuru', status: 'PENDING', order: 3 },
        ],
      },
      timeline: {
        create: [
          {
            title: 'Proje başladı',
            description: 'İlk toplantı yapıldı',
            type: 'MILESTONE',
            date: new Date('2025-01-01'),
          },
          {
            title: 'Ön başvuru tamamlandı',
            description: 'Dokümanlar hazırlandı',
            type: 'NOTE',
            date: new Date('2025-01-10'),
          },
        ],
      },
      tasks: {
        create: [
          {
            title: 'İş planı pazar analizi',
            status: 'IN_PROGRESS',
            isCompleted: false,
            dueDate: new Date('2025-01-20'),
            assigneeId: staff.id,
          },
          {
            title: 'Finansal projeksiyon tablosu',
            status: 'TODO',
            isCompleted: false,
            dueDate: new Date('2025-01-25'),
          },
        ],
      },
    },
  });
  console.log('✅ Proje 1 oluşturuldu:', project1.name);

  const project2 = await prisma.project.create({
    data: {
      name: 'TÜBİTAK 1507 Ar-Ge Projesi',
      description: 'Gıda Lezzet için Ar-Ge projesi',
      status: 'PLANNED',
      budget: 500000,
      contractAmount: 25000,
      startDate: new Date('2025-02-01'),
      customerId: createdCustomers[1].id,
      steps: {
        create: [
          { title: 'Proje Fikri ve Planlama', status: 'PENDING', order: 1 },
          { title: 'Teknik Dokümantasyon', status: 'PENDING', order: 2 },
        ],
      },
    },
  });
  console.log('✅ Proje 2 oluşturuldu:', project2.name);

  // 7. Faturalar
  await prisma.invoice.create({
    data: {
      amount: 5000,
      dueDate: new Date('2025-01-15'),
      isPaid: true,
      status: 'PAID',
      description: 'İlk peşinat ödemesi',
      installmentNo: 1,
      totalInstallments: 3,
      customerId: createdCustomers[0].id,
      projectId: project1.id,
    },
  });

  await prisma.invoice.create({
    data: {
      amount: 5000,
      dueDate: new Date('2025-03-01'),
      isPaid: false,
      status: 'PENDING',
      description: '2. taksit',
      installmentNo: 2,
      totalInstallments: 3,
      customerId: createdCustomers[0].id,
      projectId: project1.id,
    },
  });

  await prisma.invoice.create({
    data: {
      amount: 5000,
      dueDate: new Date('2025-06-30'),
      isPaid: false,
      status: 'PENDING',
      description: 'Son taksit',
      installmentNo: 3,
      totalInstallments: 3,
      customerId: createdCustomers[0].id,
      projectId: project1.id,
    },
  });

  console.log('✅ Faturalar oluşturuldu');

  // 8. Bildirimler
  await prisma.notification.create({
    data: {
      title: 'Yeni Proje Atandı',
      message: 'TechVision KOSGEB projesi size atandı',
      type: 'INFO',
      userId: staff.id,
    },
  });

  await prisma.notification.create({
    data: {
      title: 'Vade Yaklaşıyor',
      message: 'Gıda Lezzet - 2. taksit vadesi 1 hafta içinde',
      type: 'WARNING',
      userId: admin.id,
    },
  });

  console.log('✅ Bildirimler oluşturuldu');

  console.log('\n🎉 Seed tamamlandı!\n');
  console.log('📧 Giriş bilgileri:');
  console.log('   Admin: admin@ipekyolu.com / admin123');
  console.log('   Personel: personel@ipekyolu.com / staff123');
  console.log('   Müşteri: mehmet@techvision.com.tr / customer123\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
